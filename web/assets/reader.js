(()=>{
'use strict';
// 每条目录记录为层级、书中编号、标题、印刷页、标题上沿、上一行上沿。
// 坐标基于 3035 像素高的原始扫描件。最后一项为 0 时，正文从该标题起，显示页首。
const toc=[
 [1, "第一章", "数制与码制", 1, 530, 0],
 [2, "1.1", "学习要点", 1, 806, 524],
 [3, "1.1.1", "数制", 1, 1521, 1420],
 [3, "1.1.2", "N 进制无符号数的运算", 3, 2539, 2442],
 [3, "1.1.3", "带符号数的表示", 4, 1602, 1503],
 [3, "1.1.4", "二进制补码的加法和减法", 6, 749, 653],
 [3, "1.1.5", "编码", 6, 1910, 1809],
 [2, "1.2", "例题解析", 8, 737, 589],
 [2, "1.3", "自测自评", 12, 962, 820],
 [3, "1.3.1", "自测题", 12, 1129, 956],
 [3, "1.3.2", "自测题答案", 14, 807, 706],
 [1, "第二章", "逻辑代数基础", 16, 517, 0],
 [2, "2.1", "学习要点", 16, 793, 511],
 [3, "2.1.1", "几个概念", 16, 1701, 1600],
 [3, "2.1.2", "逻辑代数中的运算", 16, 2415, 2315],
 [3, "2.1.3", "逻辑代数中的公式", 17, 1734, 1635],
 [3, "2.1.4", "逻辑代数的基本规则", 19, 681, 582],
 [3, "2.1.5", "逻辑函数的表示方法", 19, 2363, 2251],
 [3, "2.1.6", "逻辑函数的表达式", 21, 491, 391],
 [3, "2.1.7", "逻辑函数的化简", 24, 437, 0],
 [2, "2.2", "例题解析", 28, 722, 573],
 [2, "2.3", "自测自评", 34, 2001, 1845],
 [3, "2.3.1", "自测题", 34, 2167, 1995],
 [3, "2.3.2", "自测题答案", 40, 1283, 1183],
 [1, "第三章", "门电路", 44, 528, 0],
 [2, "3.1", "学习要点", 44, 1633, 1485],
 [3, "3.1.1", "逻辑信号", 44, 1800, 1627],
 [3, "3.1.2", "逻辑电路", 45, 1492, 1392],
 [3, "3.1.3", "逻辑系列", 45, 1824, 1723],
 [3, "3.1.4", "CMOS 门电路的电路结构", 45, 2154, 2053],
 [3, "3.1.5", "同相输出门", 47, 481, 381],
 [3, "3.1.6", "CMOS 传输门", 47, 1130, 1030],
 [3, "3.1.7", "CMOS 门的其他输入/输出结构", 47, 2480, 2379],
 [3, "3.1.8", "CMOS 稳态电气特性", 48, 1443, 1342],
 [3, "3.1.9", "CMOS 电路未用输入端的处理", 50, 552, 451],
 [3, "3.1.10", "CMOS 的动态特性", 50, 1907, 1805],
 [3, "3.1.11", "扇入", 50, 2365, 2265],
 [2, "3.2", "例题解析", 51, 478, 0],
 [2, "3.3", "自测自评", 56, 487, 0],
 [3, "3.3.1", "自测题", 56, 654, 481],
 [3, "3.3.2", "自测题答案", 60, 2461, 2361],
 [1, "第四章", "组合逻辑电路", 65, 526, 0],
 [2, "4.1", "学习要点", 65, 801, 526],
 [3, "4.1.1", "组合逻辑电路", 65, 1581, 1480],
 [3, "4.1.2", "组合电路的分析方法", 65, 1912, 1811],
 [3, "4.1.3", "组合逻辑电路的设计（综合）方法", 66, 2171, 2057],
 [3, "4.1.4", "中规模集成（MSI）组合逻辑电路的功能及应用", 67, 1774, 1674],
 [3, "4.1.5", "冒险", 79, 662, 562],
 [3, "4.1.6", "基于中小规模集成电路的组合逻辑电路的分析和设计", 81, 554, 460],
 [2, "4.2", "例题解析", 81, 1123, 975],
 [2, "4.3", "自测自评", 93, 477, 0],
 [3, "4.3.1", "自测题", 93, 644, 471],
 [3, "4.3.2", "自测题答案", 97, 1322, 1218],
 [1, "第五章", "触发器", 107, 526, 0],
 [2, "5.1", "学习要点", 107, 800, 526],
 [3, "5.1.1", "简介", 107, 1451, 1351],
 [3, "5.1.2", "锁存器", 107, 2101, 2001],
 [3, "5.1.3", "触发器", 113, 723, 630],
 [3, "5.1.4", "不同类型触发器的相互转换", 116, 2261, 2161],
 [3, "5.1.5", "集成触发器", 117, 2324, 2231],
 [2, "5.2", "例题解析", 119, 491, 0],
 [2, "5.3", "自测自评", 123, 1759, 1618],
 [3, "5.3.1", "自测题", 123, 1927, 1753],
 [3, "5.3.2", "自测题答案", 126, 1408, 1317],
 [1, "第六章", "时序逻辑电路", 130, 528, 0],
 [2, "6.1", "学习要点", 130, 804, 528],
 [3, "6.1.1", "时钟同步时序电路概述", 130, 1902, 1802],
 [3, "6.1.2", "基于触发器的时钟同步时序电路的分析", 134, 1911, 1811],
 [3, "6.1.3", "基于触发器的时钟同步时序电路的设计", 137, 1516, 1416],
 [3, "6.1.4", "常见的中规模时序逻辑电路及其应用", 140, 2297, 2187],
 [2, "6.2", "例题解析", 150, 472, 0],
 [2, "6.3", "自测自评", 167, 1984, 1844],
 [3, "6.3.1", "自测题", 167, 2150, 1978],
 [3, "6.3.2", "自测题答案", 177, 1399, 1307],
 [1, "第七章", "存储器", 197, 534, 0],
 [2, "7.1", "学习要点", 197, 808, 528],
 [3, "7.1.1", "存储器简介", 197, 1204, 1104],
 [3, "7.1.2", "只读存储器（ROM）", 197, 2622, 2522],
 [3, "7.1.3", "随机存取存储器（RAM）", 199, 431, 0],
 [3, "7.1.4", "RAM（ROM）容量的扩展", 199, 1145, 1045],
 [2, "7.2", "例题解析", 200, 2293, 2144],
 [2, "7.3", "自测自评", 202, 2010, 1868],
 [3, "7.3.1", "自测题", 202, 2176, 2004],
 [3, "7.3.2", "自测题答案", 204, 1774, 1682],
 [1, "第八章", "数—模转换和模—数转换", 206, 524, 0],
 [2, "8.1", "学习要点", 206, 800, 518],
 [3, "8.1.1", "数—模转换和模—数转换", 206, 1322, 1222],
 [3, "8.1.2", "数字—模拟转换器（DAC）", 206, 2035, 1936],
 [3, "8.1.3", "模拟—数字转换器（ADC）", 208, 430, 0],
 [2, "8.2", "例题解析", 208, 2084, 1937],
 [2, "8.3", "自测自评", 211, 977, 828],
 [3, "8.3.1", "自测题", 211, 1142, 971],
 [3, "8.3.2", "自测题答案", 213, 420, 0],
 [1, "附录", "参考试题", 215, 525, 0],
 [2, "参考试题一", "总分 100 分", 215, 798, 519],
 [2, "参考试题二", "总分 100 分", 220, 476, 0],
 [2, "参考试题三", "总分 60 分", 225, 953, 863],
 [2, "参考试题四", "总分 60 分", 229, 2462, 2372],
 [2, "参考试题五", "总分 60 分", 232, 1204, 1059],
 [2, "参考试题六", "总分 60 分", 234, 1249, 1159],
 [2, "参考试题七", "总分 60 分", 238, 476, 0],
 [2, "参考试题八", "总分 60 分", 240, 2240, 2094],
 [2, "参考试题九", "总分 60 分", 243, 1401, 1311],
 [1, "", "参考文献", 247, 529, 0]
];
const sections=new Map(toc.filter(t=>t[1]).map(t=>[t[1],t]));
// 网站的知识点按考点分组，与教材的目录编号分开处理。
window.bookSection=number=>{
 const row=sections.get(number);
 return row?{number:row[1],name:row[2],page:row[3]}:null;
};
const front=['封面','封底','扉页','版权页','前言','目录 1','目录 2','目录 3'];
const chapters=toc.filter(t=>t[0]===1), limit=247, first=1-front.length;
const title=t=>[t[1],t[2]].filter(Boolean).join('　');
const label=p=>p<1?front[p-first]:'第 '+p+' 页';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// GitHub 版提供印刷页码索引，可配合纸质书使用。
if(window.SOURCE_INDEX_ONLY){
 const bookIndex=document.createElement('dialog');
 bookIndex.className='reader858 folio858';
 bookIndex.setAttribute('aria-label','课本速查');
 bookIndex.innerHTML=`<section class="folio-main">
  <div class="rd-top"><strong>课本速查</strong><button type="button">关闭</button></div>
  <input type="search" class="rd-filter" maxlength="60" aria-label="搜索目录" placeholder="章名、节号或页码，如 4.1.4">
  <div class="folio-label" role="status"></div><div class="rd-list" tabindex="0"></div>
 </section>`;
 document.body.append(bookIndex);
 const field=bookIndex.querySelector('input'), list=bookIndex.querySelector('.rd-list'), caption=bookIndex.querySelector('.folio-label');
 let selected=null;
 function select(t,p){
   selected=t;
   list.querySelector('[aria-current]')?.removeAttribute('aria-current');
   const item=list.querySelector('[data-row="'+toc.indexOf(t)+'"]');
   item?.setAttribute('aria-current','page');
   caption.textContent=t?'原书 P'+p+'　'+title(t):'数字逻辑设计学习指导与题解 · 印刷页码';
   return item
 }
 function draw(){
   const term=field.value.trim().replace(/\s/g,'').toLowerCase();
   let parent=false, sub=false;
   list.replaceChildren();
   const num=/^p?\d{1,3}$/.test(term)?Number(term.replace('p','')):0;
   if(num>0&&num<=limit){
     const section=toc.filter(t=>t[3]<=num).at(-1);
     select(section,num)
   }
   toc.forEach((t,i)=>{
     const match=title(t).toLowerCase().replace(/\s/g,'').includes(term);
     if(t[0]===1){parent=match;sub=false}
     if(t[0]===2)sub=match;
     if(term&&!(num>0&&num<=limit)&&!parent&&!sub&&!match)return;
     const b=document.createElement('button'),text=document.createElement('span'),page=document.createElement('span');
     b.className='rd-d'+t[0];b.dataset.row=i;text.textContent=title(t);page.textContent=t[3];
     if(t===selected)b.setAttribute('aria-current','page');
     b.append(text,page);list.append(b)
   });
   if(!list.childElementCount)list.textContent='未找到相关章节';
   list.scrollTop=0;
   list.querySelector('[aria-current]')?.scrollIntoView({block:'center'})
 }
 field.oninput=()=>{select(null);draw()};
 list.onclick=e=>{const b=e.target.closest('[data-row]');if(b){const t=toc[+b.dataset.row];select(t,t[3])}};
 bookIndex.querySelector('button').onclick=()=>bookIndex.close();
 window.dismissBook=()=>window.dismissStudyLayer();
 let isBookTab=false;
 window.backFromBookTab=()=>{
   delete bookIndex.dataset.root;
   if(!isBookTab||!bookIndex.open||!window.studyLayerActive(bookIndex))return false;
   if(field.value){field.value='';select(null);draw();return true}
   bookIndex.dataset.root='true';return true
 };
 window.openStudyBook=(direct=true)=>{
   isBookTab=direct;
   window.showStudyLayer(bookIndex);
   if(!list.childElementCount){select(null);draw()}
 };
 document.addEventListener('click',e=>{
   const a=e.target.closest('a'),m=/^assets\/book\.pdf(?:#page=(\d+))?$/.exec(a?.getAttribute('href')||'');
   if(!m)return;
   e.preventDefault();
   window.openStudyBook(a.hasAttribute('data-toc'));
   if(m[1]){
     const p=clamp(+m[1]-8,1,limit),section=sections.get(a.dataset.section);
     field.value='';
     select(section?.[3]===p?section:toc.filter(t=>t[3]<=p).at(-1),p);
     draw()
   }
 },true);
 return
}

// 当前阅读位置只保存在本次运行，不写入学习记录。
let resume=null,fromTab=false;
const dlg=document.createElement('dialog');
dlg.className='reader858';dlg.setAttribute('aria-label','曾洁、李会勇《数字逻辑设计学习指导与题解》');
document.body.append(dlg);
const $=s=>dlg.querySelector(s);
const button=(act,txt,tip=txt)=>`<button type="button" data-rd="${act}" title="${tip}" aria-label="${tip}">${txt}</button>`;
const glyph=(path)=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
dlg.innerHTML=`<div class="rd-head">
 ${button('toc',glyph('M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11')+'目录','切换课本目录')}
 <div class="rd-caption"><b>数字逻辑设计学习指导与题解</b><small></small></div>
 <div class="rd-scale">${button('less','−','缩小')}<output></output>${button('more','＋','放大')}${button('fit','适宽','适合页宽')}${button('whole','整页','显示整页')}</div>
 ${button('close',glyph('M5 5l14 14M5 19L19 5'),'关闭原书')}</div>
 <div class="rd-core">
 <aside class="rd-index">
 <div class="rd-top"><strong>课本目录</strong>${button('scan','原书目录')}${button('hide',glyph('M5 5l14 14M5 19L19 5'),'收起目录')}</div>
 <input class="rd-filter" placeholder="搜索章节、编号或关键词" type="search" maxlength="60" aria-label="搜索目录">
 <div class="rd-list" tabindex="0"></div>
 </aside>
 <div class="rd-view" tabindex="0" aria-label="课本原页，可拖动或缩放"><div class="rd-sheet"><img alt="" draggable="false"></div></div>
 <div class="rd-notice" role="status" hidden></div>
 </div>
 <div class="rd-nav">
 ${button('before','上一章')}${button('prev','上一页')}
 <form class="rd-jump"><label><span class="rd-name">页码或节号</span><input name="folio" aria-label="课本页码或节号" title="输入印刷页码或节号，如 67 或 4.1.4" inputmode="decimal" maxlength="10" autocomplete="off"></label><span> / 247</span><button type="submit">跳转</button></form>
 ${button('next','下一页')}${button('after','下一章')}
 </div>`;
const stage=$('.rd-view'),sheet=$('.rd-sheet'),img=$('img'),nav=$('.rd-list'),index=$('.rd-index'),query=$('.rd-filter'),field=$('[name=folio]'),notice=$('.rd-notice');
const control=k=>$('[data-rd="'+k+'"]');
const wide=matchMedia('(min-width:960px)');
let page=1,active=null,chapter=null,zoom=1,mode='fit',timer,mouse,touch;
function say(t){notice.textContent=t;notice.hidden=false;clearTimeout(timer);timer=setTimeout(()=>notice.hidden=true,2500)}
function listing(auto=false){
 let q=query.value.trim().toLowerCase().replace(/\s/g,'');
 const match=t=>title(t).toLowerCase().replace(/\s/g,'').includes(q);
 const entry=(t,i)=>`<button type="button" data-item="${i}" class="rd-d${t[0]}" ${t===active?'aria-current="page"':''}><span>${title(t)}</span><span>${t[3]}</span></button>`;
 let html=q?'':`<div class="rd-front">${[['封面',-7],['前言',-3],['目录 1',-2],['目录 2',-1],['目录 3',0]].map(([s,n])=>`<button data-page="${n}" ${page===n?'aria-current="page"':''}>${s}</button>`).join('')}</div>`;
 let showChapter=false,showPart=false;
 toc.forEach((t,i)=>{
  if(t[0]===1){showChapter=match(t);showPart=false}
  if(t[0]===2)showPart=match(t);
  if(!q||showChapter||showPart||match(t))html+=entry(t,i)
 });
 nav.innerHTML=html||'<p>未找到相关章节</p>';
 const marker=nav.querySelector('[aria-current]');
 if(auto&&marker)nav.scrollTop=marker.offsetTop-nav.clientHeight*.35;
 else if(q)nav.scrollTop=0;
}
function outline(show){
 dlg.classList.toggle('rd-open',show);index.hidden=!show;
 control('toc').setAttribute('aria-expanded',String(show));
 if(show)listing(true)
}
// 页面之间只留一个固定的空隙。滚动高度代表全书，实际只给可见区及邻近纸页创建图片。
const gap=16, pool=new Map();
let stride=0,width=0,lastW=0,lastH=0,swipe,tracking=false;
// 点击目录时即使下一页占据屏幕的大半，也要保留所选节和其印刷页。
// 直到用户真正纵向滚动前，转屏、收起目录、软键盘退场均按新比例重新定位。
let pin=null;
function currentSection(n,y){
 let result=null;
 for(const t of toc){
  if(t[3]>n||t[3]===n&&t[5]>y)break;
  result=t
 }
 return result
}
function position(n,section){
 const base=(n-first)*stride;
 if(!section||section[3]!==n||section[5]===0)return base;
 return base+gap/2+section[5]*(stride-gap)/3035
}
function source(n){return 'assets/pages/'+String(n+8).padStart(3,'0')+'.jpg'}
function paint(){
 if(!dlg.open||stride<=0)return;
 const start=stage.scrollTop, end=start+stage.clientHeight;
 const margin=Math.min(stage.clientHeight*.33,stride*.35);
 const lo=Math.max(first,Math.floor((start-margin)/stride)+first);
 const hi=Math.min(limit,Math.floor((end+margin)/stride)+first);
 const wanted=new Set([page]);
 for(let i=lo;i<=hi;i++)if(i!==page)wanted.add(i);
 for(const [i,el] of pool)if(!wanted.has(i)||i===page){el.remove();pool.delete(i)}
 for(const n of wanted){
  let el=n===page?img:pool.get(n);
  if(!el){
   el=document.createElement('img');el.alt=label(n);el.draggable=false;
   el.decoding='async';el.src=source(n);sheet.append(el);pool.set(n,el)
  }
  if(el===img&&el.getAttribute('src')!==source(n))el.src=source(n);
  el.style.top=((n-first)*stride+gap/2)+'px'
 }
}
function follow(){
 if(!dlg.open||!stride)return;
 const top=stage.scrollTop,maximum=Math.max(0,stage.scrollHeight-stage.clientHeight);
 if(pin&&Math.abs(top-Math.min(pin.top,maximum))<1.1){paint();return}
 pin=null;
 const n=top>=maximum-1?limit:clamp(first+Math.floor((top+gap/2)/stride),first,limit);
 const local=Math.max(0,(top-(n-first)*stride-gap/2+1)*3035/(stride-gap));
 const section=currentSection(n,local);
 if(page!==n||section!==active)sync(n,section);
 paint()
}
stage.addEventListener('scroll',()=>{
 if(tracking)return;
 tracking=true;
 requestAnimationFrame(()=>{tracking=false;follow()})
},{passive:true});
function size(ratio=zoom,x,y,cx,cy,target,section){
 if(!dlg.open||!stage.clientWidth||!stage.clientHeight)return;
 const box=stage.getBoundingClientRect();
 const simple=x==null;
 if(!simple)pin=null;
 if(simple&&target==null&&pin){target=pin.n;section=pin.section}
 if(simple){x=box.left+(lastW||stage.clientWidth)/2;y=box.top+Math.min((lastH||stage.clientHeight)*.48,stride*.50)}
 const dx=x-box.left,dy=y-box.top;
 const fx=width?(stage.scrollLeft+dx-Math.max(gap/2,((lastW||stage.clientWidth)-width)*.5))/width:.5;
 const fy=stride?(stage.scrollTop+dy)/stride:page-first;
 const w=Math.max(1,stage.clientWidth-gap),h=Math.max(1,stage.clientHeight-gap);
 width=mode==='whole'?Math.min(w,h*2120/3035):mode==='fit'?w:clamp(w*ratio,Math.max(Math.min(w*.45,210),Math.min(w,h*.16)),Math.min(w*6,Math.max(3200,w*2)));
 zoom=width/w;stride=Math.round(width*3035/2120)+gap;
 lastW=stage.clientWidth;lastH=stage.clientHeight;
 sheet.style.width=Math.max(lastW,width+gap)+'px';
 sheet.style.height=((limit-first+1)*stride)+'px';
 sheet.style.setProperty('--pw',width+'px');sheet.style.setProperty('--ph',(stride-gap)+'px');
 $('.rd-scale output').textContent=Math.round(100*zoom)+'%';
 for(const k of ['whole','fit'])control(k).setAttribute('aria-pressed',String(mode===k));
 const desiredX=simple?lastW/2:(cx??x)-box.left;
 const desiredY=simple?Math.min(lastH*.48,stride*.50):(cy??y)-box.top;
 if(target==null)stage.scrollTop=fy*stride-desiredY;
 else{
  const max=Math.max(0,stage.scrollHeight-stage.clientHeight);
  stage.scrollTop=clamp(position(target,section),0,max);
  pin={n:target,section,top:stage.scrollTop}
 }
 // 放大阅读时，小节标题靠左排版，保留其编号和前一行的行首。
 const center=Math.max(0,(width+gap-lastW)/2);
 stage.scrollLeft=target==null?Math.max(gap/2,(lastW-width)*.5)+fx*width-desiredX:
  section?.[0]===3?Math.min(center,width*.075):center;
 paint()
}
function setZoom(k,...args){mode='scale';size(k,...args)}
function sync(n,selected){
 page=n;
 chapter=chapters.filter(t=>t[3]<=page).pop();
 active=selected||currentSection(n,0);
 const j=chapters.indexOf(chapter);
 control('before').disabled=j<=0;control('after').disabled=j===chapters.length-1;
 control('prev').disabled=page===first;control('next').disabled=page===limit;
 field.value=page>0?String(page):'';field.placeholder=page<1?label(page):'';
 $('.rd-jump>span').textContent=page>0?'/ 247':'';
 $('.rd-name').textContent='页码或节号';
 const caption=chapter?title(chapter)+(active&&active!==chapter?'   /   '+title(active):''):label(n);
 $('.rd-caption small').textContent=caption;
 $('.rd-caption small').title=caption;
 img.alt=label(page)+'　'+caption;
 if(!nav.children.length)listing(true);
 else {
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const el=nav.querySelector(active?'[data-item="'+toc.indexOf(active)+'"]':'[data-page="'+page+'"]');
  if(el){
   el.setAttribute('aria-current','page');
   if(!index.hidden&&(el.offsetTop<nav.scrollTop||el.offsetTop+el.offsetHeight>nav.scrollTop+nav.clientHeight))nav.scrollTop=el.offsetTop-nav.clientHeight*.35
  }
 }
}
function turn(n,selected){
 if(!Number.isInteger(n)||n<first||n>limit)return;
 clearTimeout(timer);notice.hidden=true;
 sync(n,selected);
 size(zoom,null,null,null,null,n,selected)
}

function open(n,tocOnly,section){
 resume=null;mode='fit';query.value='';notice.hidden=true;
 window.showStudyLayer(dlg);
 listing();
 document.documentElement.classList.add('reading858');
 outline(tocOnly||wide.matches);
 turn(n,section);if(tocOnly)nav.scrollTop=0;
 (index.hidden?stage:nav).focus({preventScroll:true});
}
function back(){
 if(!dlg.open)return false;
 if(!wide.matches&&!index.hidden){outline(false);return true}
 dlg.close();return true;
}
// 通过主导航离开时，保留精确的阅读视野，也保留目录的筛选和滚动。
dlg.addEventListener('study:leaving',()=>{
 resume={page,active,zoom,mode,selected:pin?.section,anchored:!!pin,
  left:stage.scrollLeft/Math.max(1,width),dy:stage.scrollTop/Math.max(1,stride)-(page-first),
  outline:!index.hidden,wide:wide.matches,query:query.value,navY:nav.scrollTop}
});
window.dismissBook=()=>window.dismissStudyLayer();
// 顶栏进入的课本以目录为根。题解、学案里的书页仍按临时阅读层处理。
window.backFromBookTab=()=>{
 delete dlg.dataset.root;
 if(!dlg.open||!fromTab||!window.studyLayerActive(dlg))return false;
 if(index.hidden){outline(true);nav.focus({preventScroll:true});return true}
 if(query.value){query.value='';listing(true);return true}
 dlg.dataset.root='true';return true
};
window.openStudyBook=(direct=true)=>{
 fromTab=direct;
 if(dlg.open){
  window.showStudyLayer(dlg);outline(true);nav.focus({preventScroll:true});return
 }
 const r=resume;resume=null;
 open(page,r?r.outline:true,active?.[3]===page?active:null);
 if(!r)return;
 outline(r.wide===wide.matches?r.outline:wide.matches);
 query.value=r.query;listing();nav.scrollTop=r.navY;
 mode=r.mode;size(r.zoom,null,null,null,null,r.page,r.selected);
 if(!r.anchored){
  pin=null;stage.scrollTop=(r.page-first+r.dy)*stride;follow()
 }
 stage.scrollLeft=r.left*width;
 (index.hidden?stage:nav).focus({preventScroll:true})
};
dlg.addEventListener('close',()=>{
 if(dlg.open)return;
 document.documentElement.classList.remove('reading858');img.removeAttribute('src');touch=mouse=swipe=null;
 for(const el of pool.values())el.remove();
 pool.clear();pin=null;lastW=lastH=width=stride=0;
});
dlg.oncancel=e=>{e.preventDefault();back()};
img.onerror=()=>{if(dlg.open&&img.hasAttribute('src'))say('此页暂时无法读取，请检查原书文件是否完整。')};
query.oninput=()=>listing();
field.onfocus=()=>field.select();
$('.rd-jump').onsubmit=e=>{
 e.preventDefault();
 const s=field.value.normalize('NFKC').trim().replace(/[。．,，]/g,'.');
 const t=sections.get(s);
 if(t){field.blur();jump(t[3],t);return}
 if(!/^\d{1,3}$/.test(s)||+s<1||+s>limit){
  say('请输入页码 1～247 或目录中的节号，如 4.1.4');field.value=page>0?String(page):'';field.focus();field.select();return
 }
 field.blur();jump(+s)
};
function action(k){
 let j=chapters.indexOf(chapter);
 switch(k){
 case 'toc':outline(index.hidden);break;
 case 'hide':outline(false);break;
 case 'close':dlg.close();break;
 case 'scan':jump(-2);break;
 case 'next':turn(page+1);break;
 case 'prev':turn(page-1);break;
 case 'before':case 'after':{const c=chapters[j+(k==='before'?-1:1)];if(c)jump(c[3],c);break}
 case 'fit':case 'whole':mode=k;turn(page,k==='fit'?pin?.section:null);break;
 case 'more':case 'less':setZoom(zoom*(k==='more'?1.25:.8));break
 }
}
function jump(n,t){
 if(!wide.matches)outline(false);
 query.value='';listing();turn(n,t);stage.focus({preventScroll:true})
}
dlg.addEventListener('click',e=>{
 const target=e.target.closest('button');
 if(!target){if(!wide.matches&&!index.hidden&&stage.contains(e.target))outline(false);return}
 const d=target.dataset;
 if(d.rd)action(d.rd);
 if(d.item!=null){const t=toc[+d.item];jump(t[3],t)}
 if(d.page!=null)jump(+d.page);
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const m=/^assets\/book\.pdf(?:#page=(\d+))?$/.exec(a.getAttribute('href')||'');
 if(!m)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!m[1]){window.openStudyBook(a.hasAttribute('data-toc'));return}
 fromTab=false;
 const n=clamp(+m[1]-8,first,limit);
 const section=sections.get(a.dataset.section);
 open(n,a.hasAttribute('data-toc'),section?.[3]===n?section:null)
},true);
document.addEventListener('keydown',e=>{
 if(!dlg.open||!window.studyLayerActive(dlg)||e.target.closest('#header'))return;
 if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')return;
 e.stopImmediatePropagation();
 if(e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return;
 const k={ArrowLeft:'prev',ArrowRight:'next',PageUp:'prev',PageDown:'next','+':'more','-':'less'}[e.key];
 if(k){e.preventDefault();action(k)}
},true);
stage.onwheel=e=>{
 if(!e.ctrlKey)return;
 e.preventDefault();setZoom(zoom*Math.exp(clamp(-e.deltaY*.002,-.5,.5)),e.clientX,e.clientY)
};
stage.ondblclick=e=>{if(zoom>1.12)action('fit');else setZoom(2,e.clientX,e.clientY)};
stage.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||e.button>1||e.target===stage)return;
 mouse=[e.clientX,e.clientY,stage.scrollLeft,stage.scrollTop,e.pointerId];
 stage.setPointerCapture(e.pointerId)
};
stage.onpointermove=e=>{if(mouse&&mouse[4]===e.pointerId){stage.scrollLeft=mouse[2]+mouse[0]-e.clientX;stage.scrollTop=mouse[3]+mouse[1]-e.clientY}};
stage.onlostpointercapture=stage.onpointerup=stage.onpointercancel=()=>mouse=null;
const pair=([a,b])=>[Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2];
stage.addEventListener('touchstart',e=>{
 swipe=null;
 if(e.touches.length===1 && stage.scrollWidth<=stage.clientWidth+1){
  const t=e.touches[0];swipe=[t.clientX,t.clientY,performance.now()]
 }
 if(e.touches.length===2){e.preventDefault();touch=pair(e.touches)}
},{passive:false});
stage.addEventListener('touchmove',e=>{
 if(!touch||e.touches.length!==2)return;
 e.preventDefault();const v=pair(e.touches);setZoom(zoom*v[0]/Math.max(1,touch[0]),touch[1],touch[2],v[1],v[2]);touch=v
},{passive:false});
stage.ontouchcancel=()=>{touch=swipe=null};
stage.ontouchend=e=>{
 if(!touch&&swipe&&!e.touches.length){
  const t=e.changedTouches[0],dx=t.clientX-swipe[0],dy=t.clientY-swipe[1];
  if(performance.now()-swipe[2]<950&&Math.abs(dx)>Math.max(50,1.8*Math.abs(dy)))action(dx<0?'next':'prev')
 }
 touch=swipe=null
};
new ResizeObserver(()=>{if(dlg.open&&(stage.clientWidth!==lastW||stage.clientHeight!==lastH))size()}).observe(stage);
wide.addEventListener('change',()=>{if(dlg.open)outline(wide.matches)});
window.addEventListener('hashchange',()=>{if(dlg.open)dlg.close()})
})();
