/* 信号演示、手册和自由搭建共用同一播放速度。数值表示完整周期或演示步数。 */
(()=>{
'use strict';
const initial=1.5, min=1, max=10;
const key='logic858.rate.v1', active=new Set(), mounted=new WeakMap();
const valid=n=>Number.isFinite(n)&&n>=min&&n<=max;
const round=n=>Math.round(n*100)/100;
let value=initial;
function read(){
 try{const n=Number(localStorage.getItem(key));value=valid(n)?round(n):initial}catch{}
}
function save(){
 try{localStorage.setItem(key,String(value))}catch{}
}
function update(n){
 if(!valid(n)||round(n)===value)return;
 value=round(n);
 for(const sync of active)sync(value);
}
function elsewhere(e){
 if(e.key===key)update(e.newValue==null?initial:Number(e.newValue));
}
window.mountRate=function(root,kind,callback){
 mounted.get(root)?.destroy();
 if(!active.size){read();window.addEventListener('storage',elsewhere)}
 const unit='步/秒';
 const title='每秒演示步数'+'，范围 '+min+'～'+max;
 root.innerHTML='<span>速度</span><input type="range" min="'+min+'" max="'+max+'" step="0.01" aria-label="拖动调速">'+
  '<input type="number" min="'+min+'" max="'+max+'" step="0.01" inputmode="decimal" autocomplete="off" aria-label="播放速度（'+unit+'）"><span>'+unit+'</span>';
 root.setAttribute('title',title);
 const [slider,field]=root.querySelectorAll('input');
 const events=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:events.signal});
 let frame=0,dirty=false,typing=false;
 function show(n){
  slider.value=n;
  slider.setAttribute('aria-valuetext',n+' '+unit);
  if(!typing)field.value=n;
 }
 function sync(n){
  show(n);
  callback?.(n);
 }
 function drag(){
  frame=0;
  update(slider.valueAsNumber);
 }
 function flush(){
  if(frame){cancelAnimationFrame(frame);drag()}
  if(dirty){save();dirty=false}
 }
 function commit(){
  if(valid(field.valueAsNumber)){update(field.valueAsNumber);dirty=true}
  show(value);flush();
 }
 on(slider,'input',()=>{
  dirty=true;
  if(!frame)frame=requestAnimationFrame(drag);
 });
 on(slider,'change',()=>{dirty=true;update(slider.valueAsNumber);flush()});
 // 输入中允许短暂的空串、小数点和越界值。结束编辑时恢复最后一个有效值。
 on(field,'input',()=>{
  const n=field.valueAsNumber;
  if(!valid(n))return;
  typing=true;dirty=true;
  try{update(n)}finally{typing=false}
 });
 on(field,'change',commit);
 on(field,'blur',commit);
 on(field,'keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();commit();field.select()}
 });
 on(window,'pagehide',flush);
 const control={
  get value(){return value},
  destroy(){
   if(!active.delete(sync))return;
   events.abort();mounted.delete(root);
   flush();
   if(!active.size)window.removeEventListener('storage',elsewhere);
  }
 };
 show(value);active.add(sync);mounted.set(root,control);
 return control;
};
})();

// 只显示已完成的完整周期。每次 CLK 翻转仍单独采样。
window.paintPulseNumber=(slot,edges)=>{
 const digits=String(Math.floor(edges/2));
 if(!slot.firstElementChild)slot.innerHTML='<span class="beat-n"></span><span> CLK</span>';
 const center=slot.firstElementChild;
 if(center.textContent===digits)return;
 center.textContent=digits;
 center.style.fontSize=digits.length>7?(7/digits.length)+'em':'';
 slot.title=digits+' CLK';
};
