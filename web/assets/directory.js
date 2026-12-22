/* 实验目录与课本选题。页面只挂载当前一个实验。 */
(()=>{
'use strict';
const ico=(k,w=16)=>window.ic(k,w);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/74(?:ls|hc|hct|als|ls|f|x|×|\*)/g,'74').replace(/[ ·\t‐\-—_、\.]/g,'').replaceAll('四级','4级');
const fits=(text,query)=>query.slice(0,96).trim().split(/\s+/).every(k=>normalize(text).includes(normalize(k)));
const chips={...COMBO,...SEQ};
const number=q=>q.kind==='e'?'例 '+q.num:'习题'+q.num;
const names=Object.assign({},...boardGroups.map(x=>x[1]));
const data=window.buildPractice;
const parts=p=>[...new Set(p.parts.map(it=>typeof it==='string'?it:it.t).filter(t=>chips[t]).map(t=>t.startsWith('74')?t:chips[t].title))];
const questions=BANK.filter(q=>Object.hasOwn(data,q.id));
const first=Object.fromEntries(questions.map(q=>[q.id,q]));
const leaf=([id,name])=>({id,name,code:'',text:id+' '+name});
const task=q=>{
 const code=number(q),models=parts(data[q.id]);
 const arabic=String(q.num).replace(/[一二三四五六七八九十]+/g,word=>{
  const d=c=>'零一二三四五六七八九'.indexOf(c);
  if(!word.includes('十'))return d(word);
  const [a,b]=word.split('十');return (a?d(a):1)*10+(b?d(b):0)
 });
 const name=q.kind==='e'?'例':'习题';
 const text=['第'+q.ch+'章',q.kind==='e'?'例题':'习题',code,q.title,...models,name+arabic,name+q.ch+'-'+arabic,'第'+arabic+'题',q.ch+'章'+name+arabic,name==='例'?'例题'+q.ch+'-'+arabic:'',name==='例'?'例题'+arabic:''].join(' ');
 return {id:q.id,name:q.title,code,text,models,num:name+arabic,locator:name+q.ch+'-'+arabic}
};
const grp=(label,items)=>({label,items});
const collect=([name,list])=>grp(name,Object.entries(list).map(leaf));
const cabinet=[
 {label:'我的画布',icon:'edit',groups:[collect(boardGroups[0])]},
 {label:'课本例题与习题',icon:'book',groups:[4,5,6].map(ch=>grp('第 '+ch+' 章 · '+LESSONS[ch-1].title,questions.filter(q=>q.ch===ch).map(task))).filter(g=>g.items.length)},
 {label:'典型电路',icon:'circuit',groups:[3,2,1].map(i=>collect(boardGroups[i]))},
 {label:'单元件试验台',icon:'wave',groups:['组合逻辑','时序逻辑'].map((label,i)=>grp(label,Object.keys(i?SEQ:COMBO).map(t=>leaf(['unit'+t,names['unit'+t]]))))}
];
const entries=cabinet.flatMap((cat,x)=>cat.groups.flatMap((g,y)=>g.items.map(item=>Object.assign(item,{x,y}))));
const byID=new Map(entries.map(item=>[item.id,item]));
const caption=id=>{const q=first[id];return q?'第 '+q.ch+' 章 · '+number(q)+'　'+q.title:names[id]};
function pick(box,mode,choose,book=false,have={},judge=false){
 const current=byID.get(mode)||entries[0];
 let x=book?1:current.x,y=x===current.x?current.y:0,step=book?1:0;
 let kind=first[mode]?.kind||'*';
 box.innerHTML=`<div class="tree-head"><strong>${ico('list',20)}${judge?'为当前接线选题判分':'选择画布'}</strong>
 <label>${ico('search')}<input type="search" maxlength="96" placeholder="搜题号、芯片或电路" aria-label="搜索题号、芯片或电路"></label>
 <button data-back="close" aria-label="关闭选择器">${ico('close',19)}</button></div>
 <div class="tree-path"></div><div class="tree-body"><div class="tree-categories"></div><div class="tree-chapters"></div><div class="tree-last"></div></div>
 <div class="tree-foot">${ico('check',14)} ${judge?'保留当前元件和接线。':'实心圆表示已打开过的画布。'}</div>`;
 const $=s=>box.querySelector(s);
 const input=$('input'),trail=$('.tree-path'),last=$('.tree-last'),body=$('.tree-body');
 function option(item,show=false){
   const {id,name,code,x,y}=item,cat=cabinet[x],group=cat.groups[y],now=id===mode;
   return `<button class="tree-target" data-target="${id}" aria-current="${now}" title="${esc(caption(id))}">
   ${code?' <b>'+esc(code)+'</b>':''}<span>${show?'<small>'+esc(group.label)+'</small>':''}${esc(name)}</span>
   ${now?ico('check'):have[id]?'<i aria-label="已打开"></i>':''}</button>`
 }
 function draw(){
  const q=input.value.trim(),cat=cabinet[x],group=cat.groups[y];
  let hits=q?entries.filter(e=>(!judge||e.x===1)&&fits(e.text+' '+cabinet[e.x].groups[e.y].label+' '+e.id,q)):[];
  if(q){
    const term=normalize(q),direct=q.normalize('NFKC').replace(/\s+/g,'').replace('例题','例').replace('.','-');
    const exact=hits.filter(e=>e.code&&(e.locator===direct||normalize(e.code)===term||!direct.includes('-')&&normalize(e.num)===term));
    if(exact.length)hits=exact;
    else hits.sort((a,b)=>Number(!!b.code&&normalize(b.text).startsWith(term))-Number(!!a.code&&normalize(a.text).startsWith(term)))
  }
  body.dataset.step=step;body.classList.toggle('tree-search',!!q);body.classList.toggle('tree-single',!q&&x===0);
  trail.innerHTML=q?`<span>全部分类 · ${hits.length} 个结果</span><button data-back="clear">清除搜索</button>`:
    `<button data-step="0">全部分类</button>${ico('next',13)}<button data-step="1">${cat.label}</button>${x?ico('next',13)+'<span>'+group.label+'</span>':''}`;
  $('.tree-categories').innerHTML=cabinet.map((d,i)=>judge&&i!==1?'':`<button data-root="${i}" aria-pressed="${i===x}">${ico(d.icon,17)}<span>${d.label}</span>${ico('next',14)}</button>`).join('');
  $('.tree-chapters').innerHTML=cat.groups.map((g,i)=>`<button data-group="${i}" aria-pressed="${i===y}"><span>${g.label}</span>${ico('next',14)}</button>`).join('');
  let filtered=q?hits:group.items;
  let head='';
  if(x===1&&!q){
    head=`<div class="tree-kind">${[['*','全部'],['e','例题'],['x','习题']].map(([k,v])=>`<button data-kind="${k}" aria-pressed="${k===kind}">${v} ${group.items.filter(it=>k==='*'||first[it.id].kind===k).length}</button>`).join('')}</div>`;
    filtered=filtered.filter(it=>kind==='*'||first[it.id].kind===kind);
  }
  last.innerHTML=head+'<div class="tree-list">'+(filtered.map(it=>option(it,!!q)).join('')||'<p>没有匹配项。</p>')+'</div>';
  const active=$('[aria-current="true"]'),list=$('.tree-list');
  if(active&&!q)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight/3)
 }
 function show(){
  draw();
 }
 input.oninput=draw;
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('.tree-target')?.click()}};
 box.onclick=e=>{
   if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();return}
   const target=e.target.closest('button');if(!target)return;
   const a=target.dataset;
   if(a.target){box.close();choose(a.target);return}
   if(a.back==='close'){box.close();return}
   if(a.back==='clear'){input.value='';input.focus()}
   if(a.root!=null){x=+a.root;y=x===current.x?current.y:0;step=x===0?2:1;kind='*'}
   if(a.group!=null){y=+a.group;step=2;kind='*'}
   if(a.step!=null)step=x===0&&+a.step===1?2:+a.step;
   if(a.kind!=null){kind=a.kind;step=2}
   show();
   if(!e.detail){
     const next=step===0?'[data-root]':step===1?'[data-group]':a.kind!=null?'[data-kind][aria-pressed=true]':'[data-target]';
     $(next)?.focus({preventScroll:true})
   }
 };
 box.onclose=()=>{if(box.open)return;box.onclick=box.onclose=null;box.replaceChildren()};
 window.showStudyLayer(box);show();if(matchMedia('(max-width:700px)').matches)document.activeElement?.blur()
}
function qPanel(out,id,adapted){
 const q=first[id],p=data[id];
 out.hidden=!q;out.replaceChildren();if(!q)return;
 const list=parts(p);
 out.innerHTML=`<div class="qp-top"><small>第 ${q.ch} 章 · ${number(q)}</small><strong>${esc(q.title)}</strong>
 <div class="qp-buttons"><button data-reveal="q" aria-expanded="false">${ico('book',15)} 看题干</button>
 <button data-reveal="a" aria-expanded="false">${ico('light',15)} 看解析</button>
 <a href="#q/${id}">题目详情 ${ico('go',14)}</a></div></div>
 <p>${list.length?'<b>'+esc(list.join(' / '))+'</b>':''}${esc(p.hint)}</p>
 <div class="qp-sheets" hidden></div>`;
 if(window.SOURCE_INDEX_ONLY){
   out.querySelectorAll('[data-reveal]').forEach(b=>b.remove());
   return;
 }
 const sheets=out.querySelector('.qp-sheets');
 for(const el of out.querySelectorAll('button[data-reveal]')){
  el.onclick=()=>{
   const type=el.dataset.reveal,opening=el.getAttribute('aria-expanded')!=='true';
   for(const other of out.querySelectorAll('button[data-reveal]'))other.setAttribute('aria-expanded',String(opening&&other===el));
   sheets.hidden=!opening;
   sheets.innerHTML=opening?'<div class="sheet">'+adapted(q[type])+'</div>':''
  }
 }
}


