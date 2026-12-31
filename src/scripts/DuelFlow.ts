// Duel rules are independent of renderer frames. Directions are screen-relative.
export type Facing='up'|'right'|'down'|'left';
export type Intent='watch'|'fake'|'wind'|'flash'|'cut'|'bind'|'opening'|'recover'|'stagger';
export type Event='block'|'parry'|'foe-hit'|'hero-hit'|'tired'|'win'|'lose'|'swing'|'none';
export const HERO=60,FOES=[86,102,117],directions:Facing[]=['up','right','down','left'];
const staminaMax=100,heavy=[19,23,32];
export function edgeAt(life:number){return 17+17*Math.pow(1-Math.max(0,Math.min(1,life/HERO)),1.35);}
export class Illness{cap=HERO;hp=HERO;time=0;
 advance(dt:number){this.time+=dt;const drain=dt*.34;this.cap=Math.max(20,this.cap-drain);if(this.hp>20)this.hp=Math.max(20,this.hp-drain);}
 revive(){this.hp=this.cap;}
}
export class DuelFlow{
 rival=0;foe=86;power=100;enemyPower=100;dir:Facing='down';guard:Facing='up';incoming:Facing='up';fake:Facing='right';phase:Intent='watch';remaining=0;span=0;heroLock=0;guardTime=0;cast=-1;castFacing:Facing='down';counterCut=false;recoverH=0;recoverE=0;turn=0;riposte=false;result='' as ''|'win'|'lose';last:Event='none';parries=0;blocks=0;heroHits=0;npcHits=0;lastDamage=0;previous:Facing='down';
 constructor(readonly illness:Illness, private rng:()=>number=Math.random){}
 reset(n:number){this.rival=n;this.foe=FOES[n];this.power=this.enemyPower=100;this.dir='down';this.guard=(['up','left','right'] as Facing[])[n];this.incoming=this.guard;this.turn=this.blocks=this.parries=this.heroHits=this.npcHits=0;this.cast=-1;this.heroLock=this.guardTime=this.recoverH=this.recoverE=0;this.riposte=this.counterCut=false;this.previous='down';this.lastDamage=0;this.result='';this.last='none';this.enter('watch',1.05);}
 private enter(p:Intent,t:number){this.phase=p;this.remaining=this.span=t;}
 private spend(foe:boolean,amount:number){if(foe){if(this.enemyPower+.0001<amount)return false;this.enemyPower=Math.max(0,this.enemyPower-amount);this.recoverE=.74;}else{if(this.power+.0001<amount){this.last='tired';return false;}this.power=Math.max(0,this.power-amount);this.recoverH=.78;}return true;}
 private faceNPC(d:Facing){if(this.guard===d)return true;if(!this.spend(true,6))return false;this.guard=d;return true;}
 direction(d:Facing){if(!this.result&&d!==this.dir&&this.cast<0&&this.heroLock<.16&&this.spend(false,7)){this.dir=d;return true;}return false;}
 draw(){if(this.result||this.heroLock>0||this.cast>=0||!this.spend(false,25))return false;this.guardTime=0;this.cast=.135;this.castFacing=this.dir;this.counterCut=this.phase==='opening';this.heroLock=.59;this.last='swing';return true;}
 parry(){if(this.result||this.heroLock>0||this.cast>=0||!this.spend(false,18))return false;this.guardTime=.30;this.heroLock=.36;return true;}
 private choose(){// All stance choices are made before the next input/impact. Never rotate guard on contact.
  this.turn++;const bias=[.26,.60,.43][this.rival],d=this.rng()<bias?this.previous:directions[Math.floor(this.rng()*4)%4];this.faceNPC(d);this.incoming=this.guard;this.fake=directions[(directions.indexOf(this.guard)+2)%4];this.riposte=false;
  if(this.enemyPower<21){this.enter('watch',.72);return;}if(this.rival===1&&this.turn%2===1&&this.faceNPC(this.fake))this.enter('fake',.33);else this.enter('wind',[.57,.46,this.turn%2?.69:.31][this.rival]);}
 private resolveHero(){const d=this.castFacing;this.previous=d;const defend=!this.counterCut&&['watch','wind','fake','bind'].includes(this.phase)&&this.guard===d;
  if(defend&&this.spend(true,[15,12,10][this.rival])){this.blocks++;this.last='block';this.riposte=true;this.enter('bind',.29);return;}
  this.lastDamage=edgeAt(this.illness.hp)*(this.counterCut?1.17:1);this.foe=Math.max(0,this.foe-this.lastDamage);this.heroHits++;this.last='foe-hit';this.riposte=false;
  if(this.foe<=0){this.result='win';return;}if(this.phase!=='cut')this.enter('stagger',.42);
 }
 private resolveNPC(){if(this.guardTime>0&&this.dir===this.incoming){this.parries++;this.heroLock=.065;this.guardTime=0;this.last='parry';this.riposte=false;this.enter('opening',.62);return;}
  this.illness.hp=Math.max(0,this.illness.hp-heavy[this.rival]*(this.riposte?1.12:1));this.heroLock=.40;this.cast=-1;this.guardTime=0;this.npcHits++;this.last='hero-hit';this.riposte=false;if(this.illness.hp<=0){this.result='lose';return;}this.enter('recover',.50);}
 step(dt:number){this.last='none';if(this.result)return;this.illness.advance(dt);this.heroLock=Math.max(0,this.heroLock-dt);this.guardTime=Math.max(0,this.guardTime-dt);this.recoverH=Math.max(0,this.recoverH-dt);this.recoverE=Math.max(0,this.recoverE-dt);if(!this.recoverH)this.power=Math.min(staminaMax,this.power+dt*24);if(!this.recoverE)this.enemyPower=Math.min(staminaMax,this.enemyPower+dt*[19,22,23][this.rival]);
  if(this.cast>=0){this.cast-=dt;if(this.cast<=0){this.cast=-1;this.resolveHero();return;}}
  this.remaining-=dt;if(this.remaining>0)return;
  switch(this.phase){case 'watch':this.choose();break;case 'fake':if(!this.faceNPC(this.incoming))this.incoming=this.guard;this.enter('wind',.43);break;case 'bind':this.incoming=this.guard;this.enter('wind',[.46,.37,.38][this.rival]);break;case 'wind':if(!this.spend(true,21)){this.riposte=false;this.enter('watch',.8);break;}this.enter('flash',this.riposte?.19:[.22,.18,.16][this.rival]);break;case 'flash':this.enter('cut',.095);break;case 'cut':this.resolveNPC();break;case 'stagger':case 'opening':case 'recover':{this.riposte=false;const d=this.rng()<[.55,.83,.70][this.rival]?this.previous:directions[Math.floor(this.rng()*4)%4];this.faceNPC(d);this.enter('watch',[.45,.37,.32][this.rival]);break;}}
 }
}
