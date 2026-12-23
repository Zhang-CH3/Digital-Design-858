(()=>{
'use strict';
const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>Array.from(el.querySelectorAll(q)),main=$('#main'),modal=$('#modal');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scroller=document.getElementById('page-scroll');
const chinese='零一二三四五六七八九',chapter=n=>'第'+chinese[n]+'章';
const chapters=LESSONS, bank=BANK,byid=new Map(bank.map(q=>[q.id,q])),pages=[0,1,16,44,65,107,130,197,206];
const theme=['','#7653ea','#347ce6','#089e8a','#e57836','#d95286','#5c61de','#1796b8','#a259ce'];
const topics=chapters.flatMap(c=>c.topics.map((t,i)=>Object.assign(t,{ch:c.ch,i:i+1,id:'t'+c.ch+'-'+(i+1),route:'study/'+c.ch+'/'+(i+1)})));
const qcount=n=>bank.filter(q=>q.kind!=='r'&&q.ch===n).length;
const qname=q=>q.kind==='r'?'卷 '+q.ch+' · 第'+q.num+'题':chapter(q.ch)+' · '+(q.kind==='e'?'例 ':'习题 ')+q.num;
const byTopic=new Map(topics.map(t=>[t.id,t])),lookup=v=>byTopic.get(v)||byid.get(v);
const kindnames={e:'课本例题',x:'章末习题',r:'参考试题',c:'单选自测'};
const font=(s,d=false)=>katex.renderToString(String(s),{throwOnError:false,strict:'ignore',displayMode:d,trust:false});
const rich=s=>String(s||'').split('$').map((p,i)=>i%2?font(p):esc(p).replaceAll('\n','<br>')).join('');
const eq=t=>`<div class="formula-block">
 <div class="eq overflow">${font(t.formula,true)}</div>
 <div class="formula-ref"><div>${rich(t.formulaNote)}</div>${paper(t.formulaPage,'原书')}</div>
 </div>`;
const link=(href,t,cls='more',icon='')=>`<a class="${cls}" href="#${href}">${icon?ic(icon,17):''}${t}</a>`;
const button=(action,t,cls='',title=t)=>`<button data-do="${esc(action)}" class="${cls}" title="${esc(title)}" aria-label="${esc(title)}">${t}</button>`;
const more=(href,t)=>link(href,t+ic('next',16)),paper=(p,t='原书',section='')=>`<a class="more"${section?' data-section="'+esc(section)+'"':''} href="assets/book.pdf#page=${Number(p)+8}" target="_blank">${t} P${p} ${ic('go',15)}</a>`;
// 课本题目按原页保留。仅当题目在同页对应节标题之后，才附节号。
const questionSection={"e1-7":"1.1.4","e1-10":"1.2","e1-11":"1.2","x1-1":"1.3.1","x1-2":"1.3.1","x1-3":"1.3.1","x1-4":"1.3.1","x1-5":"1.3.1","e2-2":"2.1.3","e2-5":"2.1.4","e2-6":"2.1.4","e2-10":"2.1.6","e2-13":"2.1.7","e2-14":"2.1.7","e2-19":"2.2","e2-20":"2.2","x2-1":"2.3.1","x2-2":"2.3.1","x2-3":"2.3.1","x2-4":"2.3.1","x2-5":"2.3.1","e3-1":"3.1.1","e3-3":"3.1.6","e3-4":"3.1.8","e3-7":"3.1.9","e3-8":"3.2","e3-9":"3.2","e3-10":"3.2","x3-1":"3.3.1","x3-2":"3.3.1","x3-3":"3.3.1","x3-4":"3.3.1","x3-5":"3.3.1","x3-6":"3.3.1","x3-7":"3.3.1","x3-8":"3.3.1","x3-9":"3.3.1","x3-10":"3.3.1","e4-1":"4.1.2","e4-2":"4.1.3","e4-16":"4.1.5","e4-18":"4.2","e4-19":"4.2","e4-20":"4.2","x4-1":"4.3.1","x4-2":"4.3.1","x4-3":"4.3.1","x4-4":"4.3.1","x4-5":"4.3.1","x4-6":"4.3.1","x4-7":"4.3.1","x4-8":"4.3.1","e5-1":"5.1.2","e5-4":"5.1.3","e5-10":"5.2","e5-11":"5.2","x5-1":"5.3.1","x5-2":"5.3.1","x5-3":"5.3.1","x5-4":"5.3.1","x5-5":"5.3.1","e6-16":"6.2","x6-1":"6.3.1","x6-2":"6.3.1","x6-3":"6.3.1","x6-4":"6.3.1","x6-5":"6.3.1","e7-3":"7.2","x7-1":"7.3.1","x7-2":"7.3.1","x7-3":"7.3.1","x7-4":"7.3.1","e8-2":"8.1.3","e8-3":"8.2","x8-1":"8.3.1","x8-2":"8.3.1","x8-3":"8.3.1","x8-4":"8.3.1","x8-5":"8.3.1","x8-6":"8.3.1","x8-7":"8.3.1","x8-8":"8.3.1","x8-9":"8.3.1","x8-10":"8.3.1","x8-11":"8.3.1","r1-1":"参考试题一","r1-2":"参考试题一","r2-1":"参考试题二","r2-2":"参考试题二","r2-3":"参考试题二","r3-1":"参考试题三","r3-2":"参考试题三","r4-1":"参考试题四","r5-1":"参考试题五","r5-2":"参考试题五","r6-1":"参考试题六","r6-2":"参考试题六","r7-1":"参考试题七","r7-2":"参考试题七","r7-3":"参考试题七","r8-1":"参考试题八","r9-1":"参考试题九","r9-2":"参考试题九"};
// 旧版专题按内容归位。多个专题归入同一节时，保留学习记录并去重。
const moved=[[],[1,2,3,4,5],[2,4,7,6,7,7],[1,4,6,8,8,10],[2,4,4,4,4,6,5],[2,3,3,4],[2,3,4,4,2,4,4,3],[1,2,2,4],[2,3,3,3]];
const migrateTopic=id=>typeof id==='string'?id.replace(/^t([1-8])-(\d+)$/,(_,n,i)=>'t'+n+'-'+(moved[n][i-1]||i)):id;
function sectionSource(code){
 const t=window.bookSection(code);
 return t?`<a class="more section-source" href="assets/book.pdf#page=${t.page+8}" data-section="${esc(t.number)}" title="${esc(t.name)}">${ic('book',15)}原书 ${esc(t.number)} · P${t.page} ${ic('go',14)}</a>`:''
}
const nav=[['home','知识总览'],['book','课本速查'],['study','章节学习'],['bank','题目索引'],['lab','信号实验室'],['help','使用说明']];
let cleanup=()=>{},toastTime,key,params,sessionQs=[],storageOk=true;
const STORE='circuit858-study-1',PROJECTS='858logic.builder.v2';
const FILE_LIMIT=4*1024*1024,BOARD_LIMIT=2*1024*1024,STUDY_LIMIT=128*1024;
const fail=()=>{throw new Error('invalid record')};
// 先限制结构再解析，避免较小的文件通过大量空对象或超深数组占满内存。
function parseRecord(text,max){
 if(typeof text!=='string'||!text.length||text.length>max)fail();
 let depth=0,objects=0,entries=0,quoted=false;
 const siblings=[];
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='\\')i++;
   else if(c==='"')quoted=false;
  }else if(c==='"')quoted=true;
  else if(c==='['||c==='{'){if(++depth>12||++objects>32000)fail();siblings[depth]=1}
  else if(c===']'||c==='}'){if(--depth<0)fail()}
  else if(c===','&&(++entries>400000||++siblings[depth]>Math.max(600,topics.length+bank.length)))fail();
 }
 return JSON.parse(text.charCodeAt(0)===0xfeff?text.slice(1):text);
}
window.parseCircuitData=raw=>parseRecord(raw,BOARD_LIMIT);
const init=()=>({syllabus:2,star:[],done:[],review:[],recent:[],last:'',answers:{}});
let state=init(),loadWarning='',damagedStudy=false,temporaryBoards=false;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function studyData(d){
 if(!plain(d)||!plain(d.answers))fail();
 const data=init();
 const mapId=d.syllabus===2?id=>id:migrateTopic;
 for(const field of ['star','done','recent','review']){
  const list=d[field];
  if(!Array.isArray(list)||list.length>topics.length+bank.length||!list.every(id=>typeof id==='string'&&lookup(mapId(id))))fail();
  data[field]=[...new Set(list.map(mapId))];
 }
 // 旧版多个知识点可能并入同一小节。有待复习标记时先保留待复习。
 data.done=data.done.filter(id=>!data.review.includes(id));
 data.recent=data.recent.slice(0,80);
 if(d.last!=null&&d.last!==''){if(typeof d.last!=='string'||!lookup(mapId(d.last)))fail();data.last=mapId(d.last)}
 for(const id in d.answers){
  const answer=d.answers[id];
  if(!Object.hasOwn(d.answers,id)||!byid.get(id)?.choice||typeof answer!=='string'||!/^[A-D]$/.test(answer))fail();
  data.answers[id]=answer;
 }
 return data;
}
function boardText(obj){
 if(!plain(obj)||!window.validateProjects(obj))fail();
 const text=JSON.stringify(obj);
 if(text.length>BOARD_LIMIT)fail();
 return text;
}
try{
 const raw=localStorage.getItem(STORE);
 if(raw!==null){
  try{state=studyData(parseRecord(raw,STUDY_LIMIT))}
  catch{damagedStudy=true;storageOk=false;loadWarning='本机记录损坏。可导入备份或导出新记录。'}
 }
}catch{storageOk=false;loadWarning='本机存储不可用，离开前请导出记录。'}
function exportFile(){
 let circuits=null,note='';
 try{
  let obj=window.readCircuitStore?.();
  if(obj==null){
   let text;
   try{text=localStorage.getItem(PROJECTS)}catch{note='未能读取画布，仅导出复习记录。'}
   if(text!=null)obj=parseRecord(text,BOARD_LIMIT);
  }
  if(obj!=null){boardText(obj);circuits=obj}
 }catch{note='画布数据异常，已跳过画布，仅导出复习记录。'}
 try{
  const backup=JSON.stringify({...state,circuits});
  if(location.origin==='https://appassets.androidplatform.net' && window.CircuitAndroid?.saveStudy){
   window.CircuitAndroid.saveStudy(backup);if(note)toast(note);return;
  }
  const file=new Blob([backup],{type:'application/json'});
  const a=document.createElement('a'),url=URL.createObjectURL(file);
  a.href=url;a.download='数字电路复习记录.json';
  try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}
  if(note)toast(note);
 }catch{toast('导出失败。请检查下载权限和剩余空间。')}
}
function applyImport(next,circuits,encoded){
 // 两份记录分键保存。若第二次写入超出配额，尽量恢复第一份，避免刷新后看到混合的记录。
 let persistent=false,rollbackFailed=false;
 try{
  const store=window.localStorage,old=circuits?store.getItem(STORE):null;
  store.setItem(STORE,JSON.stringify(next));
  if(circuits){
   try{store.setItem(PROJECTS,encoded)}
   catch(e){
    try{if(old===null)store.removeItem(STORE);else store.setItem(STORE,old)}catch{rollbackFailed=true}
    throw e;
   }
  }
  persistent=true;
 }catch{}
 resetTabs();
 state=next;storageOk=persistent;if(persistent)damagedStudy=false;
 if(circuits){temporaryBoards=!persistent;window.replaceCircuitStore?.(circuits)}
 render();
 toast(persistent?'已导入复习记录'+(circuits?'和电路画布':''):rollbackFailed?'本机仅写入了部分数据，请立即导出备份。':'已导入本页，本机保存失败。离开前请导出。');
}
async function importFile(e){
 const input=e.currentTarget,file=input.files?.[0];
 input.value='';
 if(!file||input.disabled)return;
 if(file.size>FILE_LIMIT){toast('记录文件超过 4 MB。');return}
 input.disabled=true;
 let d,next,encoded;
 try{
  const text=await file.text();
  if(!input.isConnected)return;
  d=parseRecord(text,FILE_LIMIT);next=studyData(d);
  if(d.circuits!=null)encoded=boardText(d.circuits);
 }catch{if(input.isConnected)toast('文件格式不符或内容超限，原记录未更改。');return}
 finally{input.disabled=false}
 if(!confirm('导入后将替换当前复习记录'+(d.circuits?'和电路画布':'')+'。继续导入？'))return;
 applyImport(next,d.circuits,encoded);
}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function save(){
 if(damagedStudy)return;
 try{localStorage.setItem(STORE,JSON.stringify(state));storageOk=true}
 catch{if(storageOk)toast('本机保存失败，离开前请导出记录。');storageOk=false}
}
function toggle(arr,id,on=!arr.includes(id)){if(!on&&arr.includes(id))arr.splice(arr.indexOf(id),1);if(on&&!arr.includes(id))arr.unshift(id)}
function remember(t){state.recent=[t.id,...state.recent.filter(z=>z!==t.id)].slice(0,80);if(t.route)state.last=t.id;save()}
const star=(id)=>button('star:'+id,ic('bookmark',20,state.star.includes(id)),'icon star '+(state.star.includes(id)?'saved':''),state.star.includes(id)?'取消收藏':'收藏');
const title=(t,d='',tools='')=>`<div class="heading row spread"><div><h1${t==='数字电路复习'?' class="home-title"':/^(第.章　|题目索引$|信号实验室$|使用说明$)/.test(t)?' class="section-title"':''}>${t}</h1>${d?'<p class="subtitle">'+d+'</p>':''}</div>${tools?'<div class="row actions">'+tools+'</div>':''}</div>`;
const sect=(t,u='')=>`<div class="sectiontitle row spread"><h2>${t}</h2>${u}</div>`;
const empty=t=>`<div class="empty">${ic('book',26)}<p>${t}</p></div>`;
const crumb=(url,t,text)=>`<div class="crumb row">${link(url,t,'')}${ic('next',14)}${text}</div>`;
const QUERY_LIMIT=128;
const searchField=(placeholder,value='')=>`<label class="field row">${ic('search',18)}<input type="search" maxlength="${QUERY_LIMIT}" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}"></label>`;
// 每次只保留一页 DOM。关闭搜索或切换章节后，节点及其翻页监听器可一同释放。
function paginate(host,list,size,row,cls='',start=0,changed=null){
 const last=Math.max(0,Math.ceil(list.length/size)-1);
 let page=Math.max(0,Math.min(last,start));
 function draw(){
  const html=list.slice(page*size,(page+1)*size).map(row).join('');
  host.innerHTML=(cls?`<div class="${cls}">${html}</div>`:html)+(last?`<div class="row spread qcount">
    <button type="button" class="btn" data-step="-1" ${page===0?'disabled':''}>${ic('prev',15)}上一页</button>
    <span aria-live="polite">第 ${page+1} / ${last+1} 页</span>
    <button type="button" class="btn" data-step="1" ${page===last?'disabled':''}>下一页${ic('next',15)}</button></div>`:'');
  for(const btn of $$('[data-step]',host)){
   btn.onclick=()=>{
    page=Math.max(0,Math.min(last,page+Number(btn.dataset.step)));
    changed?.(page);draw();
    const parent=host.closest('#results');
    if(parent)parent.scrollTop+=host.getBoundingClientRect().top-parent.getBoundingClientRect().top-44;
    else if(host.getBoundingClientRect().top<$('#header').getBoundingClientRect().bottom+12)host.scrollIntoView({block:'start'});
   };
  }
 }
 draw();
}
const tabs=(items,active)=>`<div class="tabs row">${items.map(([url,name,k])=>link(url,name,(k||url)===active?'on':'')).join('')}</div>`;
const picker=(n,refs=false,all=true)=>`<select id="pick" aria-label="${refs?'试卷':'章节'}">${all?'<option value="0">全部'+(refs?'试卷':'章节')+'</option>':''}${(refs?Array.from({length:9},(_,i)=>'参考试题 '+(i+1)):chapters.map(c=>chapter(c.ch)+'　'+c.title)).map((x,i)=>`<option value="${i+1}" ${n===i+1?'selected':''}>${x}</option>`).join('')}</select>`;
function head(){
 let active=group(key);
 $('#header').innerHTML=`<div class="bar wrap row"><a class="brand row" href="#home"><img src="assets/chip.svg" width="41" height="41" alt="">数电宝典</a>
 <nav aria-label="主导航">${nav.map(([url,name])=>url==='book'
  ? `<a href="assets/book.pdf" data-toc aria-haspopup="dialog">${name}</a>`
  : `<a href="#${url}"${active===url?' class="on" aria-current="page"':''}>${name}</a>`).join('')}</nav>
 <div class="tools row">${button('search',ic('search',18)+'<span>搜索知识点、题目</span><kbd>/</kbd>','quick','搜索知识点、题目、元件与画布（/）')}<a href="#record" aria-label="收藏与复习记录" title="收藏与复习记录" class="icon ${key==='record'?'saved':''}">${ic('bookmark',21,state.star.length>0)}</a></div></div>`;
 window.mountStudyWindow?.($('#header'))
}
function cards(){
 return `<div class="cards">${chapters.map(c=>{
  let n=c.ch,done=c.topics.filter(t=>state.done.includes(t.id)).length,first=c.topics.find(t=>!state.done.includes(t.id))||c.topics[0];
  return `<a style="--tone:${theme[n]}" class="chapter panel" href="#${first.route}">
   <span class="chapterid">${chapter(n)}${done?'　'+done+'/'+c.topics.length+' 已掌握':''}</span>
   <h3>${c.title}</h3><div class="counts">${c.topics.length} 个知识点 <i></i> ${qcount(n)} 道练习</div>${art(n)}
   ${done?`<div class="barline" style="width:${100*done/c.topics.length}%"></div>`:''}</a>`
 }).join('')}</div>`
}
function mindmap(){
 const labels=[[],['进制转换','补码运算','BCD 与格雷码'],['逻辑运算','最小项','卡诺图化简'],['CMOS 电路','噪声容限','传输延迟'],['编码与译码','全加器','竞争与冒险'],['锁存器','触发器特性','类型转换'],['状态分析','同步计数器','移位寄存器'],['容量与寻址','ROM 查表','RAM 扩展'],['DAC 步长','ADC 量化','转换时间']];
 const which=[[],[1,4,5],[2,6,7],[4,8,10],[4,4,5],[2,3,4],[2,4,4],[1,2,4],[2,3,3]];
 return `<div class="map-tools"><button type="button" data-map-shift="-1" aria-label="导图向左滚动">${ic("prev",17)}</button>左右拖动查看完整导图<button type="button" data-map-shift="1" aria-label="导图向右滚动">${ic("next",17)}</button></div><div class="panel mapbox overflow" tabindex="0" aria-label="数字电路知识导图，可左右滚动"><div class="mindmap"><svg viewBox="0 0 1100 480" preserveAspectRatio="none">${chapters.map(({ch:n})=>{
 const r=n>4,y=(n-1)%4*116+66,x=r?1:-1;return `<path d="M550 240C${550+140*x} 240 ${550+70*x} ${y} ${550+183*x} ${y}" stroke="${theme[n]}"/>`}).join('')}</svg><div class="center"><img src="assets/chip.svg" width="84" alt=""><h2>数字电路</h2></div>${chapters.map(({ch:n,title})=>`<div class="branch row ${n<5?'left':''}" style="--tone:${theme[n]};top:${((n-1)%4*116+66)/4.8}%"><a class="root" href="#study/${n}"><small>${chapter(n)}</small>${title}</a>
 <div class="leaves">${labels[n].map((t,i)=>link('study/'+n+'/'+which[n][i],t,'')).join('')}</div></div>`).join('')}</div></div>`
}
function qrow(q){
 const checked=state.done.includes(q.id),wrong=state.review.includes(q.id);
 return `<a class="qrow row" href="#q/${q.id}"><span class="tag" style="--tone:${theme[q.kind==='r'?1:q.ch]}">${qname(q)}</span><span class="qtitle">${esc(q.title)}</span><span class="qextras row">${wrong?'<small class="warn">待复习</small>':checked?ic('check',17):''}${state.star.includes(q.id)?ic('bookmark',16,true):''}<span class="qgroup">${esc(q.group)}</span>${ic('next',17)}</span></a>`
}
function trow(t){return `<a class="qrow row" href="#${t.route}"><span class="tag" style="--tone:${theme[t.ch]}">${chapter(t.ch)} · ${t.ch}.${t.i}</span><span class="qtitle">${esc(t.title)}</span><span class="qextras row">${state.done.includes(t.id)?ic('check',18):''}${ic('next',17)}</span></a>`}
function home(){
 const target=lookup(state.last),resume=link(target?.route||'study/1/1',(target?'继续复习':'开始复习')+ic('arrow',17),'btn primary');
 main.innerHTML=title('数字电路复习','',link('formula','公式速查','btn','calc')+resume)
 +'<div id="demo"></div>'+sect('章节学习',`<div id="views" class="switch row"></div>`)+'<div id="chapters"></div>'
 +sect('精选练习',more('bank','全部题目'))+`<div class="panel qlist">${['e4-14','e2-15','e5-6','e6-4','e7-5','e8-1'].map(id=>qrow(byid.get(id))).join('')}</div>`;
 let map=false;
 function paint(){
 $('#views').innerHTML=button('cards',ic('grid',15)+'章节卡片',map?'':'on','章节卡片')+button('map',ic('map',16)+'知识导图',map?'on':'','知识导图');
 $('#chapters').innerHTML=map?mindmap():cards();
 if(map){
   const diagram=$('.mapbox');
   for(const ctrl of $$('[data-map-shift]'))ctrl.onclick=()=>{diagram.scrollLeft+=Number(ctrl.dataset.mapShift)*diagram.clientWidth*.83}
 }
 }
 $('#views').onclick=e=>{let b=e.target.closest('button');if(!b)return;map=b.dataset.do==='map';paint()};
 $('#views').addEventListener('study:progress',()=>{if(!map)$('#chapters').innerHTML=cards()});
 paint();cleanup=mountLab($('#demo'),'adder',true)
}
function self(t){
 return `<section class="self"><h3>随堂自测</h3><div class="bodytext">${rich(t.test)}</div><details><summary>${ic('light',17)} 查看思路与答案 ${ic('down',16)}</summary><div class="bodytext">${rich(t.answer)}</div></details></section>`
}
const assessment=id=>`<div class="assess row" id="assess">${button('review:'+id,ic('reset',16)+(state.review.includes(id)?'已加入复习':'待复习'),state.review.includes(id)?'btn flagged':'btn','标记为待复习')}${button('done:'+id,ic('check',17)+(state.done.includes(id)?'已掌握':'标记掌握'),state.done.includes(id)?'btn checked':'btn primary','标记掌握')}</div>`;
const subText=t=>[...(t.blocks||[]).flatMap(b=>[b.title,b.text]),...(t.moreFormulas||[]).flatMap(f=>[f.title,f.formula,f.formulaNote])].join(' ');
const relatedFormulas=t=>(t.moreFormulas||[]).map(f=>'<h3>'+esc(f.title)+'</h3>'+eq(f)).join('');
let sectionRoute='#study';
window.studyOrigin=()=>sectionRoute;
function readingBlocks(t){
 const blocks=t.blocks||[], heads=blocks.map((b,i)=>b.title?`<button type="button" data-jump="${i}">${rich(b.title)}</button>`:'').filter(Boolean);
 const visual=id=>StudyVisuals.render(id,font);
 const jump=heads.length>2?`<div class="chapter-jumps" role="navigation" aria-label="本节内容">${heads.join('')}</div>`:'';
 return jump+(t.legacy||[t.ch+'.'+t.i]).map(visual).join('')+blocks.map((b,i)=>
  `<section class="learn-block" data-block="${i}" tabindex="-1">${b.title?`<h3>${rich(b.title)}</h3>`:''}${[b.text||[]].flat().map(p=>`<p class="bodytext">${rich(p)}</p>`).join('')}${b.figure?visual(b.figure):''}</section>`).join('')
}
function study(n=1,i=1){
 const c=chapters[n-1]||chapters[0],t=c.topics[i-1]||c.topics[0],idx=topics.indexOf(t);
 n=c.ch;sectionRoute='#'+t.route;remember(t);
 const references=(t.references||[]).map(id=>byid.get(id)).filter(Boolean);
 const exercises=(t.exercises||[]).map(e=>byid.get('x'+n+'-'+e)).filter(Boolean);
 const linked=t.examples.map(e=>byid.get('e'+n+'-'+e)).filter(Boolean),prev=topics[idx-1],next=topics[idx+1];
 main.innerHTML=title(chapter(n)+'　'+c.title,'',link('formula/'+n,'公式速查','btn','calc')+link('bank/e/'+n,'本章题目'+ic('arrow',17),'btn primary'))+
 `<div class="studygrid"><aside class="panel syllabus">${picker(n,false,false)}<div class="sidelist">${c.topics.map(z=>link(z.route,`<span>${n}.${z.i}</span> ${esc(z.title)}${state.done.includes(z.id)?ic('check',16):''}`,z===t?'on':'')).join('')}</div>
 <div class="row sidefoot">${paper(pages[n],'本章起始页')}${link('study/'+(n===8?1:n+1),n===8?'回第一章':'下一章'+ic('next',15))}</div></aside>
 <article class="panel article">
 <div class="row spread"><h2><span>${n}.${t.i}</span> ${esc(t.title)}</h2>${star(t.id)}</div>
 ${sectionSource(n+'.1.'+t.i)}
 <div class="bodytext">${rich(t.lead)}</div>${eq(t)}
 ${readingBlocks(t)}
 <h3>解题步骤</h3><ol>${t.steps.map(v=>'<li class="bodytext">'+rich(v)+'</li>').join('')}</ol>
 <div class="trap">${ic('light',20)}<div><b>易错点</b>　${rich(t.trap)}</div></div>
 ${t.lab&&labs[t.lab]?`<a class="alertlab row" href="#lab/${t.lab}">${ic('wave',21)} 信号演示　·　${labs[t.lab].name}${ic('arrow',18)}</a>`:''}
 ${self(t)}
 <div class="sectiontitle row spread"><h3>相关练习</h3>${more('bank/x/'+n,'本章习题')}</div>
 <div class="qlist smalllist">${linked.map(qrow).join('')||link('bank/e/'+n,'查看本章例题')}</div>
 ${exercises.length?`<details class="practice"><summary>${ic('edit',17)} 针对练习 · ${exercises.length} 道章末习题 ${ic('down',16)}</summary><div class="qlist smalllist">${exercises.map(qrow).join('')}</div></details>`:''}
 ${references.length?`<details class="practice"><summary>${ic('book',17)} 参考试题 · ${references.length} 道 ${ic('down',16)}</summary><div class="qlist smalllist">${references.map(qrow).join('')}</div></details>`:''}
 <div class="row spread below">${assessment(t.id)}<div class="row">${prev?link(prev.route,ic('prev',16)+' 上一节','btn'):''}${next?link(next.route,'下一节 '+ic('next',16),'btn') : link('record','复习记录','btn')}</div></div>
 </article></div>`;
 StudyVisuals.mount(main,n+'.'+t.i,font);
 for(const jump of $$('[data-jump]',main))jump.onclick=()=>{
   const section=$('[data-block="'+jump.dataset.jump+'"]',main);
   section?.focus({preventScroll:true});section?.scrollIntoView({block:'start',behavior:'instant'})
 };
 $('#pick').onchange=e=>location.hash='study/'+e.target.value;
}
function formulas(n=0){
 main.innerHTML=title('公式速查','',link(sectionRoute.slice(1),'章节学习','btn','book'))+`<div class="filters row">${picker(n)}${searchField('搜索知识点或符号，如 t_pLH')}</div><div id="formulas"></div>`;
 function show(){
 const test=matcher($('.field input').value),ts=topics.filter(t=>(!n||t.ch===n)&&test(norm([t.ch+'.'+t.i,t.title,t.formula,t.lead,t.formulaNote,t.trap,subText(t)].join(' '))));
 if(!ts.length){$('#formulas').innerHTML=empty('没找到相关公式，请换个关键词。');return}
 paginate($('#formulas'),ts,12,t=>`<section class="panel"><div class="row spread">${link(t.route,'<b>'+t.ch+'.'+t.i+'　'+esc(t.title)+'</b>'+ic('next',16),'')}${star(t.id)}</div>${eq(t)}${relatedFormulas(t)}<p class="bodytext">${rich(t.trap)}</p></section>`,'formulas')
 }
 $('#pick').onchange=e=>{n=+e.target.value;show()};$('.field input').oninput=show;show()
}


