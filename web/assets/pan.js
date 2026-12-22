// 触摸和触控板交给浏览器。鼠标只在实际溢出的图表内拖动，普通点击仍可打开链接、放大题图和切换电平。
(()=>{
 const regions='.mapbox,.stage .drawing,.viewport,.sidelist,.eq.overflow,.sv-scroll,.labtable .overflow,.jg-scroll';
 let drag=null,ignore=null;
 const finish=()=>{
   if(!drag)return;
   const {el,id,moved}=drag;drag=null;
   el.classList.remove('drag-scrolling');
   if(moved)ignore=el;
   if(el.hasPointerCapture(id))el.releasePointerCapture(id)
 };
 document.addEventListener('pointerdown',e=>{
   ignore=null;
   if(e.pointerType!=='mouse'||e.button!==0||e.shiftKey||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('button,select,input,textarea'))return;
   const el=e.target.closest(regions);if(!el)return;
   const dx=el.scrollWidth-el.clientWidth,dy=el.scrollHeight-el.clientHeight;
   if(dx<2&&dy<2)return;
   const rect=el.getBoundingClientRect();
   if(e.clientX>=rect.left+el.clientLeft+el.clientWidth||e.clientY>=rect.top+el.clientTop+el.clientHeight)return;
   drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop,moved:false,dx,dy}
 },true);
 document.addEventListener('dragstart',e=>{if(drag&&drag.el.contains(e.target))e.preventDefault()},true);
 document.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const {el,id,x,y,left,top,dx,dy}=drag;
   if(!el.isConnected||!(e.buttons&1)){finish();return}
   const mx=e.clientX-x,my=e.clientY-y;
   if(!drag.moved){
     if(Math.max(dx>1?Math.abs(mx):0,dy>1?Math.abs(my):0)<5)return;
     drag.moved=true;el.setPointerCapture(id);el.classList.add('drag-scrolling');
     const range=window.getSelection();
     if(range?.anchorNode&&el.contains(range.anchorNode))range.removeAllRanges()
   }
   if(dx>1)el.scrollLeft=left-mx;
   if(dy>1)el.scrollTop=top-my
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
   if(drag&&e.pointerId===drag.id)finish()
 },true);
 window.addEventListener('blur',finish);
 document.addEventListener('click',e=>{
   if(ignore&&e.detail&&ignore.contains(e.target)){
     e.preventDefault();e.stopImmediatePropagation()
   }
   ignore=null
 },true);
 window.addEventListener('hashchange',()=>{finish();ignore=null});
})();
