(()=>{
 'use strict';
 const host=window.studyWindow;
 if(!host)return;
 document.documentElement.classList.add('desktop858');
 const paths={menu:'M3 5h14M3 10h14M3 15h14',minimize:'M4 10h12',maximize:'M4 4h12v12H4z',
  restore:'M7 6V3h10v10h-3M3 7h10v10H3z',close:'M4 4l12 12M4 16L16 4'};
 const labels={menu:'应用菜单',minimize:'最小化',maximize:'最大化',restore:'向下还原',close:'关闭窗口'};
 const tools=document.createElement('div');
 tools.className='window-actions';tools.setAttribute('role','group');tools.setAttribute('aria-label','窗口控制');
 function style(btn,k,title=labels[k]){
  btn.title=title;btn.setAttribute('aria-label',title);
  btn.innerHTML=`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
 }
 function create(key){
  const btn=document.createElement('button');btn.type='button';btn.dataset.window=key;
  btn.onclick=()=>host.action(key);
  style(btn,key);
  return btn
 }
 const menu=create('menu'),maximize=create('maximize');
 menu.setAttribute('aria-haspopup','menu');menu.className='window-menu';
 tools.append(create('minimize'),maximize,create('close'));
 window.mountStudyWindow=header=>{
  header.prepend(menu);header.append(tools)
 };
 const doc=document.querySelector('#header.document-window');
 if(doc)window.mountStudyWindow(doc);
 function update({max,full,title}){
  document.documentElement.classList.toggle('full858',full);
  style(maximize,max||full?'restore':'maximize',full?'退出全屏':max?labels.restore:labels.maximize);
  if(doc)doc.querySelector('strong').textContent=title
 }
 host.onChange(update);host.state().then(update)
})();