const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s—\-\._·、，()×*{}\\]/g,'').replace(/(\d)x(?=\d)/g,'$1').replace(/74(?:hct|hc|ls|als|x)(?=\d|$)/g,'74');
function matcher(query){
 const terms=[...new Set(query.slice(0,QUERY_LIMIT).trim().split(/\s+/).map(norm).filter(Boolean))];
 return text=>terms.every(term=>text.includes(term));
}
const hay=q=>qname(q)+' '+q.id+' '+(q.kind==='e'?`例${q.ch}-${q.num} 第${q.ch}章例${q.num} ${q.ch}.${q.num} `:'')+q.title+' '+q.group+' P'+q.page+' '+q.search;
// 只做一次题库归一化，避免每次按键都重复处理大段解析或在排序时反复匹配。
const questionIndex=new Map(bank.map(q=>[q,norm(hay(q))]));
function searchBank(test,v){
 const rank=[[],[],[],[]],needle=norm(v);
 for(const q of bank){
  if(!test(questionIndex.get(q)))continue;
  const exact=test(norm(q.id))||test(norm(qname(q)))||
    q.kind==='e'&&['例'+q.ch+'-'+q.num,q.ch+'.'+q.num].some(x=>norm(x)===needle);
  rank[exact?0:test(norm(q.title))?1:test(norm(q.group))?2:3].push(q);
 }
 return rank.flat();
}
let returnBank='',filterText='',bankPage=0,bankScroll=0;
function library(kind='e',n=0){
 if(!Object.hasOwn(kindnames,kind))kind='e';if(n<0||n>(kind==='r'?9:8))n=0;
 const ref=kind==='r',route='bank/'+kind+'/'+n;
 if(returnBank!==route){
   if(returnBank.split('/')[1]!==kind)filterText='';
   bankPage=0;bankScroll=0
 }returnBank=route;
 let items=bank.filter(q=>kind==='c'?q.choice:q.kind===kind);
 const bar=tabs(Object.entries(kindnames).filter(([k])=>k!=='c'||bank.some(q=>q.choice)).map(([k,t])=>['bank/'+k,t+' <span>'+bank.filter(q=>k==='c'?q.choice:q.kind===k).length+'</span>',k]),kind);
 main.innerHTML=title('题目索引',window.SOURCE_INDEX_ONLY?'按原书题号查找，配合纸质书练习。':'',link('record/review','待复习 · '+state.review.length,'btn','reset'))+bar+
 `<div class="row filters">${picker(n,ref)}${searchField(window.SOURCE_INDEX_ONLY?'搜索题号、标题或知识点':'搜索题号、题干或解析',filterText)}${button('random',ic('shuffle',17)+'随机一题','btn','从当前筛选结果随机抽题')}</div><div id="qset"></div>`;
 const show=()=>{
  const test=matcher(filterText);
  const list=items.filter(q=>(!n||q.ch===n)&&test(questionIndex.get(q)));sessionQs=list;
  $('#qset').innerHTML=list.length?`<div class="row spread qcount"><span>共 ${list.length} 道${kindnames[kind]}${!n&&kind==='r'?'大题':''}</span><span>已掌握 ${list.filter(q=>state.done.includes(q.id)).length} / ${list.length}</span></div><div id="bankRows"></div>`:empty('未找到相符题目，请换个关键词或章节。');
  if(list.length)paginate($('#bankRows'),list,30,qrow,'panel qlist',bankPage,n=>{bankPage=n})
 };
 $('[data-do="random"]').onclick=()=>{if(sessionQs.length)location.hash='q/'+sessionQs[Math.floor(Math.random()*sessionQs.length)].id;else toast('当前筛选结果为空')};
 $('#pick').onchange=e=>location.hash='bank/'+kind+'/'+e.target.value;
 $('.field input').oninput=e=>{filterText=e.target.value.slice(0,QUERY_LIMIT);bankPage=0;show()};show()
}
function adapted(html){
 return html.replace(/<img [^>]*src="assets\/problems\/([^"]+)"[^>]*>/g,(tag,name)=>{
  const narrow=MOBILE[name];
  if(!narrow)return tag;
  return `<picture><source media="(max-width: 660px)" width="${narrow[1]}" height="${narrow[2]}" srcset="${narrow[0]}">${tag}</picture>`
 })
}
function showQ(id){
 const q=byid.get(id);if(!q)return library();
 remember(q);
 const prevSet=bankContext&&sessionQs.some(z=>z===q)&&returnBank,route=prevSet||'bank/'+q.kind+'/'+q.ch,all=prevSet?sessionQs:bank.filter(z=>z.kind===q.kind&&z.ch===q.ch);
 const i=all.indexOf(q),prev=all[i-1],next=all[i+1];
 let relate=q.kind==='r'?topics.filter(t=>t.references?.includes(id)):topics.filter(t=>q.ch===t.ch&&(q.kind==='e'?t.examples.includes(+q.num):t.exercises?.includes(Number(id.split('-')[1]))));
 let lab=Object.keys(labs).find(k=>id==='e'+labs[k].ch+'-'+labs[k].q)||relate.find(t=>t.lab)?.lab;
 const label=kindnames[q.kind];
 main.innerHTML=crumb(route,prevSet?'返回题目列表':label,qname(q))+`<div class="qgrid"><article class="panel question">
 <div class="row spread"><div class="row meta"><span class="tag" style="--tone:${theme[q.kind==='r'?1:q.ch]}">${qname(q)}</span>${q.page?paper(q.page,'原书',questionSection[q.id]):''}</div>${star(q.id)}</div>
 <h1>${esc(q.title)}</h1>
 <div class="sheet">${adapted(q.q)}</div>
 <div class="answerbar row spread"><div id="choice" class="row"></div>${button('answer','','btn primary','展开或收起解析')}</div>
 <div class="solution" hidden><div class="row spread"><h3>答案与解析</h3></div><div class="sheet"></div></div>
 <div class="row spread below">${assessment(id)}<div class="row">${prev?link('q/'+prev.id,ic('prev',15)+'上一题','btn'):''}${next?link('q/'+next.id,'下一题'+ic('next',15),'btn'):link(route,'返回列表','btn')}</div></div>
 </article><aside>
 <div class="panel info"><div class="row spread"><h3>${label}</h3><small>${i+1} / ${all.length}</small></div>
 <p>${q.kind==='r'?'参考试题 '+q.ch:chapters[q.ch-1].title}　·　${esc(q.group)}</p>
 ${relate.length?'<h4>关联知识点</h4>'+relate.map(t=>link(t.route,t.ch+'.'+t.i+'　'+esc(t.title)+ic('next',15))).join(''):''}
 ${lab?link('lab/'+lab,labs[lab].name+ic('arrow',16),'alertlab row','wave'):''}
 ${Object.hasOwn(buildPractice,id)?link('build/'+id,'动手搭这道题'+ic('arrow',16),'alertlab row','circuit'):''}
 ${buildPractice[id]?.template?link('lab/run/'+buildPractice[id].template,'运行相关示例'+ic('go',15),'more','wave'):''}
 ${id==='e4-14'?link('lab/chip/74X283~0','试用 74X283'+ic('go',15),'more','circuit'):''}
 </div>
 <div class="panel info"><h3>同组题目</h3>${bank.filter(z=>z.kind===q.kind&&z.ch===q.ch&&z.group===q.group&&z!==q).slice(0,4).map(z=>link('q/'+z.id,'<b>'+z.num+'</b> '+esc(z.title),'other')).join('')||'<p>这是本组唯一题目。</p>'}${more('bank/'+q.kind+'/'+q.ch,q.kind==='r'?'查看整卷':'查看本章题目')}</div>
 </aside></div>`;
 if(window.SOURCE_INDEX_ONLY){
   $('.question .sheet').replaceChildren();
   const info=document.createElement('p');
   info.textContent='请对照纸质书作答，完成后可在下方记录掌握情况。';
   $('.question .sheet').append(info);
   const hint=window.buildPractice?.[id]?.hint;
   if(hint){const p=document.createElement('p');p.textContent=hint;$('.question .sheet').append(p)}
   $('.question .answerbar').remove();
   return;
 }
 let sel=state.answers[id]||'',open=false;
 function reveal(){
  const sheet=$('.solution .sheet');
  if(open&&!sheet.hasChildNodes())sheet.innerHTML=adapted(q.a);
  $('.solution').hidden=!open;
  $('[data-do="answer"]').innerHTML=(open?'收起解析':'查看解析')+ic(open?'minus':'plus',16);
 }
 function drawChoices(){
  if(!q.choice)return;
  $('#choice').innerHTML=['A','B','C','D'].map(v=>`<button data-pick="${v}" class="${sel&&v===q.choice?'right':sel===v?'incorrect':''}">${v}</button>`).join('')+(sel?`<span class="${sel===q.choice?'ok':'warn'}">${sel===q.choice?'回答正确':'正确答案为 '+q.choice}</span>`:'');
 }
 $('#choice').onclick=e=>{
   let x=e.target.dataset.pick;if(!x)return;
   sel=x;state.answers[id]=x;toggle(state.review,id,x!==q.choice);toggle(state.done,id,x===q.choice);save();$('#assess').outerHTML=assessment(id);drawChoices();open=true;reveal()
 };
 $('[data-do="answer"]').onclick=()=>{open=!open;reveal()};
 drawChoices();reveal()
}
// 顶部只有一个实验室入口。旧的实验、单元件和题目链接仍可直接打开。
function labHub(){
 const wave=`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="6" width="34" height="25" rx="5"/><path d="M8 19h5l4-8 6 15 4-7h5M15 36h10M20 31v5"/></svg>`;
 const build=`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="4" width="12" height="12" rx="3"/><rect x="24" y="24" width="12" height="12" rx="3"/><path d="M16 10h10a4 4 0 0 1 4 4v10M10 16v10a4 4 0 0 0 4 4h10M26 10h8m-4-4v8"/><circle cx="10" cy="30" r="3.5"/></svg>`;
 const signals=`<svg class="lh-art" viewBox="0 0 290 92" aria-hidden="true">
  <g fill="currentColor"><text x="4" y="27">CLK</text><text x="20" y="73">Q</text></g>
  <g stroke="currentColor" stroke-width="1" opacity=".3" stroke-dasharray="3 5"><path d="M62 4v83M122 4v83M182 4v83M242 4v83"/></g>
  <path class="wave-left" d="M42 11V35"/><path class="wave-zero" d="M42 35H286"/><path class="wave-left" d="M42 57V81"/><path class="wave-zero" d="M42 81H286"/>
  <g stroke="currentColor" fill="none" stroke-width="2.5" stroke-linejoin="round">
   <path d="M42 35h20V11h30v24h30V11h30v24h30V11h30v24h30V11h30v24h14"/>
   <path d="M42 81h20V57h60v24h60V57h60v24h44" stroke="#089b91"/>
  </g><g fill="#089b91"><circle cx="62" cy="57" r="3.5"/><circle cx="182" cy="57" r="3.5"/></g>
 </svg>`;
 const gates=`<svg class="lh-art" viewBox="0 0 290 92" aria-hidden="true">
  <g fill="currentColor"><text x="12" y="19">A</text><text x="12" y="42">B</text><text x="265" y="30">S</text><text x="265" y="75">C</text></g>
  <g stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="M40 14h84M40 37h84M73 14v48h52M97 37v43h28M180 25h69M180 71h69"/>
   <path d="M119 6q17 19 0 38M127 6q17 19 0 38Q163 44 180 25Q163 6 127 6ZM125 53h37a18 18 0 0 1 0 36h-37Z" fill="#fff"/>
   <g fill="white"><circle cx="36" cy="14" r="4"/><circle cx="36" cy="37" r="4"/><circle cx="253" cy="25" r="4"/><circle cx="253" cy="71" r="4"/></g>
  </g>
  <g fill="currentColor"><circle cx="73" cy="14" r="3.7"/><circle cx="97" cy="37" r="3.7"/></g>
 </svg>`;
 const entry=(route,icon,heading,desc,art)=>`<a class="lh-choice panel" href="#${route}">
   <span class="lh-symbol">${icon}</span>
   <div class="lh-text"><h2>${heading}</h2><p>${desc}</p></div>
   ${art}<span class="lh-next">${ic('arrow',21)}</span>
 </a>`;
 main.innerHTML=title('信号实验室')+`<section class="lh-choices" aria-label="选择实验方式">
   ${entry('lab/classic',wave,'经典示例','单步或连续播放，观察进位、计数与移位。',signals)}
   ${entry('build',build,'自由搭建','自己接线、看波形。含 150 道课本题目，支持自动判题。',gates)}
 </section>`
}
const labTrail=()=>`<div class="lx-trail"><a href="#lab">${ic('prev',16)} 信号实验室</a></div>`;

