/* 元件手册 · 用真实引脚和搭建台同一套仿真器演算。 */
(()=>{
'use strict';
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,z=16)=>window.ic(k,z);
// 逻辑图按功能分组。DIP 俯视图使用实际 16 脚封装数据，依次对应 inputs、outputs。
const physical={
 '74X148':[[10,11,12,13,1,2,3,4,5],[9,7,6,14,15]],
 '74X138':[[6,4,5,1,2,3],[15,14,13,12,11,10,9,7]],
 '74X139':[[1,2,3,15,14,13],[4,5,6,7,12,11,10,9]],
 '74X151':[[7,11,10,9,4,3,2,1,15,14,13,12],[5,6]],
 '74X153':[[6,5,4,3,10,11,12,13,14,2,1,15],[7,9]],
 '74X157':[[2,3,5,6,11,10,14,13,1,15],[4,7,9,12]],
 '74X85':[[10,12,13,15,9,11,14,1,2,4,3],[7,5,6]],
 '74X283':[[5,3,14,12,6,2,15,11,7],[4,1,13,10,9]],
 '74X161':[[3,4,5,6,7,10,9,1,2],[14,13,12,11,15]],
 '74X163':[[3,4,5,6,7,10,9,1,2],[14,13,12,11,15]],
 '74X194':[[3,4,5,6,2,7,10,9,1,11],[15,14,13,12]]
};
// 输入行、输出行、分组线以及元件功能简写。等距排列的行可由相同序号共享。
const counterRows=[[0,1,2,3,4.5,5.5,6.5,7.5,8.5],[0,1,2,3,5.5],[],'CTR 4'];
const positions={
 '74X148':[[0,1,2,3,4,5,6,7,8.5],[1,2,3,7,8.5],[],'PRI'],
 '74X138':[[0,1,2,4,5,6],[0,1,2,3,4,5,6,7],[],'3 → 8'],
 '74X139':[[0,1,2,4.5,5.5,6.5],[0,1,2,3,4.5,5.5,6.5,7.5],[3.75],'2 → 4'],
 '74X151':[[0,1,2,3,4.5,5.5,6.5,7.5,8.5,9.5,10.5,11.5],[7,9],[],'MUX'],
 '74X153':[[1,2,3,4,6.5,7.5,8.5,9.5,11,12,0,5.5],[2,7.5],[4.75,10.25],'MUX'],
 '74X157':[[0,1,2.5,3.5,5,6,7.5,8.5,10,11],[.5,3,5.5,8],[1.75,4.25,6.75,9.25],'MUX'],
 '74X85':[[0,1,2,3,4.5,5.5,6.5,7.5,9,10,11],[4,5,6],[],'COMP'],
 '74X283':[[0,1,2,3,4.5,5.5,6.5,7.5,9],[1,3,5,7,9],[],'Σ'],
 '74X163':counterRows,'74X161':counterRows,
 '74X194':[[0,1,2,3,4.5,5.5,7,8,9.5,10.5],[0,1,2,3],[],'SRG 4'],
 srff:[[0,4,2],[0,4],[],'SR'],jkff:[[0,4,2],[0,4],[],'JK'],
 dff:[[0,3],[0,3],[],'D'],tff:[[0,3],[0,3],[],'T']
};
function schematic(t,spec,dip,edge,minPitch){
 const ports=[spec.inputs,spec.outputs],pins=physical[t];
 const [lhs,rhs,dividers,kind]=positions[t],rows=[lhs,rhs];
 const last=Math.max(...lhs,...rhs),pitch=Math.max(minPitch,dip?30:last<=4?36:last>10?24:28);
 const height=dip?68+7*pitch:Math.round(last*pitch)+84,base=55;
 let baseArt='',pinArt='';
 const ink=(x,y,txt,cls='',anchor='middle')=>`<text class="${cls}" text-anchor="${anchor}" x="${x}" y="${y}" dy=".34em">${safe(txt)}</text>`;
 if(dip){
  baseArt=`<path class="hb-body" d="M130 10H181A13 13 0 0 0 207 10H258V${height-10}H130Z"/><circle cx="144" cy="22" r="4" fill="#585e7c"/>
   <text transform="translate(194 ${height/2}) rotate(-90)" text-anchor="middle" class="hb-chiptext" dy=".35em">${t}</text>`;
 }else{
  baseArt=`<rect class="hb-body" x="94" y="5" width="200" height="${height-10}" rx="2"/>
   ${ink(194,24,pins?t:kind,'hb-chiptext')}`;
  const lines=[...dividers.map(row=>base+row*pitch),height-5];
  let top=37;
  for(let j=0;j<lines.length;j++){
   const end=lines[j],shared=j===lines.length-1&&['74X153','74X157'].includes(t);
   if(pins)baseArt+=ink(194,(top+end)/2,shared?'共用':kind,'hb-kind');
   baseArt+=`<path d="M94 ${top}H294" class="hb-separator"/>`;
   top=end;
  }
 }
 function terminal(d,i,no){
  const supply=d<0,input=d===0,key=supply?(no===16?'VCC':'GND'):ports[d][i];
  const left=dip?no<=8:input,sgn=left?1:-1;
  const x=left?0:388,at=n=>x+n*sgn;
  const y=dip?35+pitch*(left?no-1:16-no):base+pitch*rows[d][i];
  const anchor=left?'start':'end',clk=input&&i===spec.clock;
  const inverted=spec.low.includes(key)||key==='QN',bubble=inverted||clk&&edge==='fall';
  let body='';
  if(dip){
   body+=`<rect class="hb-leg" x="${left?109:258}" y="${y-8}" width="21" height="16" rx="1.5"/>`+
     ink(at(148),y,no,'hb-number')+ink(at(98),y,key,inverted&&!key.endsWith('′')?'hb-neg':'',left?'end':'start');
  }else{
   body+=`<path class="hb-lead" d="M${at(40)} ${y}H${at(bubble?85:94)}"/>`;
   if(bubble)body+=`<circle class="hb-body" cx="${at(89.5)}" cy="${y}" r="4.5"/>`;
   if(clk)body+=`<path class="hb-triangle" d="M94 ${y-7}l11 7 -11 7"/>`;
   body+=ink(at(clk?112:106),y,key,'',anchor);
   if(pins)body+=ink(at(62),y-8,no,'hb-number');
  }
  if(supply)return `<g>${body}</g>`;
  const attr=input?`role="button" tabindex="0" data-hbin="${i}"`:`data-hbout="${i}"`;
  return `<g ${attr} class="hb-contact"><title>${safe(key)}</title>
    <rect x="${left?0:236}" y="${y-(pitch-.4)/2}" width="152" height="${pitch-.4}" fill="transparent"/>
    ${body}<rect x="${left?4:348}" y="${y-10}" width="36" height="20" rx="${input?5:10}" class="hb-bit"/>
    ${ink(at(22),y,'?','hb-signal')}</g>`
 }
 for(let d=0;d<=1;d++)ports[d].forEach((_,i)=>{pinArt+=terminal(d,i,pins?.[d][i])});
 if(dip)pinArt+=terminal(-1,0,8)+terminal(-1,0,16);
 return `<svg class="hb-drawing" viewBox="0 0 388 ${height}" role="group" aria-label="${safe(spec.title)} ${dip?'DIP 俯视图':'逻辑符号图'}" xmlns="http://www.w3.org/2000/svg">${baseArt}${pinArt}</svg>`
}

const asBits=(t,n)=>{const str=n.toString(2).padStart(4,'0');return t==='74X194'?[...str].reverse().join(''):str};
const sampleMap={
 'dff:2':{o:1,i:0,invert:false},
 '74X163:4':{o:4,i:6,invert:true},
 '74X161:4':{o:4,i:6,invert:true},
 '74X194:3':{o:3,i:4,invert:false},
 '74X194:4':{o:3,i:4,invert:true}
};
const external={
 '74X138:0':'F 按外接两个与门和一个与非门推算。',
 '74X138:1':'图示为低八路，高八路另接一片 74X138。',
 '74X139:2':'四路片选信号分别接各数据选择器的 EN。',
 '74X153:2':'两组使能互补，两个输出经或门合成八选一输出。',
 '74X157:0':'S 手动设定。自动比较需外接 74X85 和异或门。',
 '74X157:2':'当前为一组预设码字。自动转换需按图答 4-4 外接与非门。'
};
// 手册中只操作一片芯片，按照应用给出的外部接法推算结果，保持实际输出区的端口不变。
function reading(key,v,y){
 const value=bits=>bits.reduceRight((n,b)=>2*n+b,0);
 const status=ok=>ok?'与本次输出相符':'与本次输出不同，请检查数据和使能';
 switch(key){
  case '74X138:0':
   return '按图外接门后，F = (Y0 · Y3 · Y6 · Y7)′ = '+(1-y[0]*y[3]*y[6]*y[7]);
  case '74X139:2':{
   const k=y.slice(0,4).indexOf(0);
   return k<0?'第一组已禁止，四片均不选通':'1Y'+k+' 选通第 '+(k+1)+' 片，对应总地址 '+8*k+'～'+(8*k+7);
  }
  case '74X151:1':case '74X151:2':{
   const votes=v[1]+v[2]+v[3],majority=key.endsWith(':1'),expected=majority?+(votes>=2):votes%2;
   return 'CBA 含 '+votes+' 个 1，'+(majority?'多数表决':'判奇')+'应为 '+expected+'。'+status(y[0]===expected)+'。';
  }
  case '74X153:1':{
   const sum=v[8]+v[9];
   return '半加器应给出和 '+(sum%2)+'、进位 '+(sum>>1)+'。'+status(y[0]+2*y[1]===sum)+'。';
  }
  case '74X153:2':
   return '按图外接或门后，1Y + 2Y = '+(y[0]|y[1])+(v[10]===v[11]?'。两组使能应互补。':'');
  case '74X157:0':{
   const a=value([v[0],v[2],v[4],v[6]]),b=value([v[1],v[3],v[5],v[7]]);
   return '较小值为 '+Math.min(a,b)+'，较大值为 '+Math.max(a,b)+'。'+(v[9]?'当前已禁止输出。':a===b?'两数相等。':'取较小值时应设 S = '+Number(a>b)+'。');
  }
  case '74X283:3':{
   if(!v[8])return '减法需 C0 = 1。当前 C0 = 0，差少 1。';
   const a=value(v.slice(0,4)),b=15-value(v.slice(4,8));
   return '按无符号减法读数，'+a+' − '+b+' = '+(a-b)+'，模 16 的差为 '+value(y.slice(0,4))+(y[4]?'，无借位。':'，有借位。');
  }
  default:return '';
 }
}
const remove=new WeakMap();
window.detachHandbook=modal=>remove.get(modal)?.();
window.openHandbook=function(modal,t,onAdd,onDemo,hbOptions={}){
 const inline=!!hbOptions.inline;
 remove.get(modal)?.();
 const chips={...window.COMBO,...window.SEQ};
 if(!Object.hasOwn(chips,t))t='74X148';
 const $=s=>modal.querySelector(s),$$=s=>Array.from(modal.querySelectorAll(s));
 let dip=false,spec,chosen,seq,edge='rise',init,pinset,feedback,engine,ticks,timer,rate;
 let minPitch=0;
 const pitchNeeded=()=>Math.ceil(25*388/Math.max(245,Math.min(408,$('.hb-illustration').clientWidth||innerWidth-64)));
 const resizePins=new ResizeObserver(()=>{
  if(!spec||!modal.isConnected||(!inline&&!modal.open)||pitchNeeded()===minPitch)return;
  const focused=document.activeElement?.closest('[data-hbin]')?.dataset.hbin;
  draw();display();
  if(focused!=null)$('[data-hbin="'+focused+'"]')?.focus({preventScroll:true})
 });
 const aborter=new AbortController();
 const listen=(event,fn)=>modal.addEventListener(event,fn,{signal:aborter.signal});
 function halt(){
  clearInterval(timer);timer=null;
  const play=$('[data-hb="play"]');if(play)play.innerHTML=icon('play',14)+'自动';
 }
 function unmount(){
  modal.removeAttribute('data-study-pause');
  halt();resizePins.disconnect();rate?.destroy();aborter.abort();remove.delete(modal);
 }
 function run(){
  clearInterval(timer);
  timer=setInterval(()=>{if(!modal.isConnected||!inline&&!modal.open)unmount();else pulse()},1000/rate.value);
 }
 remove.set(modal,unmount);
 function leave(){
  if(inline){halt();return}unmount();modal.close()
 }
 const code=t=>t.startsWith('74X')?t:chips[t].title;
 function options(data){
  return Object.entries(data).map(([k,p])=>`<option value="${k}">${safe(code(k))}${k.startsWith('74X')?'　'+safe(p.title):''}</option>`).join('');
 }
 modal.setAttribute('aria-label','元件手册');
 modal.innerHTML=`<div class="hb-bar"><strong>${icon('book',20)} 元件手册</strong>
 <select class="hb-picker" aria-label="选择元件"><optgroup label="组合逻辑">${options(COMBO)}</optgroup><optgroup label="时序逻辑">${options(SEQ)}</optgroup></select>
 <button type="button" class="hb-close" data-hb="close" aria-label="关闭手册">${icon('close',19)}</button></div>
 <div class="hb-scroll"></div>
 <div class="hb-foot"><span>${icon('circuit')} <span class="hb-foot-note"></span></span>
 <button type="button" data-hb="demo">${icon('wave',18)} 打开试验台</button>
 <button type="button" class="hb-primary" data-hb="add">${icon('plus')} 加入画布</button></div>`;
 if(inline){
   $('.hb-close').hidden=true;
   $('.hb-bar strong').innerHTML=icon('circuit',19)+' 选择元件';
   $('[data-hb="add"]').hidden=true;
   const btn=$('[data-hb="demo"]');btn.classList.add('hb-primary');
   btn.innerHTML='带到自由搭建 '+icon('arrow',16)
 }
 function chipPage(){
  halt();rate?.destroy();rate=null;dip=false;edge='rise';
  spec=chips[t];seq=typeof spec.initial==='function';
  $('.hb-picker').value=t;
  const regs=seq?`<div class="hb-config">
   <label>${spec.edge?'初态 Q':'初态 '+(t==='74X194'?'QA～QD':'QD～QA')}
    <select class="hb-init" aria-label="初始状态">${Array.from({length:spec.edge?2:16},(_,i)=>`<option value="${i}">${spec.edge?i:asBits(t,i)}</option>`).join('')}</select></label>
   ${spec.edge?'<label>触发沿 <select aria-label="触发沿" class="hb-edge"><option value="rise">↑ 上升沿</option><option value="fall">↓ 下降沿</option></select></label>':'<span>↑ 上升沿</span>'}
   <span class="cb-rate"></span>
   <span class="hb-clock" style="font-family:var(--signal-font);white-space:nowrap;min-width:6.5em"></span>
  </div>`:'';
  const title=t.startsWith('74X')?`<span class="hb-model">${t}</span> `:'';
  $('.hb-scroll').innerHTML=`<div class="hb-head"><h2>${title}${safe(spec.title)}</h2><a href="assets/book.pdf#page=${spec.page+8}" target="_blank" rel="noopener">原书 P${spec.page} ${icon('go',15)}</a></div>
  <p class="hb-about">${safe(spec.about)}</p>
  <div class="hb-cols">
   <div class="hb-test">
    <div class="hb-panel">
     <div class="hb-section"><h3>逻辑符号图</h3>${physical[t]?'<button data-hb="view" aria-label="切换元件示意图">封装俯视图</button>':''}</div>
     <div class="hb-illustration"></div><small class="hb-key"></small>
     ${regs}
     <div class="hb-actions">${seq?`<button type="button" class="hb-primary" data-hb="pulse">${icon('step')} 半周期</button><button type="button" data-hb="play">${icon('play',14)} 自动</button><small class="hb-count"></small>`:''}<button type="button" data-hb="reset">${icon('reset',15)} ${seq?'回初态':'还原'}</button></div>
     <div class="hb-summary" aria-live="polite"></div><p class="hb-reading"></p>
    </div>

   </div>
   <div class="hb-manual">
    <div class="hb-details"><h3>引脚与功能</h3>
    <dl>${spec.pins.map(([name,detail])=>`<div><dt>${safe(name)}</dt><dd>${safe(detail)}</dd></div>`).join('')}</dl>
    <div class="hb-tip"><h4>${icon('light',17)} 接线提示</h4><p>${safe(spec.tips)}</p></div></div>
    <div class="hb-applied">
     <h3>常见应用</h3><div class="hb-presets">${spec.examples.map((ex,i)=>`<button type="button" data-hbex="${i}">${safe(ex.title)}</button>`).join('')}</div>
     <p class="hb-note"></p><p class="hb-extra"></p>
    </div>
   </div>
  </div>`;
  if(!seq){
   const actions=$('.hb-actions');
   actions.insertAdjacentHTML('beforebegin','<div class="hb-config"><span class="cb-rate"></span><span>遍历 '+traversePins[t].map(i=>spec.inputs[i]).reverse().map(safe).join(' ')+'</span></div>');
   actions.insertAdjacentHTML('afterbegin','<button type="button" class="hb-primary" data-hb="pulse">'+icon('step',15)+'下一组</button><button type="button" data-hb="play">'+icon('play',14)+'自动</button>')
  }
  rate=mountRate($('.cb-rate'),'step',()=>{if(timer)run()});
  draw();applyExample(inline&&Number.isInteger(hbOptions.index)&&spec.examples[hbOptions.index]?hbOptions.index:0);hbOptions.index=0;$('.hb-scroll').scrollTop=0;
 }
 function draw(){
  minPitch=pitchNeeded();
  $('.hb-illustration').innerHTML=schematic(t,spec,dip,edge,minPitch);
  $('.hb-section h3').textContent=dip?'DIP-16 封装俯视图':'逻辑符号图';
  const btn=$('[data-hb=view]');
  if(btn)btn.textContent=dip?'逻辑符号图':'封装俯视图';
  $('.hb-key').textContent=dip?'缺口朝上，脚号逆时针排列。':(spec.edge?'▷ 为时钟端，带小圆圈时为下降沿。':'线旁数字为脚号。'+(spec.low.length?'空心圆表示低有效或反相。':''));
 }
 function applyExample(i){
  const item=spec.examples[i];
  if(inline)history.replaceState(null,'','#lab/chip/'+t+'~'+i);
  chosen=i;pinset=item.values.slice();init=item.init??0;feedback=sampleMap[t+':'+i];
  if(seq)$('.hb-init').value=String(init);
  $$('.hb-presets button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i?'true':'false'));
  $('.hb-note').textContent=item.note;
  const text=feedback?'反馈线从 '+spec.outputs[feedback.o]+(feedback.invert?' 经过非门后':' 直接')+'接到 '+spec.inputs[feedback.i]+'。加入画布后需另接反馈线。':external[t+':'+i]||'';
  $('.hb-extra').textContent=inline&&feedback?text.split('。')[0]+'。':text;$('.hb-extra').hidden=!text;
  $('.hb-foot-note').textContent=seq?'保留输入、初态和触发沿':'保留输入电平';
  restart();
 }
 function restart(){
  halt();ticks=0;
  if(seq)pinset[spec.clock]=0;
  const nodes=[{t,id:1,set:pinset,init,edge}],links=[];
  if(feedback){
   const {o,i,invert}=feedback;
   if(invert){nodes.push({id:2,t:'not'});links.push({a:1,o,b:2,i:0},{a:2,o:0,b:1,i})}
   else links.push({a:1,o,b:1,i});
  }
  engine=Sim.create({nodes,links});display();
 }
 function display(){
  const v=engine.inputs[1],out=engine.values[1];
  for(const input of [true,false]){
   const names=input?spec.inputs:spec.outputs;
   $$(input?'[data-hbin]':'[data-hbout]').forEach((el,i)=>{
    const x=(input?v:out)[i]??'?';
    el.dataset.level=x;
    el.querySelector('.hb-signal').textContent=x;
    const auto=input&&feedback?.i===i;
    if(input){
      el.setAttribute('aria-disabled',String(auto));
      el.setAttribute('aria-pressed',String(x===1));
      el.querySelector('title').textContent=auto?'反馈线驱动，切换应用可解除反馈':names[i]+' · 点击切换电平';
    }
    el.setAttribute('aria-label',names[i]+' '+x+(spec.low.includes(names[i])?' 低有效或反相':'')+(auto?' 反馈输入':''));
   });
  }
  if(engine.error)halt();
  $('.hb-summary').textContent=engine.error||spec.summary(v,out);
  $('.hb-summary').classList.toggle('hb-bad',!!engine.error);
  const detail=reading(t+':'+chosen,v,out);
  $('.hb-reading').textContent=detail;$('.hb-reading').hidden=!detail;
  if(seq){
    window.paintPulseNumber($('.hb-count'),Math.floor((ticks+(spec.edge&&edge==='fall'?0:1))/2));
    $('.hb-clock').textContent='CLK = '+v[spec.clock]+(ticks?(v[spec.clock]?' ↑':' ↓'):'　');
  }
 }
 function setBit(i){
  if(i===feedback?.i)return;
  pinset[i]^=1;engine.update();
  if(seq&&spec.clock===i)ticks++;
 }
 function pulse(){
  if(seq){setBit(spec.clock)}
  else{
    for(const i of traversePins[t]){pinset[i]^=1;if(pinset[i])break}
    engine.update()
  }
  display();
 }
 listen('change',e=>{
  const el=e.target;
  if(el.matches('.hb-picker')){t=el.value;chipPage()}
  if(el.matches('.hb-init')){init=+el.value;restart()}
  if(el.matches('.hb-edge')){edge=el.value;draw();restart()}
 });
 listen('click',e=>{
  e.stopPropagation();
  if(e.target===modal){
   const r=modal.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leave();
   return;
  }
  const el=e.target.closest('button,[data-hbin]');
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
  const {hb,hbin,hbex}=el.dataset;
  if(hb==='view'){dip=!dip;draw();display();return}
  if(hbin!=null){halt();setBit(+hbin);display();return}
  if(hbex!=null){applyExample(+hbex);return}
  if(hb==='close')return leave();
  if(hb==='reset'){seq?restart():applyExample(chosen);return}
  if(hb==='pulse'){halt();pulse();return}
  if(hb==='play'){
   if(timer)halt();
   else{el.innerHTML=icon('pause',14)+'暂停';pulse();if(engine.error){halt();return}run()}
   return
  }
  if(hb==='add'||hb==='demo'){
   const params={set:pinset.slice(),init,edge};
   if(seq)params.set[spec.clock]=0;
   if(hb==='demo'&&feedback)params.feedback={...feedback};
   leave();(hb==='add'?onAdd:onDemo)(t,params);
  }
 });
 listen('keydown',e=>{
  e.stopPropagation();
  if(e.target.matches('[data-hbin]')&&['Enter',' '].includes(e.key)){
   e.preventDefault();if(!e.repeat)e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  }
 });
 modal.setAttribute('data-study-pause','');
 listen('study:pause',halt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()},{signal:aborter.signal});
 listen('close',()=>{if(!modal.open)unmount()});
 chipPage();
 if(!inline&&!modal.open)window.showStudyLayer(modal);
 resizePins.observe(modal);
};
})()