const units=Object.entries(chips);
const cards=[
 ['base','基础演示',Object.entries(labs).map(([id,o])=>({id,name:o.name,desc:o.desc,url:'lab/'+id}))],
 ...[3,2,1].map((k,i)=>[['logic','count','shift'][i],boardGroups[k][0],Object.entries(boardGroups[k][1]).map(([id,name])=>({id,name,desc:boardNotes[id]?.[0]||'',url:'lab/run/'+id}))]),
 ['chips','元件应用',units.map(([id,o])=>({id,name:(id.startsWith('74')?id+' · ':'')+o.title,desc:o.about,url:'lab/chip/'+id+'~0'}))]
];
const intros={
 adder:'从最低位逐级传递进位。',mux:'两位地址选通四路数据中的一路。',ff:'上升沿采样，比较 D、T 和 JK 的次态。',counter:'模数可调，在末态后的上升沿清零。',reg:'串行移位、环形反馈和扭环形反馈。',hazard:'门延迟引起的负脉冲与零延迟对照。',
 half:'异或求和，与门产生进位。',full:'两个加数位与低位进位相加。',majority:'三个输入中至少两个为 1 时通过。',decode:'用 74X138 和逻辑门合成指定最小项。',subtract:'控制位决定 74X283 做加法或减法。',priority:'74X148 选出最高优先级请求，再译码。',cascade:'用两片 74X138 完成 16 路译码。',
 mod11:'74X163 的末态 1010 保持一个时钟周期。',mod10:'74X161 到达 1010 时异步清零。',divide:'触发沿可选，Q 的周期是 CLK 的两倍。',ripple:'用低位的输出逐级触发高位。',sync:'所有触发器共用时钟，低位共同控制翻转。',series:'用 74X163 和 74X151 输出可编辑序列。',
 johnson:'末级反相后反馈，从全零走过八个状态。',ring:'一个 1 在四个触发器间循环。',custom:'16 项反馈表决定移位后的状态和周期。',shift:'每个上升沿移入一位，四位并行输出。',dual:'用控制位 M 切换直接反馈和反相反馈。'
};
const viewNames={logic:'#3478c7',base:'#6450d1',count:'#157e72',shift:'#a35196'};
function thumbnail(k){
 const txt=(x,y,s,c='#efefff',size=13)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}">${esc(s)}</text>`;
 const path=(d,c='#a8a8ed',w=2.1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const hi='#64e4cf',dim='#aaa6ee';
 const box=(x,y,w,h,l,on=false)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on?'#19545d':'#353664'}" stroke="${on?hi:dim}" stroke-width="1.5"/>${txt(x+w/2,y+h/2+4,l,on?hi:'#fff')}`;
 const four=['johnson','ring','reg','custom','shift','dual','ripple','sync','adder'];
 const trace=(bits,x,y,w,c)=>`<path class="wave-left" d="M${x} ${y-16}v16"/><path class="wave-zero" d="M${x} ${y}h${w*bits.length}"/>`+path('M'+x+' '+(y-16*bits[0])+[...bits].map(b=>'V'+(y-16*b)+'h'+w).join(''),c,2.4);
 const map={counter:['CLK','010101010101','Q₀','011001100110','Q₁','000111100001'],divide:['CLK','010101010101','Q','011001100110'],ff:['CLK','010101010101','D','110011110000','Q','011001111000'],hazard:['A','011111000000','F','111111100011'],series:['CLK','0101010101010101','Z','1100110011001111']};
 let art='';
 if(map[k]){
   const a=map[k];for(let j=0;j<a.length;j+=2){const y=(a.length===4?44:32)+(a.length===4?40:30)*j/2;art+=txt(26,y-4,a[j],'#d2d6ff')+trace(a[j+1],53,y,222/a[j+1].length,j===0?dim:j===2?hi:'#ffca7f')}
 }else if(four.includes(k)){
   const seq=k==='ring'?'0100':k==='adder'?'FA':k==='ripple'||k==='sync'?'T':k==='shift'?'1011':'1110';
   art+=path('M20 55H280',hi);
   for(let j=0;j<4;j++){
    const val=seq.length===4?seq[j]:seq;
    art+=box(31+j*65,36,43,38,val,val==='1'||seq.length!==4&&j<2)+txt(52+j*65,91,k==='adder'?'S'+(3-j):'Q'+(3-j),'#bfc3ef',11)
   }
   if(['johnson','reg','ring','dual','custom'].includes(k)){
    art+=path('M280 55V16H20V55',dim);
    if(k!=='ring')art+=box(127,6,46,20,k==='custom'?'LUT':k==='dual'?'⊕ M':'¬')
   }else art+=txt(150,22,k==='adder'?'C₄  ←  C₃  ←  C₂  ←  C₁  ←  C₀':k==='shift'?'X  →  D  →  D  →  D  →  D':k==='sync'?'CLK  ↑  ↑  ↑  ↑':'CLK  ↓  →  ↓  →  ↓  →  ↓',hi,12)
 }else{
   const labels={half:['A','B','XOR','AND','S','C'],full:['A · B','Cin','Σ','Cout','S','C'],majority:['A · B','B · C','OR','A · C','F',''],mux:['D₀…D₃','S₁ S₀','MUX','','Y',''],decode:['CBA','G','74X138','NAND','Y₀…₇','F'],subtract:['A','B ⊕ M','74X283','','S','C₄'],priority:['I₀…₇','EI','74X148','74X138','A','Y'],cascade:['N₃','N₂…₀','74X138','74X138','Y₀…₇','Y₈…₁₅']}[k]||[];
   const [a,b,g,h,u,v]=labels;
   if(['priority','decode'].includes(k)){
    art=txt(24,51,a)+path('M46 47H57M136 47H164M243 47H277',hi)+box(57,26,79,42,g)+box(164,26,79,42,h,true)+txt(278,38,v,hi,11)+txt(150,90,k==='priority'?'优先编码   →   译码':'地址译码   →   合成函数','#cdd0fa',12);
   }else if(['half','full','mux','cascade'].includes(k)){
    const single=k==='mux';
    art+=path('M72 34H102M72 76H102'+(single?'M198 55H242':'M198 34H242M198 76H242'),hi);
    const top=k==='half'?'A':k==='full'?'A, B':a;
    art+=txt(41,38,top)+txt(41,80,b)+box(102,16,96,78,{half:'HA',full:'FA',mux:'4 → 1',cascade:'4 → 16'}[k],true)+txt(267,single?59:38,u,hi);
    if(!single)art+=txt(267,80,v,dim);
   }else if(k==='majority'){
    art=path('M30 26H55M30 54H55M30 82H55M117 26H145V42H177M117 54H177M117 82H145V66H177M231 54H266',hi);
    ['A · B','B · C','A · C'].forEach((s,i)=>art+=box(55,i*28+15,62,22,s,i===0));art+=box(177,34,54,40,'OR',true)+txt(277,58,'F')
   }else{
    art+=txt(41,38,a)+txt(41,80,b)+path('M73 34H102M73 76H102M198 34H242M198 76H242',hi);
    if(h)art+=box(102,19,96,30,g,true)+box(102,61,96,30,h);
    else art+=box(102,14,96,81,g,true);
    art+=txt(262,38,u,hi)+txt(262,80,v||'Y′',dim)
   }
 }
 return `<svg class="lx-figure" viewBox="0 0 300 108" aria-hidden="true">${art}</svg>`
}
function matches(row,v){
 const details=chips[row.id]?.examples.map(ex=>ex.title+' '+ex.note).join(' ')||'';
 return fits([row.name,row.desc,intros[row.id],details].join(' '),v)
}
function catalogue(root,tab){
 let group=cards.some(([k])=>k===tab)?tab:'all';
 root.innerHTML=`<div class="lx-index"><div class="lx-filter"><div class="lx-tabs" aria-label="筛选实验"></div>
 <label>${ico('search',17)}<input type="search" maxlength="96" placeholder="查找电路、芯片或应用" aria-label="查找实验"></label></div>
 <div class="lx-cards"></div></div>`;
 const tabEl=root.querySelector('.lx-tabs'),input=root.querySelector('input'),out=root.querySelector('.lx-cards');
 tabEl.innerHTML=[['all','全部'],...cards].map(([k,t])=>`<button data-lx="${k}">${t}</button>`).join('');
 function show(){
  for(const b of tabEl.children)b.setAttribute('aria-pressed',String(group===b.dataset.lx));
  out.innerHTML=cards.map(([k,t,items])=>{
   if(group!=='all'&&group!==k)return '';
   const list=items.filter(it=>matches(it,input.value));
   if(!list.length)return '';
   const part=k==='chips';
   const count=part?list.reduce((n,row)=>n+chips[row.id].examples.length,0)+' 组应用':list.length+' 个实验';
   return `<section><h2>${t}<small>${count}</small></h2><div class="lx-grid ${part?'lx-chips':''}">${list.map(it=>{
     const {id,url,name}=it;
     if(part){
       const spec=chips[id];
       return `<article class="panel lx-chip"><a href="#${url}">${ico('circuit',19)}<strong>${esc(name)}</strong>${ico('next')}</a>
       <p>${esc(spec.about)}</p><div>${spec.examples.map((ex,i)=>`<a href="#lab/chip/${id}~${i}">${esc(ex.title)}</a>`).join('')}</div></article>`
     }
     return `<a class="lx-card panel" href="#${url}"><div class="lx-art" style="--tone:${viewNames[k]}">${thumbnail(id)}</div>
       <div class="lx-caption"><strong>${esc(name)}${ico('arrow',18)}</strong><p>${esc(intros[id]||it.desc)}</p></div></a>`
   }).join('')}</div></section>`
  }).join('')||'<div class="panel lx-empty">该分类下没有匹配的实验。</div>'
 }
 tabEl.onclick=e=>{const el=e.target.closest('button');if(!el)return;group=el.dataset.lx;history.replaceState(null,'',group==='all'?'#lab/classic':'#lab/list/'+group);show()};
 input.oninput=show;
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)out.querySelector('a')?.click()};
 show()
}
const findCase=key=>cards.find(g=>g[2].some(o=>o.id===key));
function scene(k){
 const g=findCase(k);if(!g)return null;
 return {category:g[0],group:g[1],list:g[2],...g[2].find(o=>o.id===k),intro:intros[k]}
}
window.LabGuide={pick,caption,scene,catalogue,qPanel,questions,number,parts,first};
})()