function laboratory(k,preset){
 if(!k){labHub();return}
 const collection=()=>labTrail()+title('经典示例','',link('build','自由搭建'+ic('arrow',16),'btn primary','circuit'))+'<div id="demo"></div>';
 const [which,num]=String(preset||'').split('~');
 const unit=k==='chip',circuit=k==='run',scene=LabGuide.scene(unit||circuit?which:k);
 if(!scene||unit&&scene.category!=='chips'||circuit&&['base','chips'].includes(scene.category)||!unit&&!circuit&&!Object.hasOwn(labs,k)){
  main.innerHTML=collection();LabGuide.catalogue($('#demo'),k==='list'?preset:'all');return
 }
 const {category,group,list,name}=scene;
 const previous='#lab/list/'+category;
 const strip=`<div class="lx-trail"><a href="#lab">${ic('prev',16)} 信号实验室</a>${ic('next',13)}<a href="#lab/classic">经典示例</a>${ic('next',13)}<a href="${previous}">${group}</a></div>`;
 main.innerHTML=strip+title(unit?'元件应用':circuit?name:'基础演示','',
   circuit?button('preset-reset',ic('reset',16)+'还原实验','btn','还原实验')+button('preset-copy','带到自由搭建'+ic('arrow',16),'btn primary','带到自由搭建'):link('build','自由搭建'+ic('arrow',16),'btn primary','circuit'))+
  (unit?'':tabs(list.map(o=>[o.url,!circuit&&['adder','mux'].includes(o.id)
  ? '<span class="lh-name">'+(o.id==='mux'?'<span>四选一</span><span>数据选择器</span>':'<span>串行进位</span><span>加法器</span>')+'</span>'
  : o.name,o.id]),scene.id))+'<div id="demo"></div>';
 const demo=$('#demo');
 if(unit){
   demo.className='builder lx-guide panel';
   demo.innerHTML='<section class="cb-handbook"></section>';
   const panel=$('.cb-handbook',demo);
   window.openHandbook(panel,which,openChipCanvas,openChipCanvas,{inline:true,index:Number(num)});
   cleanup=()=>window.detachHandbook(panel);
 }else if(circuit){
   cleanup=mountBuilder(demo,which,{preview:true,copy:$('[data-do="preset-copy"]'),reset:$('[data-do="preset-reset"]'),adapted});
 }else{
   $('.tabs',main).classList.add('labtabs');cleanup=mountLab(demo,k,false,preset)
 }
}
function builder(preset){
 main.innerHTML=labTrail()+title('自由搭建','',link('lab/classic','经典示例'+ic('arrow',16),'btn','wave'))+'<div id="bench"></div>';
 cleanup=mountBuilder($('#bench'),preset||'',{adapted})||(()=>{})
}

