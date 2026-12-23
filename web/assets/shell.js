// 顶栏与课本、手册共用一层导航。只隔离弹窗下的内容，保留顶栏操作。
(()=>{
'use strict';
const root=document.documentElement,header=document.getElementById('header');
const shade=document.createElement('div');
shade.id='page-shade';shade.hidden=true;
document.body.append(shade);
const stack=[],blocked=new Set();
const top=()=>stack.at(-1)?.box;
let currentLink=null;
function size(){
 const h=header.getBoundingClientRect().height+'px';
 if(root.style.getPropertyValue('--top-height')!==h)root.style.setProperty('--top-height',h)
}
new ResizeObserver(size).observe(header);
window.addEventListener('resize',size);
const bookLink=()=>header.querySelector('[data-toc]');
function bookSelected(active){
 const book=bookLink();
 if(active&&!book?.classList.contains('on')){
  currentLink=header.querySelector('nav .on');
  currentLink?.classList.remove('on');currentLink?.removeAttribute('aria-current');
  book?.classList.add('on');book?.setAttribute('aria-current','page')
 }else if(!active&&book?.classList.contains('on')){
  book.classList.remove('on');book.removeAttribute('aria-current');
  currentLink?.classList.add('on');currentLink?.setAttribute('aria-current','page');currentLink=null
 }
}
function refresh(){
 const active=top();
 for(const el of blocked)el.removeAttribute('inert');
 blocked.clear();
 shade.hidden=!active;
 root.classList.toggle('has-study-layer',!!active);
 for(const {box} of stack)box.toggleAttribute('data-behind',box!==active);
 // 手册是搭建台的子节点，不能直接禁用整个 main。
 for(let node=active;node&&node!==document.body;node=node.parentElement){
  for(const el of node.parentElement.children){
   if(el===node||el===header||el===shade||el.hasAttribute('inert')||el.matches('#toast,#exit-reminder,script,link'))continue;
   el.setAttribute('inert','');blocked.add(el)
  }
 }
 bookSelected(stack.some(({box})=>box.classList.contains('reader858')));
 size()
}
function prune(restore=true){
 const old=stack.at(-1);
 for(let i=stack.length-1;i>=0;i--){
  const {box,watch}=stack[i];
  if(box.open&&box.isConnected)continue;
  watch.disconnect();box.removeAttribute('data-behind');stack.splice(i,1)
 }
 if(!old)return;
 refresh();
 if(restore&&old.box!==top()&&old.origin?.isConnected&&!old.origin.closest('[inert]')&&
    (!document.activeElement||document.activeElement===document.body)){
  old.origin.focus({preventScroll:true})
 }
}
function clear(until){
 for(const {box} of stack.slice().reverse()){
  if(box===until)break;
  if(box.open){box.dispatchEvent(new Event('study:leaving'));box.close()}
 }
 prune(false)
}
function cancel(){
 const box=top();
 if(!box)return false;
 if(box.dispatchEvent(new Event('cancel',{cancelable:true})))box.close();
 return true
}
window.showStudyLayer=box=>{
 document.dispatchEvent(new Event('study:layer'));
 if(box.open){clear(box);return}
 prune(false);
 const origin=document.activeElement;
 for(const el of document.querySelectorAll('#main [data-study-pause]'))el.dispatchEvent(new Event('study:pause'));
 const watch=new MutationObserver(()=>prune());
 watch.observe(box,{attributes:true,attributeFilter:['open']});
 stack.push({box,origin,watch});
 refresh();
 box.show()
};
window.studyLayerActive=box=>box===top();
window.dismissStudyLayer=cancel;
shade.addEventListener('click',cancel);
document.addEventListener('click',e=>{
 if(!header.contains(e.target))return;
 const a=e.target.closest('a');
 if(a?.hasAttribute('data-toc')){
  clear(document.querySelector('dialog.reader858[open]'))
 }else if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  const wasReading=bookLink()?.classList.contains('on');
  clear();window.openSavedTab?.(e,a,wasReading)
 }
 else if(e.target.closest('[data-do=search]')){
  if(top()?.classList.contains('searchbox'))top().querySelector('input')?.focus();
  else if(document.querySelector('#modal[open]'))clear()
 }
},true);
document.addEventListener('keydown',e=>{
 if(!top()||e.isComposing||e.defaultPrevented)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel()}
},true);
window.addEventListener('hashchange',()=>clear());
})();
