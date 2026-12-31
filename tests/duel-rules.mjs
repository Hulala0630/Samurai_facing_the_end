import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(readFileSync(new URL('../src/scripts/DuelFlow.ts',import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {Illness,DuelFlow,HERO,FOES,edgeAt}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function fresh(n=0){const patient=new Illness(),f=new DuelFlow(patient,()=>.02);f.reset(n);return f;}
const advance=(f,sec)=>{for(let n=0;n<Math.round(sec*120);n++)f.step(1/120);};
for(let n=0;n<3;n++){const f=fresh(n);assert(HERO<FOES[n]);const v=f.foe;const notGuard=f.guard==='left'?'right':'left';f.direction(notGuard);assert(f.draw());advance(f,.15);assert(f.foe<v&&f.heroHits===1);}
const g=fresh();assert(g.direction('up'));assert(g.power===93);g.direction('up');assert(g.power===93);assert(g.draw());advance(g,.15);assert(g.blocks===1&&g.foe===FOES[0]&&g.enemyPower<100);advance(g,1.2);assert(g.npcHits===1&&g.illness.hp<HERO-18);
const h=fresh();h.direction('up');h.draw();advance(h,.15);while(h.phase!=='flash')h.step(1/120);const energy=h.power;assert(h.parry()&&h.power<energy);advance(h,.32);assert(h.parries===1&&h.npcHits===0);
const a=fresh(),b=fresh();b.illness.advance(65);assert(b.illness.hp<a.illness.hp&&edgeAt(b.illness.hp)>edgeAt(a.illness.hp));a.draw();b.draw();advance(a,.15);advance(b,.15);assert(b.lastDamage>a.lastDamage);b.reset(2);assert(b.illness.hp<HERO);b.illness.advance(10000);assert.equal(b.illness.hp,20);b.illness.hp=8;b.illness.advance(1);assert.equal(b.illness.hp,8);
const t=fresh();let successes=0;for(let i=0;i<30;i++)successes+=Number(t.direction(i%2?'up':'left'));assert(successes<20&&!t.draw()&&!t.parry());let low=t.power;advance(t,1.05);assert(t.power>low);console.log('PASS: free strikes against all rivals, committed guards, defend/counter, return parry, changing stance, stamina denial/recovery, illness carryover and real low-HP damage.');