// 使用说明与站内功能共用路由，离线打开时无需读取其他文本文件。
// 入门练习只用两个输入，不读取或改动用户的搭建画布。
function easyGate(host){
 const toggle=k=>`<button type="button" data-gate="${k}" role="switch"><span>${k}</span><i></i><b></b></button>`;
 host.innerHTML=`<div class="eg-top"><span>与门 · 点击开关试一试</span><button type="button" class="eg-reset">${ic('reset',15)}重置</button></div>
 <div class="eg-circuit">
  <div class="eg-inputs">${toggle('A')}${toggle('B')}</div>
  <svg class="eg-symbol" viewBox="0 0 240 104" preserveAspectRatio="none" aria-hidden="true">
   <g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
    <path data-wire="A" d="M0 24H44V36H88"/><path data-wire="B" d="M0 80H44V68H88"/>
    <path data-wire="Y" d="M157 52H240"/>
    <path d="M88 16H124A36 36 0 0 1 124 88H88Z" fill="white" stroke="#504a81"/>
   </g>
   <text x="119" y="62" font-size="29" text-anchor="middle" fill="#35305d">&amp;</text>
  </svg>
  <div class="eg-bulb" aria-hidden="true">
   <svg viewBox="0 0 56 56" width="46" height="46" fill="none" stroke-width="2.6" stroke-linecap="round">
    <path class="eg-rays" d="M28 2V7M10 9L14 13M2 25H8M46 9L42 13M48 25H54" stroke="#e5a019"/>
    <path class="eg-glass" d="M21 42V39C21 35 14 33 14 25A14 14 0 1 1 42 25C42 33 35 35 35 39V42Z"/>
    <path d="M23 47H33M25 52H31M28 41V31L23 25M28 31L33 25" stroke="currentColor"/>
   </svg>
   <strong></strong>
  </div>
 </div>
 <div class="eg-status" role="status"></div>`;
 const state={A:1,B:0};
 let moves=0;
 function update(){
  const on=!!(state.A&&state.B);
  for(const k of ['A','B']){
   const b=$('[data-gate="'+k+'"]',host);
   b.setAttribute('aria-checked',String(!!state[k]));
   b.setAttribute('aria-label','开关 '+k+'，当前为 '+state[k]);
   $('b',b).textContent=state[k];
   $('[data-wire="'+k+'"]',host).classList.toggle('high',!!state[k]);
  }
  $('[data-wire="Y"]',host).classList.toggle('high',on);
  $('.eg-bulb',host).classList.toggle('lit',on);
  $('.eg-bulb strong',host).textContent=on?'灯亮':'灯灭';
  const status=$('.eg-status',host);
  status.textContent=!moves?'A 开，B 关，灯灭。':on?'灯亮了！A 和 B 都是 1，与门输出 1。':
   state.A||state.B?'灯灭了。'+(state.A?'B':'A')+' 是 0，与门输出 0。':'两个开关都关了。打开 A 和 B，试试灯会不会亮。'
 }
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.gate){state[b.dataset.gate]^=1;moves++}
  else{state.A=1;state.B=moves=0}
  update()
 };
 update()
}

