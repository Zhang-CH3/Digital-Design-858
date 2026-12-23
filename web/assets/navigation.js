// 共享 WebView 与离线网页的选择面板。保留原 select 作为数据源和 change 事件目标。
(()=>{
'use strict';
const touch=matchMedia('(pointer:coarse)');
const styled=()=>!!window.CircuitAndroid||/Android/i.test(navigator.userAgent)||touch.matches;
const item=e=>e.target.closest?.('select:not([multiple]):not(:disabled)');
const box=document.createElement('dialog');
box.className='choice-panel';box.setAttribute('aria-labelledby','choice-label');
box.innerHTML='<div class="choice-head"><strong id="choice-label"></strong><button type="button" aria-label="关闭选择面板">×</button></div><div class="choice-list" role="listbox" aria-labelledby="choice-label"></div>';
document.body.append(box);
const list=box.lastElementChild;
let current=null;
box.querySelector('button').onclick=()=>box.close();
box.onclose=()=>{if(!box.open){current=null;list.replaceChildren()}};
function open(select){
 if(box.open||!select.isConnected||!select.options.length)return;
 current=select;
 const label=select.getAttribute('aria-label')||select.title||'选项';
 box.querySelector('strong').textContent=label.startsWith('选择')?label:'选择'+label;
 list.replaceChildren();
 let group=null,focus;
 for(const opt of select.options){
  if(opt.hidden||opt.parentElement.hidden)continue;
  const g=opt.parentElement.tagName==='OPTGROUP'?opt.parentElement:null;
  if(g&&group!==g){
   const title=document.createElement('div');title.className='choice-group';title.textContent=g.label;
   list.append(title)
  }
  group=g;
  const b=document.createElement('button');
  b.type='button';b.dataset.index=opt.index;b.disabled=opt.disabled||!!g?.disabled;
  b.setAttribute('role','option');b.setAttribute('aria-selected',String(opt.selected));
  const parts=/^(第[一二三四五六七八]章)\s+(.+)$/.exec(opt.label);
  if(parts){
   const index=document.createElement('span');index.className='choice-index';index.textContent=parts[1];b.append(index)
  }
  const name=document.createElement('span');name.textContent=parts?parts[2]:opt.label;b.append(name);
  if(opt.selected){
   const check=document.createElement('span');check.setAttribute('aria-hidden','true');check.className='choice-check';check.textContent='✓';b.append(check);
   if(!b.disabled)focus=b
  }
  list.append(b);
 }
 if(!list.children.length){current=null;return}
 select.focus({preventScroll:true});
 window.showStudyLayer(box);
 focus=focus||list.querySelector('button:enabled')||box.querySelector('button');
 focus.focus({preventScroll:true});
 list.scrollTop=focus.offsetTop-list.clientHeight/2+focus.offsetHeight/2
}
list.onclick=e=>{
 const b=e.target.closest('button[data-index]'),s=current;
 if(!b||b.disabled||!s)return;
 const id=+b.dataset.index,option=s.options[id];
 box.close();
 if(!s.isConnected||s.disabled||!option||option.disabled||s.selectedIndex===id)return;
 s.selectedIndex=id;
 for(const type of ['input','change'])s.dispatchEvent(new Event(type,{bubbles:true}))
};
list.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 e.preventDefault();
 const rows=[...list.querySelectorAll('button:enabled')],i=rows.indexOf(e.target);
 const next=e.key==='Home'?0:e.key==='End'?rows.length-1:i+(e.key==='ArrowDown'?1:-1);
 rows[next]?.focus()
};
// 触屏滚动经过选择框时保持原生平移。拦截兼容鼠标事件，直到确认点击才展开。
for(const name of ['mousedown','click','keydown'])document.addEventListener(name,e=>{
 const s=item(e);
 if(!s||!styled()||s.size>1||name==='keydown'&&!['Enter',' ','ArrowDown','ArrowUp'].includes(e.key))return;
 if(name==='mousedown'&&e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(name!=='mousedown')open(s)
},true);

// Android 只在系统返回时调用。时钟值来自首次实际按下返回的单调时钟。
const message=document.createElement('div');
message.id='exit-reminder';message.role='status';message.setAttribute('aria-live','polite');
document.body.append(message);
let deadline=null,rootKey='',timer;
function reset(){
 deadline=null;rootKey='';clearTimeout(timer);message.classList.remove('visible');message.textContent=''
}
window.cancelStudyExit=reset;
for(const name of ['hashchange','pagehide'])window.addEventListener(name,reset);
document.addEventListener('visibilitychange',reset);
document.addEventListener('click',reset,true);
document.addEventListener('study:layer',reset);
function exitAtRoot(group,now){
 if(deadline!==null&&group===rootKey&&now<deadline){reset();return 'exit'}
 reset();rootKey=group;deadline=now+2600;
 message.textContent='再按一次退出数电宝典';
 void message.offsetWidth;
 message.classList.add('visible');
 timer=setTimeout(reset,2600);
 return 'prompt'
}
window.studyBack=(now=performance.now())=>{
 const top=document.querySelector('dialog[open]:not([data-behind])');
 if(top){
  if(top.classList.contains('reader858')&&window.backFromBookTab?.()){
   if(top.dataset.root==='true')return exitAtRoot('book',now);
   reset();return 'layer'
  }
  reset();
  if(top.classList.contains('tree-box')){
   const clear=top.querySelector('[data-back=clear]'),body=top.querySelector('.tree-body');
   const step=body?.classList.contains('tree-single')?0:Number(body?.dataset.step)-1;
   const prev=clear||top.querySelector('button[data-step="'+step+'"]');
   if(prev){prev.click();return 'layer'}
  }
  if(!window.dismissStudyLayer?.()&&top.dispatchEvent(new Event('cancel',{cancelable:true})))top.close();
  return 'layer'
 }
 const [key,part,detail]=location.hash.slice(1).split('/');
 let target='';
 if(key==='q')target=document.querySelector('.crumb a')?.hash||'#bank';
 if(key==='formula')target=window.studyOrigin?.()||'#study';
 if(key==='build')target='#lab';
 if(key==='lab'&&part){
  if(part==='classic')target='#lab';
  else if(part==='list')target='#lab/classic';
  else target=[...document.querySelectorAll('.lx-trail a')].at(-1)?.hash||'#lab/classic';
 }
 if(key==='record')target='#home';
 if(target&&target!==location.hash){
  reset();location.replace(target);return 'parent'
 }
 return exitAtRoot(key||'home',now)
};
})();
