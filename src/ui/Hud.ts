import {UiScript} from '@seastar/liko';
import './Hud.css';
import './Scroll.css';
import './Inlay.css';
import {inkLetters} from './InkLetters';
const who=['斗笠浪人','白须剑客','玄甲客'], act=['初番','次番','终番'];
export class HudUi extends UiScript{
 onMount(){let last='',time=0;this.on('pointerdown','[data-cmd]',(el,e)=>{e.stopPropagation();last=el.dataset.cmd||'';time=performance.now();this.broadcast('intent',{cmd:last});});this.on('click','[data-cmd]',(el,e)=>{e.stopPropagation();const c=el.dataset.cmd||'';if(c===last&&performance.now()-time<900)return;this.broadcast('intent',{cmd:c});});}
 onShow(){for(const el of this.$$('.title-area,.folio'))el.classList.add('scroll');this.paint();inkLetters(this.root);}onDataChange(){this.paint();inkLetters(this.root);}
 private paint(){const val=<T>(k:string,d:T)=>(this.stage.data.get(k) as T|undefined)??d;const m=val<string>('mode','title'),n=val<number>('stageNo',0),tr=val<number>('lesson',0),wanted=val<string>('wanted',''),f=val<string>('facing','up');const show=(s:string,v:boolean)=>this.setClass(s,'ui-hidden',!v);const live=m==='duel'||m==='train';show('.title-area',m==='title');show('.landing',m==='title');show('.fight-ui',m!=='title');show('.shade',!live&&m!=='title');show('.coach',m==='train');this.root.classList.toggle('formal',m==='duel');
 this.setText('.audio-btn',val('muted',false)?'声音 · 关':'声音 · 开');this.setText('.foe',who[n]);this.setText('.scene-tag',tr>0?'道场 · 无伤练习':`${act[n]}　／　芒原`);
 const pips=(s:string,h:number,mx:number)=>{const el=this.$(s),sig=h+'/'+mx;if(el.dataset.sig===sig)return;el.dataset.sig=sig;el.setAttribute('aria-label',sig+' 格');el.innerHTML=Array.from({length:mx},(_,i)=>`<i class="${i>=h?'off':''}"></i>`).join('');};pips('.life',val('life',5),5);pips('.foeLife',val('foeLife',3),n===0?3:4);
 this.setText('.label',tr>0?`习剑\n${Math.min(tr,3)} / 3`:'读 势');this.setText('.cue',val('cue',''));this.setText('.tip',val('tip',''));
 for(const b of this.$$<HTMLButtonElement>('.toolbar [data-cmd]')){const c=b.dataset.cmd;b.classList.toggle('chosen',c===f);b.classList.toggle('nextkey',m==='train'&&!!wanted&&wanted===c);}
 if(live||m==='title')return;let k='',h='',p='',button='';if(m==='graduated'){k='稽古完了　／　实战准备';h='你接下了这一刀';p='同向招架，听见碰撞再拔刀。下一场对手不会停下来等你。';button='进入第一场';}else if(m==='pause'){k='芒原　／　暂停';h='歇一拍';p='对决时间已停。可以继续，也可以重新练习，再回到当前对手。';button='继续';}else if(m==='lost'){k=act[n]+'　／　败北';h='再候一刀';p=val('note','')+'\n本场重试，双方生命回满。';button='重试本场';}else if(m==='won'){k=act[n]+'　／　胜负已分';h='此番取胜';p=n===0?'白须剑客喜欢虚晃。等刀真的亮了，再决定是否出手。':'玄甲客快慢交错，击中一次会削去两格生命。';button='迎战下一人';}else{k='终幕　／　芒原三番';h='三番皆破';p='风又起了，刀已归鞘。';button='重新对决';}this.setText('.cap',k);this.setText('.heading',h);this.setText('.copy',p);this.setText('.next',button);show('.back',['pause','lost','graduated'].includes(m));}
}