function usage(topic){
 const pages=[
  ['start','play','快速上手','拨哪个开关，灯才会亮？','1 表示开，0 表示关。两个开关都打开时灯才亮。只能拨一次，你选 A 还是 B？',[
    ['让灯亮起来','点一下开关就能切换 0 和 1。想重新试一次，点右上角的「重置」。'],
    ['试试关掉任意一个开关','灯亮时，关掉 A 或 B，看看灯会怎样变化。中间标着 & 的符号叫与门。','study/2/2','逻辑代数中的运算'],
    ['记下今天学会的内容','打开「基本逻辑运算」，在页面下方点「标记掌握」。还想再练一遍，可以点「待复习」。','record/review','查看待复习']
  ],'与门的两个输入都是 1 时，输出才是 1。'],
  ['study','book','章节与练习','按章节学习，按题号查找','',[
    ['从知识点进入练习','章节学习的 2.3 对应原书 2.1.3。每节下方可查看相关例题、针对练习和参考试题。','study','章节学习'],
    ['用题号或元件名称搜索','按 / 或 Ctrl+K，输入「例 4-14」「74X163」或「同步清零」。','bank','题目索引'],
    ['按书中页码练习','点「原书」查页码。部分题目可以直接搭建，试着用自己的接线验证答案。','q/e4-14','查看练习'],
    ['集中复习公式','可按章节筛选，也能直接搜 t_pLH 等符号。','formula','公式速查']
  ],'课本速查支持输入印刷页码或节号（如 4.1.4）。右侧数字是该节在原书的起始页。'],
  ['lab','wave','信号实验室','控制演示与播放速度','',[
    ['逐步观察进位','设定位数、两个加数和最低位进位，点「代入」，再用「单步」观察进位方向。','lab/adder','试算加法'],
    ['调整播放节奏','默认每秒 1.5 步，滑杆和数字框可调到 1～10。各演示共用本次速度，重启后恢复默认。','lab/counter','试用调速'],
    ['修改输入与应用','点引脚电平切换输入。在「常见应用」里比较不同接法。','lab/chip/74X148~0','试用 74X148'],
    ['带到自由搭建','「带到自由搭建」把当前电路存入「我的画布」中的实验副本，替换上一次副本。','lab/classic','经典示例']
  ],'实验副本保留接线、当前输入和初态，时钟从 0 CLK 开始。'],
  ['chips','circuit','元件手册','读懂引脚与有效电平','',[
    ['对照逻辑符号与封装','从「自由搭建」打开「元件手册」。逻辑符号图与封装俯视图共用输入状态，封装图还标有电源和地。','lab/chip/74X138~0','查看译码器'],
    ['辨认实际电平','1 表示高电平，0 表示低电平，问号表示未定。空心圆表示反相或低有效。例如 74X148 的请求端输入 0 表示有请求。','lab/chip/74X148~0','查看编码器'],
    ['设定触发沿','三角标记时钟输入，三角前的小圆圈表示下降沿。通用触发器可切换触发沿。','lab/chip/jkff~0','试用 JK'],
    ['选择带入方式','「加入画布」添加单个元件。「打开试验台」用当前参数重建整套试验电路。','build','自由搭建']
  ],'74X 表示逻辑功能系列。实际器件的引脚排列请按完整型号、后缀和封装核对。'],
  ['build','edit','自由搭建','添加元件、接线与改线','',[
    ['缩放与平移','在画布上用双指捏合缩放，两指一起移动即可平移。电脑上按住 Ctrl 滚动滚轮，以鼠标指向的位置缩放。按住鼠标中键拖动可平移。普通滚轮滚动页面，点「适应画布」可找回全图。','build/half','试用画布'],
    ['放置元件','点选元件或把它拖到画布。点芯片标题设置初态、触发沿等参数。','build/blank','打开画布 1'],
    ['连接两个引脚','依次点击输出脚和输入脚，或从一个引脚拖到另一个引脚。一个输出可分接多路，一个输入只能接一个来源。','build/half','查看半加器'],
    ['修改信号和接线','点开关或芯片上未接线的输入数字即可切换电平。已接线的引脚由信号源控制，接新线会替换旧线。'],
    ['检查并撤销','Delete 删除选中项，Esc 取消当前操作，Ctrl+Z 撤销，Ctrl+Y 重做。']
  ],'点画布名称切换电路。改动接线、初态或参数后，仿真从设定的初态重新开始。'],
  ['clock','clock','时钟与波形','逐步查看节点变化','',[
    ['驱动时钟','「半周期」翻转一次电平，「单脉冲」走 1 CLK。触发沿从 1 开始编号，↑ 和 ↓ 标出最近的边沿。默认每秒 1.5 步，时钟频率为 0.75 Hz。','build/divide','观察二分频'],
    ['添加探针','点「选取节点」，再点引脚、导线或元件，最后点「完成选点」。也可以在「节点波形」上方添加信号。','build/shift','试用移位寄存器'],
    ['调整显示范围','按格调节波形宽度，范围从默认格数的一半到两倍，点「默认」恢复。'],
    ['回看采样','每次时钟沿或手动修改电平会产生一次采样。点波形或拖动下方滑块查看过去的值，点「最新」回到末尾。回看不会改变电路状态。'],
    ['练习扭环计数','打开四级扭环计数器，复位后连续给 8 个单脉冲（8 CLK），观察第 8 个上升沿后四路输出是否回到全零。','build/johnson','运行扭环计数器']
  ],'每格是一次采样。有 CLK 时，横轴只在触发沿标号，初态为 0。改动数据输入不增加编号。无时钟时显示采样序号。'],
  ['judge','check','自动判题','用输入输出验证电路功能','',[
    ['选择题目','「课本选题」打开题目画布。已有接线时，用「选题判分」指定题目。','build','选择画布'],
    ['核对端口','在「判题端口」确认信号和位序。每个独立输入单独接一个开关或空闲输入脚，多个输出可共用信号源。'],
    ['按位读数','采样编号表示记录顺序。例中 Y₁ 和 Y₀ 共用同一节点，但读数保留六位。输入 000 时输出 000011，输入 110 时输出 100111。','build/x4-20','验证平方加三'],
    ['查看判题范围','组合题比对真值表或布尔函数。时序题从设定初态开始，逐个核对时钟沿前后的输出。','build/e4-2','试做表决器'],
    ['复现第一次出错','结果会列出期望值和实测值。点「在画布复现」或「回放到出错处」查看出错的输入或时钟沿。','build/e6-4','试做计数器']
  ],'判题按电路功能比较。门数、器件型号和物理延迟按题目要求另行核对。'],
  ['fix','light','常见问题','排查电路和显示问题','',[
    ['输出一直显示问号','点「检查电路」定位悬空输入或未接线的指示灯。SR 触发器若同时采到两个 1，改成 10 或 01，再给一个有效沿。'],
    ['安卓如何返回','先关闭浮层，再返回栏目上一级。在栏目首页，从第一次按下返回起，2.6 秒内再按一次退出。'],
    ['打脉冲后状态不变','检查 CLK 是否接对、触发沿是否正确，以及清零、置数和使能端的实际电平。环形计数器若从全零开始，需要先将一级初态设为 1。','build/ring','查看环形计数器'],
    ['画布上找不到完整电路','点画布右上角的「适应画布」，再用加号放大局部。触屏上点「平移」可从元件上滑过，点「结束平移」恢复接线。题目画布还可打开「接线表」，点击某个输入项定位导线。'],
    ['无法接入反馈线','检查连线方向。计数器和移位寄存器的反馈路径要经过存储元件。','build/custom','查看移位反馈']
  ],'每张画布最多放置 96 个元件、512 条导线，最多同时观察 20 路信号，保留最近 256 次采样。'],
  ['save','bookmark','保存与迁移','备份复习进度和电路','',[
    ['导出当前记录','打开顶栏书签，在「复习记录」中点「导出记录」，保存 JSON 文件。','record','复习记录'],
    ['在新位置打开网站','解压完整文件夹，保持 mainpage.html 与 assets 目录相邻。用 Edge 或 Chrome 打开入口文件，无需启动服务器。'],
    ['导入备份','在新设备的「复习记录」中点「导入」，选择 JSON 文件。导入会替换本机原有记录。'],
    ['核对迁移结果','检查收藏与待复习列表，再进入「自由搭建」核对画布和端口。重新打开画布时会从设定初态开始。','record/recent','最近查看']
  ],'备份包含学习进度、收藏、接线、初态和探针。波形和撤销历史只在本次运行中保留。']
 ];
 const [id,,,heading,intro,steps,tip]=pages.find(p=>p[0]===topic)||pages[0];
 const menu=pages.map(([key,symbol,name])=>`<a href="#help/${key}" ${key===id?'aria-current="page"':''}>${ic(symbol,17)}${name}</a>`).join('');
 const body=steps.map(([name,text,url,action])=>`<li><div><h3>${name}</h3><p>${text}</p></div>${url?more(url,action):''}</li>`).join('');
 main.innerHTML=title('使用说明','')+
  `<div class="studygrid guide"><aside class="panel guide-index" aria-label="说明目录">${menu}</aside>
   <article class="panel article"><h2>${heading}</h2>${intro?' <p class="guide-intro">'+intro+'</p>':''}
   ${id==='start'?'<section class="easy-gate" aria-label="与门开关练习"></section>':''}
   <ol>${body}</ol><div class="trap">${ic('light',18)}<div>${tip}</div></div></article></div>`;
 if(id==='start')easyGate($('.easy-gate',main))
}

