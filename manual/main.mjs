import {current as tide} from './current.mjs';
import {inscribe} from './inscribe.mjs';
import {orchestra} from './orchestra.mjs';
import {carillon} from './carillon.mjs';
import {$,meta,asset,tag,icon,hint,quiet,roman,bodyStart} from './table.mjs';
import {develop} from './photograph.mjs';
import {lamps} from './lamps.mjs';
import {turns} from './turns.mjs';
const parts=[
 ['proof','显影','让夜色落在纸上',develop],
 ['tide','游动','一阵波游过脊背',tide],
 ['lamps','点灯','给鲸背布光',lamps],
 ['type','排谱','听听一句话',carillon],
 ['sound','分轨','六把调音推子',orchestra],
 ['ink','写早','六笔写完清晨',inscribe],
 ['leaves','手翻','一张纸上的电影',turns],
];
const cache=new Map,dialog=$('catalog'),leaves=$('pages');
let current=-1,active;
function hash(){return Math.max(0,parts.findIndex(([name])=>name===location.hash.slice(1)))}
function go(n,byHand=true){
 if(dialog.open)dialog.close();
 n=(n+parts.length)%parts.length;
 if(n===current)return;
 const spec=parts[n],entry=spec[3];
 const previous=current;
 if(active){active.hide?.();active.node.classList.remove('show');active.node.hidden=true}
 $('alert').hidden=true;
 current=n;
 document.body.dataset.page=String(n);
 let section=cache.get(n);
 if(!section){
  const node=document.createElement('section');node.className='spread '+spec[0];node.id='leaf-'+n;
  node.setAttribute('aria-labelledby','heading-'+n);
  leaves.append(node);
  section=Object.assign(entry(node,n),{node});cache.set(n,section)
 }
 document.title=spec[1]+' · 造鲸手册';
 section.node.hidden=false;
 section.node.style.setProperty('--swing',previous>n?'-12px':'12px');
 if(byHand&&!quiet.matches)section.node.classList.add('show');
 active=section;
 for(let [i,b] of Array.from($('tabs').children).entries()){
  for(let e of [b,$('contents').children[i]]){
   if(i===current)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current')
  }
 }
 $('earlier').disabled=!n;
 $('later').firstElementChild.textContent=n===parts.length-1?'回到扉页':'下一页';
 $('number').textContent=tag(n+1)+' / 07';
 if(byHand)try{history.pushState(null,'','#'+spec[0])}catch{location.hash=spec[0]}
 if(byHand&&leaves.contains(document.activeElement))leaves.focus({preventScroll:true});
 window.scrollTo({top:0,left:0,behavior:'instant'});
 active.show?.()
}
$('whale').src=asset('emblem');$('seal').src=asset('chop');
leaves.replaceChildren();
parts.forEach(([id,title,name],index)=>{
 for(let k of ['tabs','contents']){
  const b=document.createElement('button');
  b.innerHTML=k==='tabs'?`<small>${tag(index+1)}</small><span>${title}</span>`:`<em>${roman[index]}</em><span>${title}</span><small>${name}</small>`;
  b.setAttribute('aria-label',title+'，'+name);
  b.onclick=()=>go(index);
  $(k).append(b)
 }
});
$('first').onclick=()=>go(0);
$('earlier').onclick=()=>go(Math.max(0,current-1));
$('later').onclick=()=>go(current+1);
$('chapters').onclick=()=>{active?.suspend?.();dialog.showModal()};
$('close-list').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{if(!document.hidden)active?.wake?.()});
dialog.addEventListener('click',e=>{
 const b=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
});
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{hint('可以用浏览器的全屏命令放大书页。')}
}
$('wide').onclick=full;
$('wide').hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>{
 const up=!!document.fullscreenElement,b=$('wide');b.innerHTML=icon(up?'shrink':'wide');b.title=up?'退出全屏':'全屏';b.setAttribute('aria-label',b.title);
});
document.addEventListener('keydown',e=>{
 if($('rostrum')?.open)return;
 if(e.key==='Escape'&&document.body.classList.contains('enlarged')){active?.key?.(e);e.preventDefault();return}
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||dialog.open||e.isComposing||e.target.matches('input,textarea,select,video,[contenteditable]'))return;
 if(active?.key?.(e)){e.preventDefault();return}
 if(e.key==='ArrowLeft'&&current>0){e.preventDefault();go(current-1)}
 else if(e.key==='ArrowRight'&&current<6){e.preventDefault();go(current+1)}
 else if(e.key.toLowerCase()==='f'){e.preventDefault();full()}
 else if(e.key==='Home'){e.preventDefault();go(0)}
 else if(e.key==='End'){e.preventDefault();go(6)}
});
window.addEventListener('hashchange',()=>go(hash(),false));
window.addEventListener('popstate',()=>go(hash(),false));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)active?.suspend?.();
 else if(!dialog.open)active?.wake?.()
});
window.addEventListener('pagehide',()=>active?.suspend?.());
if(__TRIAL__)window.bindery={cache,go,get page(){return active}};
go(hash(),false)

