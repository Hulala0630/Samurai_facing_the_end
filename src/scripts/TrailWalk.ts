// All maps share the same world-space foot anchor, never resize individual poses to fit.
import front from '../../art-library/animations/trail-stride-front/walk.webp?inline';
import back from '../../art-library/animations/trail-stride-back/walk.webp?inline';
import side from '../../art-library/animations/trail-stride-side/walk.webp?inline';
import f from '../../art-library/animations/trail-stride-front/walk.json';
import b from '../../art-library/animations/trail-stride-back/walk.json';
import s from '../../art-library/animations/trail-stride-side/walk.json';
type Rect={x:number,y:number,w:number,h:number}; type Atlas={animations:{walk:string[]},frames:Record<string,{frame:Rect,spriteSourceSize:Rect}>};
function film(url:string,table:Atlas){const slots=table.animations.walk,first=table.frames[slots[0]].spriteSourceSize;return {url,firstH:first.h,cells:slots.map(slot=>{const {frame:r,spriteSourceSize:q}=table.frames[slot];return [r.x,r.y,r.w,r.h,q.x-first.x-first.w/2,q.y-first.y-first.h];})};}
export const walkFilms=[film(front,f),film(back,b),film(side,s)];