function record(k='star'){
 if(!['star','done','review','recent'].includes(k))k='star';
 const items=state[k].map(lookup).filter(Boolean);
 main.innerHTML=title('复习记录',storageOk&&!temporaryBoards&&!window.hasTemporaryCircuit?.()?'':'本次记录未写入设备，关闭前请导出。',button('export',ic('download',17)+'导出记录','btn','导出记录')+button('import',ic('upload',17)+'导入','btn','导入记录')+'<input type="file" id="importer" accept=".json" hidden>')+
 `<div class="panel progress">${chapters.map(c=>{let count=c.topics.filter(t=>state.done.includes(t.id)).length;return `<a href="#study/${c.ch}" style="--tone:${theme[c.ch]}"><b>${chapter(c.ch)}</b><span>${count} / ${c.topics.length}</span><div><i style="width:${count*100/c.topics.length}%"></i></div></a>`}).join('')}</div>`+
 tabs([['star','我的收藏'],['review','待复习'],['done','已掌握'],['recent','最近查看']].map(([id,t])=>['record/'+id,t+' <span>'+state[id].length+'</span>',id]),k)+
 '<div id="recordRows"></div>';
 if(items.length)paginate($('#recordRows'),items,30,v=>v.route?trow(v):qrow(v),'panel qlist');
 else $('#recordRows').innerHTML=`<div class="panel qlist">${empty(({star:'在知识点或题目右上角点击书签，即可在这里找回。',review:'暂无待复习内容。可手动标记，单选错题也会自动加入。',done:'学完知识点或做完一道题后，点击“标记掌握”。',recent:'打开知识点或练习后，可在这里继续复习。'})[k])+link('study','开始复习'+ic('arrow',16),'btn primary load')}</div>`;
 $('#importer').onchange=importFile;
}
const boardAliases={
 johnson:'Johnson 四级扭环形 移位计数器 8分频',ring:'移位计数器 环形计数器',custom:'74X194 移位反馈 反馈函数',dual:'74X194 环形 扭环 计数器',
 shift:'移位寄存器 串行 并行',divide:'JK触发器 2分频',mod10:'十进制计数器 异步清零',mod11:'计数器 同步清零',
 priority:'74X148 74X138',decode:'74X138',cascade:'74X138 译码器级联',subtract:'74X283 减法器',series:'74X163 74X151'
};
function matchingBoards(test){
 const examples=Array.isArray(window.buildExamples)?window.buildExamples:[];
 return examples.filter(([route,title])=>{
  const unit=route.startsWith('unit'),type=unit?route.slice(4):'';
  const description=unit?(window.COMBO?.[type]?'组合逻辑 元件 芯片':'时序逻辑 时钟 元件 芯片'):'画布 示例';
  const fields=[title,title.replaceAll('四','4'),type,description,boardAliases[route]||'','自由搭建'];
  return test(norm(fields.join(' ')));
 });
}
function search(){
 if(modal.open)return;
 modal.className='searchbox';modal.innerHTML=`<div class="searchhead row">${searchField(innerWidth<420?'搜题号、知识点或元件':'搜索知识点、题号、解析、元件或画布') }${button('close',ic('close',19),'icon','关闭')}</div><div id="results"></div>`;
 window.showStudyLayer(modal);const input=$('input',modal);input.focus();
 function update(){
  const v=input.value.slice(0,QUERY_LIMIT).trim(),res=$('#results',modal);
  res.replaceChildren();res.scrollTop=0;
  if(!v){res.innerHTML='<h4>试着搜索</h4><div class="row hints">'+['全加器','例 4-14','卡诺图','触发器','74×163','扭环计数器','RAM'].map(t=>button('suggest:'+t,t,'btn')).join('')+'</div>';return}
  const test=matcher(v);
  const ts=topics.filter(t=>test(norm([t.title,t.lead,t.formula,t.formulaNote,t.trap,t.steps,subText(t),chapters[t.ch-1].title,t.ch+'.'+t.i].join(' ')))).sort((a,b)=>Number(test(norm(b.title)))-Number(test(norm(a.title))));
  const qs=searchBank(test,v),ls=Object.entries(labs).filter(([k,l])=>test(norm(l.name+' '+l.desc)));
  function group(name,items,size,row){
   if(!items.length)return;
   const label=document.createElement('h4'),rows=document.createElement('div');
   label.textContent=name+' · '+items.length;res.append(label,rows);
   paginate(rows,items,size,row);
  }
  // 例 4-14 应优先匹配题号，避免“示例”与 74X148 的子串组合成误命中。
  const numbered=/^(?:(?:例(?:题)?|习题|[exr])\s*)?\d\s*[-.]\s*\d{1,3}$/i.test(v.normalize('NFKC'))&&qs.length;
  const boards=matchingBoards(test).filter(([,title])=>!numbered||title.includes(v.normalize('NFKC')));
  const jump=([k,t])=>link('build/'+esc(k),esc(t)+ic('arrow',17),'jump','circuit');
  if(numbered)group('题目索引',qs,20,qrow);
  group('元件试验台',boards.filter(([k])=>k.startsWith('unit')),6,jump);
  group('搭建示例',boards.filter(([k])=>!k.startsWith('unit')),6,jump);
  group('信号演示',ls,6,([k,l])=>link('lab/'+k,esc(l.name)+ic('arrow',17),'jump','wave'));
  group('知识点',ts,8,trow);
  if(numbered)group('课本搭建练习',qs.filter(q=>Object.hasOwn(buildPractice,q.id)),4,q=>link('build/'+q.id,qname(q)+' · '+esc(q.title)+ic('arrow',16),'jump','circuit'));
  if(!numbered)group('题目索引',qs,20,qrow);
  if(!res.childElementCount)res.innerHTML=empty('未找到相关内容，试试题号或更短的关键词。');
 }
 input.oninput=update;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results a')?.click()};update()
}
modal.addEventListener('close',()=>{if(!modal.open)modal.replaceChildren()});
function zoom(img){
 const source=img.closest('picture')||img;
 const copy=source.cloneNode(true),photo=copy.matches('img')?copy:copy.querySelector('img');
 // 保留窄屏图源，让浏览器在旋转屏幕时重新选图。弹窗中的图片不再次触发开窗。
 photo.classList.remove('bank-img');
 photo.removeAttribute('loading');
 modal.className='zoom';
 modal.innerHTML='<div class="row spread"><div class="zoom-sizes" role="group" aria-label="题图比例"><button type="button">适宽</button><button type="button">放大</button><button type="button">原图</button></div>'+button('close',ic('close',21),'icon','关闭')+'</div><div class="viewport" tabindex="0" role="region" aria-label="题图，可滚动查看"></div>';
 const view=$('.viewport',modal),buttons=Array.from(modal.querySelectorAll('.zoom-sizes button'));
 view.append(copy);
 let scale=0;
 function setSize(next,e){
  const oldRect=photo.getBoundingClientRect(),frame=view.getBoundingClientRect();
  const x=e?e.clientX:frame.left+frame.width/2,y=e?e.clientY:frame.top+frame.height/2;
  const fx=(x-oldRect.left)/oldRect.width,fy=(y-oldRect.top)/oldRect.height;
  scale=next;
  buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===scale)));
  photo.classList.toggle('zoom-plus',next===1);
  photo.classList.toggle('actual',next===2);
  if(!(oldRect.width&&oldRect.height))return;
  const rect=photo.getBoundingClientRect();
  view.scrollLeft+=rect.left+rect.width*fx-x;
  view.scrollTop+=rect.top+rect.height*fy-y
 }
 buttons.forEach((btn,k)=>btn.onclick=()=>setSize(k));
 photo.onclick=e=>setSize((scale+1)%3,e);
 setSize(matchMedia('(max-width:660px)').matches?1:0);
 window.showStudyLayer(modal)
}
document.addEventListener('click',e=>{
 const result=e.target.closest('#results a[href^="#build/"]');
 if(result&&result.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  e.preventDefault();modal.close();
  const picker=$('.cb-project');
  if(picker&&picker.value!==result.hash.slice(7)){picker.value=result.hash.slice(7);picker.dispatchEvent(new Event('change',{bubbles:true}))}
  return;
 }
 if(e.target===modal||e.target.closest('a')&&modal.open)modal.close();
 if(e.target.matches('.bank-img')){zoom(e.target);return}
 const b=e.target.closest('[data-do]');if(!b)return;
 const [action,id]=b.dataset.do.split(':');
 switch(action){
  case 'search':search();break;
  case 'close':modal.close();break;
  case 'suggest':{const input=$('input',modal);input.value=id;input.oninput();input.focus();break}
  case 'star':toggle(state.star,id);save();b.outerHTML=star(id);head();toast(state.star.includes(id)?'已加入收藏':'已取消收藏');break;
  case 'review':case 'done':toggle(state[action],id);toggle(state[action==='done'?'review':'done'],id,false);save();$('#assess').outerHTML=assessment(id);if(key==='study')$('.sidelist .on').innerHTML=`<span>${lookup(id).ch}.${lookup(id).i}</span> ${esc(lookup(id).title)}${state.done.includes(id)?ic('check',16):''}`;break;
  case 'export':exportFile();break;
  case 'import':$('#importer').click();break
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||modal.open||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
});
// 每个栏目至多保留一份当前页面，生命周期与本窗口相同。
// 缓存真实节点以保留练习、事件和画布历史，不克隆或序列化题图。
const tabsInUse=new Map();
const group=code=>({q:'bank',formula:'study',build:'lab'})[code]||code;
const knownTabs=new Set(['home','study','bank','lab','help','record']);
const routeOf=hash=>hash.slice(1).split('/',1)[0]||'home';
let currentGroup='',bankContext=false;
history.scrollRestoration='manual';
function resetTabs(){
 for(const page of tabsInUse.values())page.cleanup();
 tabsInUse.clear();returnBank='';filterText='';bankPage=0;sessionQs=[]
}
function pausePage(){
 for(const el of main.querySelectorAll('[data-study-pause]'))el.dispatchEvent(new Event('study:pause'))
}
function stash(hash){
 pausePage();
 const scrolled=[];
 for(const el of main.querySelectorAll('*')){
  if(el.scrollTop||el.scrollLeft)scrolled.push([el,el.scrollTop,el.scrollLeft])
 }
 const saved={hash:hash||'#home',y:scroller.scrollTop,x:scroller.scrollLeft,cleanup,scrolled,title:document.title,
              nodes:document.createDocumentFragment(),data:currentGroup==='record'?JSON.stringify(state):''};
 while(main.firstChild)saved.nodes.append(main.firstChild);
 tabsInUse.set(currentGroup,saved)
}
function restoreTab(page){
 main.append(page.nodes);
 cleanup=page.cleanup;
 document.title=page.title;
 if(currentGroup==='home')$('#views')?.dispatchEvent(new Event('study:progress'));
 for(const [el,y,x] of page.scrolled){el.scrollTop=y;el.scrollLeft=x}
 scroller.scrollTo(page.x,page.y)
}
// 仅顶栏使用上次位置。正文中的题目、章节、面包屑及搜索结果始终按原链接打开。
window.openSavedTab=(event,a,wasReading)=>{
 if(!(a.matches('nav a,.tools a,.brand'))||!a.hash)return;
 const next=routeOf(a.hash);
 if(wasReading&&next===currentGroup){event.preventDefault();return}
 const last=tabsInUse.get(next);
 if(next===currentGroup||!last)return;
 event.preventDefault();
 location.hash=last.hash
};
function render(event){
 const nextHash=location.hash||'#home';
 const nextGroup=group(routeOf(nextHash));
 const previous=event?.oldURL?new URL(event.oldURL).hash:'';
 if(modal.open)modal.close();
 if(key==='bank'&&nextHash.startsWith('#q/')){bankContext=true;bankScroll=scroller.scrollTop}
 else if(nextHash.startsWith('#q/')&&key!=='q'&&tabsInUse.get('bank')?.hash!==nextHash)bankContext=false;
 if(event&&knownTabs.has(currentGroup)&&nextGroup!==currentGroup)stash(previous);
 else{cleanup();main.replaceChildren()}
 cleanup=()=>{};
 currentGroup=nextGroup;
 [key,...params]=nextHash.length>512?['home']:nextHash.slice(1).split('/',3);if(!key)key='home';
 const [a,b]=params;head();
 const saved=tabsInUse.get(nextGroup);
 let restoreY=key==='bank'&&previous.startsWith('#q/')&&bankContext&&returnBank===nextHash.slice(1)?bankScroll:0;
 if(saved){
  tabsInUse.delete(nextGroup);
  if(saved.hash===nextHash){
   if(nextGroup!=='record'||saved.data===JSON.stringify(state)){restoreTab(saved);return}
   restoreY=saved.y
  }
  saved.cleanup()
 }

 switch(key){
 case 'study':study(+a||1,+b||1);break;
 case 'formula':formulas(+a||0);break;
 case 'bank':library(a,+b||0);break;
 case 'q':showQ(a);break;
 case 'lab':laboratory(a,b);break;
 case 'build':builder(a);break;
 case 'help':usage(a);break;
 case 'record':record(a);break;
 default:home()
 }
 document.title=($('#main h1')?.textContent||'数字电路')+' · 数电宝典';
 for(const sel of ['.tabs .on','.sidelist .on']){let el=$(sel,main);if(el){const parent=el.parentNode;if(parent.scrollWidth>parent.clientWidth)parent.scrollLeft=el.getBoundingClientRect().left-parent.getBoundingClientRect().left-(parent.clientWidth-el.offsetWidth)/2}}
 scroller.scrollTo(0,restoreY);
 const active=$('.sidelist .on'),aside=$('.syllabus');
 if(active&&aside&&aside.scrollHeight>aside.clientHeight)aside.scrollTop=active.getBoundingClientRect().top-aside.getBoundingClientRect().top-aside.clientHeight/2
}
window.addEventListener('hashchange',render);render();if(loadWarning)toast(loadWarning)
})()
