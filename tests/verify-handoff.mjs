// Read-only archive check. Run on Node >=18, without npm install or network access.
import assert from 'node:assert/strict';
import { readFileSync as read, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
const repo = fileURLToPath(new URL('../', import.meta.url));
const library = path.join(repo, 'art-library');
const json = p => JSON.parse(read(p, 'utf8'));
function media(rel) {
  assert.equal(typeof rel, 'string');
  const p = path.resolve(library, rel);
  assert(p.startsWith(library + path.sep), `Outside art-library: ${rel}`);
  assert(statSync(p).isFile(), `Not a file: ${rel}`);
  return p;
}
function webp(rel) {
  const b = read(media(rel));
  assert(b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' && b.readUInt32LE(4) + 8 <= b.length, `Invalid WebP: ${rel}`);
}
const catalog = json(path.join(library, 'catalog.json'));
const descriptors = path.join(repo, 'assets');
const ids = readdirSync(descriptors).filter(n => n.endsWith('.json') && n !== 'lazy.json').map(n => n.slice(0, -5));
assert.deepEqual(Object.keys(catalog).sort(), ids.sort(), 'Archive and engine descriptor IDs differ');
let images = 0, audio = 0, sets = 0, actions = 0;
for (const [id, asset] of Object.entries(catalog)) {
  const d = json(path.join(descriptors, `${id}.json`));
  assert.equal(asset.type, d.type, id);
  if (asset.type === 'image') { webp(asset.file); images++; continue; }
  if (asset.type === 'sfx') {
    const b = read(media(asset.file));
    assert(b.length > 16 && (b.toString('ascii', 0, 3) === 'ID3' || (b[0] === 255 && (b[1] & 224) === 224)), id);
    audio++; continue;
  }
  assert.equal(asset.type, 'posterAnimation', id); webp(asset.poster); sets++;
  assert.deepEqual(asset.actions.map(a => a.id).sort(), d.meta.actions.map(a => a.id).sort(), id);
  for (const a of asset.actions) {
    const tag = `${id}/${a.id}`, atlasPath = media(a.atlas), atlas = json(atlasPath), image = media(a.image);
    assert.equal(path.resolve(path.dirname(atlasPath), atlas.meta.image), image, tag);
    webp(a.image);
    const sequence = atlas.animations[a.id], {w, h} = atlas.meta.size;
    assert(w > 0 && h > 0 && Array.isArray(sequence) && sequence.length > 0 && sequence.length === a.frames, tag);
    for (const k of sequence) assert(Object.hasOwn(atlas.frames, k), `${tag}: unknown frame ${k}`);
    for (const {frame: r} of Object.values(atlas.frames)) assert(r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0 && r.x+r.w <= w && r.y+r.h <= h, `${tag}: out-of-bounds frame`);
    actions++;
  }
}
const ref = json(path.join(repo, 'docs/qa/baseline.json'));
const digest = createHash('sha256').update(read(path.join(repo, 'play/index.html'))).digest('hex');
assert.equal(digest, ref.previewSha256, 'Preview differs from the recorded snapshot (do not refresh the digest without reviewing the preview)');
for (const p of ['src/scripts/SwordActor.ts', 'src/scripts/InkFilm.ts', 'src/scripts/ElderRecovery.ts','tests/whole-film.mjs','docs/qa/visual-baseline.jpg']) assert(statSync(path.join(repo,p)).size > 0, p);
console.log(`PASS: ${images} images, ${sets} animation sets / ${actions} actions, ${audio} audio files; preview matches ${digest.slice(0,12)}. This checks files, not gameplay.`);
