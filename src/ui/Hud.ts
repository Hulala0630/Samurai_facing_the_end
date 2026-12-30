import { UiScript } from '@seastar/liko';
import './Hud.css';
const names=['斗笠浪人','白须剑客','玄甲客'], counts=['初 番','次 番','终 番'];
export class HudUi extends UiScript{
 onMount(){this.on('pointerdown','[data-cmd]',(el,e)=>{e.stopPropagation();this.broadcast('intent',{cmd:el.dataset.cmd});});}
 onShow(){this.render();} onDataChange(){this.render();}
 private render(){ const get=<T>(k:string,d:T):T=>(this.stage.data.get(k) as T | undefined)??d; const mode=get<string>('mode','title'), n=get<number>('stageNo',0), title=mode==='title'||mode==='help';
 const show=(s:string,v:boolean)=>this.setClass(s,'ui-hidden',!v);show('.front',title);show('.frontFoot',title);show('.combat',!title);show('.curtain',!['title','duel'].includes(mode));
 const pips=(s:string,max:number,hp:number)=>{const el=this.$(s);const sig=`${max}:${hp}`;if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=Array.from({length:max},(_,i)=>`<i class="${i>=hp?'empty':''}"></i>`).join('');el.setAttribute('aria-label',`生命 ${hp} 格，共 ${max} 格`);}};
 pips('.life',5,get<number>('life',5));pips('.foeLife',n===0?3:4,get<number>('foeLife',3));this.setText('.foe',names[n]);this.setText('.actNo',counts[n]);this.setText('.notice',get<string>('notice',''));this.setText('.sound',get<boolean>('muted',false)?'声音 · 关':'声音 · 开');this.setText('.selected',({up:'上',down:'下',left:'左',right:'右'} as Record<string,string>)[get<string>('facing','up')]);
 if(['title','duel'].includes(mode))return;
 let k='',h='',p='',b='';if(mode==='help'){k='芒原手帖　／　读势';h='看势，听拍';p='看对手刀尖所指，按方向键选择架势。\n同向按 Z：等刀将落时招架，听到「铮」立刻按 X 返刀。\n反向按 X：刀脊刚亮时抢攻。出手太早会落空，一时不能再出招。';b='收起手帖';}else if(mode==='pause'){k='休　／　风止';h='暂 歇';p='对决已暂停，恢复后从原来的时刻继续。\n方向键选势　·　Z 同向招架　·　X 反向抢攻';b='返回对决';}else if(mode==='lost'){k=counts[n]+'　／　败北';h='再候一刀';p=get<string>('note','')+'\n本番重试，双方生命回满。';b='再战此人';}else if(mode==='ending'){k='终 幕　／　芒原三番';h='三番皆破';p=`风又起了。你收刀入鞘。\n本次旅程中，精准招架 ${get<number>('deflects',0)} 次。`;b='再入芒原';}else if(mode==='won'){k=counts[n]+'　／　胜负已分';h='此番取胜';p=n===0?'下一位是白须剑客。他会先骗你出手，再换一个方向。':'下一位是玄甲客。他快慢交替，一击削去两格生命。';b='迎战下一人';}this.setText('.kicker',k);this.setText('.heading',h);this.setText('.copy',p);this.setText('.sheetGo',b);}
}