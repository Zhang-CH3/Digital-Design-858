/* 可编辑的组合和时序电路 · 兼容上一版保存的画布 */
(()=>{
'use strict';
const key='858logic.builder.v2', ns='http://www.w3.org/2000/svg';
const kinds={
 in:['输入','IN',0],out:['输出','OUT',1],and:['与门','AND',2],or:['或门','OR',2],not:['非门','NOT',1],
 xor:['异或','XOR',2],nand:['与非','NAND',2],nor:['或非','NOR',2],xnor:['同或','XNOR',2],buf:['缓冲','BUF',1],
 clk:['时钟','CLK'],low:['常量 0','GND'],high:['常量 1','VCC'],lut4:['反馈函数','LUT']
};
const allchips={...COMBO,...SEQ},types={...kinds};
for(const [t,d] of Object.entries(allchips))types[t]=[d.title,t.startsWith('74')?t:t.slice(0,-2).toUpperCase()];
const groups=[['基础',['in','out','clk','low','high','lut4','and','or','not','xor','nand','nor','xnor','buf']],['组合',Object.keys(COMBO)],['时序',['clk','dff','jkff','srff','tff','74X161','74X163','74X194','lut4']]];
const tabs={blank:'空白画布',half:'半加器',full:'全加器',majority:'多数表决器'};
const projectsList=[
 ['我的画布',{blank:'自由搭建 1',work2:'自由搭建 2',work3:'自由搭建 3',copy:'实验副本'}],
 ['移位与反馈',{johnson:'四级扭环计数器',ring:'四级环形计数器',custom:'四级移位计数器设计',shift:'串入并出移位寄存器',dual:'环形与扭环切换'}],
 ['计数与分频',{mod11:'模 11 · 74X163',mod10:'模 10 · 74X161',divide:'JK 二分频',ripple:'四位异步二进制计数器',sync:'四位同步二进制计数器',series:'序列发生器 · 163 + 151'}],
 ['组合逻辑',{half:'半加器',full:'全加器',majority:'多数表决器',decode:'译码器实现逻辑函数',subtract:'四位加减法器',priority:'优先编码与译码',cascade:'4-16 译码器'}],
 ['单元件实验',Object.fromEntries(Object.entries(allchips).map(([t,d])=>['unit'+t,(t.startsWith('74')?t+' · ':'')+d.title]))]
];
const practice=window.buildPractice={...comboPractice,...timePractice};
window.boardGroups=projectsList;
const names=Object.assign({},...projectsList.map(x=>x[1]));
window.buildExamples=Object.entries(names).filter(([k])=>!['blank','work2','work3','copy'].includes(k));
for(const q of BANK)if(Object.hasOwn(practice,q.id)){
 names[q.id]='第 '+q.ch+' 章 · '+(q.kind==='x'?'习题':'例 ')+q.num+'　'+q.title
}
const advice=window.boardNotes={
 johnson:['扭环计数器用末级反相输出 QN 反馈到首级 D。从全零开始，经过 8 个上升沿回到原位，可作八分频或八相节拍发生器。','study/6/4'],
 ring:['仅送入一个 1，Q₃Q₂Q₁Q₀ 依次为 1000、0100、0010、0001。可用于四路轮询、流水灯和四相节拍。','study/6/4'],
 shift:['每个上升沿将 X 移入首级。依次送入 1、0、1、1，4 个上升沿后 Q₃Q₂Q₁Q₀ = 1101。','q/e6-13'],
 dual:['M = 0 时 QD 直接反馈，M = 1 时反相反馈。切换后按新初态复位，环形取 1000，扭环取 0000。','study/6/4'],
 custom:['反馈真值表以 QA QB QC QD 为地址。每个上升沿将 F 移入 QA，其余位向右移。可用 QD 作为串行序列输出。','study/6/4'],
 mod11:['例 4　QD 与 QB 同为 1 时 CLR 拉低。状态 1010 保持一个时钟周期，在下一上升沿清零，模数为 11。','q/e6-4'],
 mod10:['例 5　译码同样取 QD 和 QB。到达 1010 时立即异步清零，稳定状态仅有 0～9。理想波形不显示瞬态 1010。','q/e6-5'],
 divide:['J = K = 1，每个有效沿 Q 翻转一次，周期加倍。触发沿可选上升沿或下降沿。','q/e5-6'],
 ripple:['T 固定为 1，前级 Q 的下降沿触发下一级。各级依次二分频，按 Q₃Q₂Q₁Q₀ 读数。','study/6/4'],
 sync:['四个 T 触发器共用时钟。某位的所有低位都为 1 时，该位在下一个上升沿翻转。','study/6/4'],
 series:['例 11　QA、QB、QC 作地址，从初态起每个时钟周期读一次 Y，序列 10101011 循环出现。序列由 74X151 的 D0～D7 决定。','q/e6-11'],
 decode:['例 7　低有效输出 Y0、Y3、Y6、Y7 接与非门。仅当 CBA 为 0、3、6、7 时，F = 1。','q/e4-7'],
 subtract:['M = 0 计算 A + B。M = 1 时，四个异或门反相 B 并把 C0 置 1，得到 A − B。C4 为 0 表示发生借位。','q/e4-15'],
 priority:['低有效请求由 74X148 选出最高编号，三位编码经反相后送往 74X138。GS 作低有效使能，无请求时所有译码输出都为高。','q/e4-3'],
 cascade:['例 6　N₃ 选择高组或低组，N₂N₁N₀ 选择片内通道。右侧译码器输出 Y0～Y7 对应总编号 8～15。','q/e4-6']
};
const spec=t=>Sim.spec(t),esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const block=t=>!!allchips[t]||t==='lut4',io=t=>['in','out','clk','high','low'].includes(t);
const bin=(v,n=4)=>v.toString(2).padStart(n,'0'),int4=v=>parseInt(bin(v).split('').reverse().join(''),2);
const subs='₀₁₂₃₄₅₆₇₈₉';
const size=n=>block(n.t)?(n.t.endsWith('ff')?79:113):io(n.t)?54:60;
const count=n=>Math.max(spec(n.t).inputs.length,spec(n.t).outputs.length);
const tall=n=>block(n.t)?(count(n)*30+44):io(n.t)?66:78;
const pin=(n,i)=>{
 const o=i<0,j=o?-i-1:i,b=block(n.t);
 return [n.x+(o?size(n):-size(n)),n.y+(b?16+30*(j-(count(n)-1)/2):!o&&spec(n.t).inputs.length===2?(i?16:-16):0)]
};
const outNo=l=>l.o??0;
const ref=(id,i=0)=>id+':'+i;
const activeType=t=>Object.hasOwn(types,t);
const gkey=(n,i)=>ref(n.id,-1-i);
const clocked=g=>g.nodes.some(n=>n.t==='clk'||SEQ[n.t]);

const tasks={
 half:{inputs:2,outputs:2,formula:'S = A ⊕ B　 Cout = A · B',calc:([a,b])=>[a^b,a&b]},
 full:{inputs:3,outputs:2,formula:'S = A ⊕ B ⊕ Cin　 Cout = A · B + (A ⊕ B) · Cin',calc:([a,b,c])=>[a^b^c,(a&b)|((a^b)&c)]},
 majority:{inputs:3,outputs:1,formula:'F = A · B + A · C + B · C',calc:([a,b,c])=>[+(a+b+c>=2)]}
};
const paths={
 undo:'M9 4 4 9l5 5M4 9h10a6 6 0 0 1 0 12h-2',
 redo:'m15 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12h2',
 del:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 clear:'M3 14 14 3l7 7-11 11H9l-6-7ZM8 9l7 7M9 21h12',
 reset:'M3 4v6h6M3.5 10a9 9 0 1 1 1 7',
 zoomIn:'M5 12h14M12 5v14',zoomOut:'M5 12h14',
 fit:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',
 next:'M5 5l11 7-11 7ZM19 5v14',run:'M6 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',
 check:'m4 12 5 5L20 6',warn:'M12 8v5m0 3v.5M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 grid:'M3 4h18v16H3zM3 10h18M3 15h18M10 4v16',arrow:'M4 12h16m-6-6 6 6-6 6',
 help:'M9 9a3 3 0 1 1 5 2c-1 .8-2 1-2 3m0 3v.3M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 cursor:'M4 3l16 8-7 2 5 6-3 2-5-6-2 7Z'
};
const icon=t=>'<svg class="cb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[t]+'"/></svg>';
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const snap=x=>Math.round(x/4)*4;
const inList=g=>g.nodes.filter(n=>n.t==='in'),outList=g=>g.nodes.filter(n=>n.t==='out');
const value=v=>v==null?'?':String(v);
const clone=o=>JSON.parse(JSON.stringify(o));
const classic=name=>{
  const g={nodes:[],links:[],goal:name};
  const add=(t,x,y,v=0,bias=.5)=>g.nodes.push({id:g.nodes.length+1,t,x,y,v,bias});
  const wire=(a,b,i=0)=>g.links.push({a,b,i});
  if(name==='full'){
    add('in',84,76,1,.35); add('in',84,172,0,.72); add('in',84,392,1,.89);
    add('xor',316,124,0,.28); add('and',316,268,0,.18);
    add('xor',556,124); add('and',556,268); add('or',732,336); add('out',876,124); add('out',876,336);
    wire(1,4);wire(1,5);wire(2,4,1);wire(2,5,1);wire(4,6);wire(4,7);wire(3,6,1);wire(3,7,1);
    wire(5,8,1);wire(7,8);wire(6,9);wire(8,10);
  } else if(name==='half'){
    add('in',180,148,1,.32); add('in',180,308,0,.68); add('xor',484,148); add('and',484,308);
    add('out',780,148);add('out',780,308);
    wire(1,3);wire(1,4);wire(2,3,1);wire(2,4,1);wire(3,5);wire(4,6);
  } else if(name==='majority'){
    add('in',88,68,1,.23);add('in',88,228,1,.48);add('in',88,388,0,.8);
    add('and',372,92);add('and',372,228); add('and',372,364);
    add('or',568,160);add('or',728,252);add('out',880,252);
    wire(1,4);wire(1,5);wire(2,4,1);wire(2,6);wire(3,5,1);wire(3,6,1);
    wire(4,7);wire(5,7,1);wire(6,8,1);wire(7,8);wire(8,9);
  }
  return g;
};

// 课本画布按题独立保存。只放置起步元件，参考接线由玩家主动载入。
function exercise(id){
 const meta=practice[id],g={nodes:[],links:[],goal:'blank',probes:[]};
 const plan=Reference.make(id);
 // 起步画布仅复用端口顺序和开关初值。信号相同的输出也各留一盏灯，允许同一节点分支。
 const preset=plan?[
  ...plan.inputs.map(p=>({t:'in',v:plan.graph.nodes.find(n=>n.id===p.id).v})),
  ...meta.parts.filter(p=>!['in','out'].includes(typeof p==='string'?p:p.t)),
  ...plan.outputs.map(()=>'out')
 ]:meta.parts;
 const parts=preset.map((p,i)=>({id:i+1,t:'in',v:0,init:0,edge:'rise',bias:.42,...(typeof p==='string'?{t:p}:clone(p))}));
 const clk=parts.find(n=>n.t==='clk'),inputs=parts.filter(n=>['in','low','high'].includes(n.t)),outputs=parts.filter(n=>n.t==='out');
 if(plan){
  const sw=inputs.filter(n=>n.t==='in');
  if(sw.length===plan.inputs.length)sw.forEach((n,i)=>{if(!n.tag)n.tag=plan.inputs[i].name});
  if(outputs.length===plan.outputs.length)outputs.forEach((n,i)=>{if(!n.tag)n.tag=plan.outputs[i].name});
  for(const n of parts)if(n.tag)n.tag=n.tag.replace(/[<>]/g,c=>c==='<'?'＜':'＞').slice(0,16);
 }
 const middle=parts.filter(n=>!io(n.t));
 const pad=clk?56:26,cols=[];
 const rows=parts.length>28?8:parts.length>15?6:4;
 const maxHeight=rows===8?870:rows===6?650:470;
 function pack(items,per=4){
  let col=null;
  for(const n of items){
    const h=tall(n)+(!block(n.t)?40:25),w=2*size(n)+48;
    if(!col||col.list.length===per||col.h+h>maxHeight||col.big!==block(n.t)){
     col={list:[],h:0,w:0,big:block(n.t)};cols.push(col)
    }
    col.h+=h;col.w=Math.max(w,col.w);col.list.push([n,h]);
  }
 }
 pack(inputs,rows);if(clk&&!inputs.length)cols.push({w:132,h:0,list:[]});
 pack(middle,rows>4?rows-1:middle.length>4?3:2);pack(outputs,rows);
 const width=cols.reduce((w,col)=>w+col.w,0),height=Math.max(456,...cols.map(col=>col.h+pad+18));
 const space=Math.max(0,(960-width)/(cols.length+1));let left=space;
 for(const col of cols){
  let y=(height-pad-col.h)/2+10;
  for(const [n,h] of col.list){
   n.x=Math.round(left+col.w/2);n.y=Math.round(y+h/2);y+=h
  }
  left+=col.w+space
 }
 if(clk){clk.x=72;clk.y=height-35;g.probes.push(ref(clk.id))}
 for(const n of parts){
  if(SEQ[n.t]&&clk&&!meta.noClock)g.links.push({a:clk.id,b:n.id,o:0,i:SEQ[n.t].clock,bus:clk.y});
  // 判题与波形使用同一组具名输出，不能用每片的第一个 Q 端猜位序。
  if((n.t==='out'||(!plan&&SEQ[n.t]))&&g.probes.length<cap.signals)g.probes.push(ref(n.id));
 }
 g.nodes=parts;
 return g
}
function single(t,params){
 const g=initial('unit'+t),n=g.nodes.find(n=>n.t===t),{feedback,...props}=params;
 Object.assign(n,props);
 if(feedback){
   const {o,i,invert}=feedback;
   if(invert){
     const id=g.nodes.length+1;g.nodes.push({id,t:'not',x:830,y:186,v:0,bias:.5});
     g.links.push({a:n.id,o,b:id,i:0},{a:id,o:0,b:n.id,i,track:26})
   }else g.links.push({a:n.id,o,b:n.id,i,track:26})
 }
 return g
}
let pending=null;
function transfer(draft){
 if(!validDraft(draft))return;
 pending=clone(draft);location.hash='build/copy'
}
window.openChipCanvas=(t,params)=>transfer(single(t,params));


function initial(name){
 if(Object.hasOwn(practice,name))return exercise(name);
 if(Object.hasOwn(tabs,name))return {...classic(name),probes:[]};
 const g={nodes:[],links:[],goal:'blank',probes:[]};
 function add(t,x,y,extra={}){
  const n={id:g.nodes.length+1,t,x,y,bias:.45,v:0,init:0,edge:'rise',...extra};
  g.nodes.push(n);return n
 }
 function wire(a,b,i=0,o=0,params={}){g.links.push({a:a.id,b:b.id,i,o,...params})}
 function observe(n,i=0){g.probes.push(ref(n.id,i))}
 const clk=(x=75,y=350)=>{let c=add('clk',x,y);observe(c);return c};
 const output=(x,y,tag)=>add('out',x,y,{tag});
 const input=(x,y,tag,v=0)=>add('in',x,y,{tag,v});
 const probe4=(n,rev=false)=>[0,1,2,3].forEach(i=>observe(n,rev?3-i:i));
 const test194=(x,y,init)=>add('74X194',x,y,{init,set:[0,0,0,0,0,0,0,1,1,0]});
 if(name.startsWith('unit')){
  let t=name.slice(4),seq=SEQ[t],c=seq?clk(160,224):null;
  const n=add(t,seq?570:480,228);if(c)wire(c,n,seq.clock);
  const order={'74X283':[4,3,2,1,0],'74X163':[3,2,1,0,4],'74X161':[3,2,1,0,4],'74X148':[2,1,0,3,4],'74X157':[3,2,1,0]}[t];
  (order||spec(t).outputs.map((_,i)=>i)).forEach(i=>observe(n,i));return g
 }
 if(['ring','johnson','shift','ripple','sync'].includes(name)){
  const ripple=name==='ripple',sync=name==='sync',counter=ripple||sync,y=sync?116:202;
  const c=clk(62,sync?419:360);
  let ns=[];
  for(let j=0;j<4;j++){
   let n=add(counter?'tff':'dff',234+j*201,y,{tag:'Q'+subs[counter?j:3-j],init:+(name==='ring'&&j===0),edge:ripple?'fall':'rise',set:[+counter,0]});
   ns.push(n);
   if(!ripple||!j)wire(c,n,1,0,{bus:c.y,bend:n.x-101});
   if(j&&!sync)wire(ns[j-1],n,ripple?1:0,0,{bend:n.x-99})
  }
  if(ripple||sync)ns.slice().reverse().forEach(n=>observe(n));else ns.forEach(n=>observe(n));
  if(sync){
    const a=add('and',442,270),b=add('and',643,318);
    wire(ns[0],ns[1],0,0,{bend:324});wire(ns[0],a,0,0,{bend:324});wire(ns[1],a,1,0,{track:367});
    wire(a,ns[2],0,0,{bend:546});wire(a,b,0,0,{bend:546});wire(ns[2],b,1,0,{track:367});wire(b,ns[3],0,0,{bend:747})
  }else if(name==='shift'){let x=input(62,85,'X',1);wire(x,ns[0],0,0,{bend:134});observe(x)}
  else if(!ripple)wire(ns[3],ns[0],0,+('johnson'===name),{track:70});
 }else if(name==='custom'||name==='dual'){
   let c=clk(98,378),n=test194(398,227,name==='dual'?1:0);
   wire(c,n,9);probe4(n);
   if(name==='custom'){
    const f=add('lut4',772,217,{mask:0x5555});
    for(let j=0;j<4;j++)wire(n,f,j,j,{bend:541+30*j});
    wire(f,n,4,0,{track:25});observe(f)
   }else{
    const xor=add('xor',772,208);wire(n,xor,0,3);wire(input(603,327,'M'),xor,1);
    wire(xor,n,4,0,{track:25});observe(xor)
   }
 }else if(name==='mod11'||name==='mod10'){
   let c=clk(112,376),n=add(name==='mod11'?'74X163':'74X161',401,217,{set:[0,0,0,0,1,1,1,1,0]}),nand=add('nand',761,177);
   wire(c,n,8);wire(n,nand,0,1,{bend:613});wire(n,nand,1,3,{bend:588});wire(nand,n,7,0,{track:29});probe4(n,true);observe(nand)
 }else if(name==='series'){
   const c=clk(76,390),u=add('74X163',333,224,{set:[0,0,0,0,1,1,1,1,0]}),m=add('74X151',686,224,{set:[0,0,0,0,1,0,1,0,1,0,1,1]});
   wire(c,u,8);[0,1,2].forEach(i=>wire(u,m,i+1,i,{bend:474+30*i}));wire(m,output(890,114,'Z'));[2,1,0].forEach(i=>observe(u,i));observe(m);
 }else if(name==='divide'){
   let c=clk(160,257),j=add('jkff',461,218,{set:[1,1,0]});wire(c,j,2);
   wire(j,output(780,160,'Q'));wire(j,output(780,304,'QN'),0,1);observe(j);observe(j,1)
 }else if(name==='decode'){
   const n=add('74X138',315,229,{set:[1,0,0,0,0,0]});
   ['A','B','C'].forEach((l,i)=>wire(input(80,117+i*125,l),n,3+i,0,{bend:185-i*18}));
   const a=add('and',558,131),b=add('and',558,331),nand=add('nand',728,219);
   wire(n,a,0);wire(n,a,1,3,{bend:465});wire(n,b,0,6,{bend:468});wire(n,b,1,7,{bend:450});
   wire(a,nand);wire(b,nand,1);wire(nand,output(887,219,'F'));observe(nand)
 }else if(name==='subtract'){
   const m=input(79,404,'M'),u=add('74X283',719,224,{set:[1,0,1,0,0,0,0,0,0]});
   for(let j=0;j<4;j++){
    const a=input(78,65+86*j,'B'+subs[j+1],+(j===0||j===1)),b=add('xor',358,a.y+16);
    wire(a,b);wire(m,b,1,0,{bend:203});wire(b,u,4+j,0,{bend:563-j*34})
   }wire(m,u,8,0,{bend:575});observe(u,4);probe4(u,true)
 }else if(name==='priority'){
   const p=add('74X148',176,228,{set:[1,0,1,0,1,1,1,1,0]}),d=add('74X138',765,228,{set:[1,0,0,0,0,0]});
   for(let i=0;i<3;i++){
    const inv=add('not',461,79+i*102);wire(p,inv,0,i,{bend:315+i*26});wire(inv,d,3+i,0,{bend:621-i*25})
   }
   wire(p,d,1,3,{bus:388});observe(p,3);[2,1,0].forEach(i=>observe(p,i))
 }else if(name==='cascade'){
   const a=add('74X138',410,232,{set:[1,0,0,0,0,0]}),b=add('74X138',795,232,{set:[1,0,0,0,0,0]});
   for(let i=0;i<4;i++){
    let n=input(78,[67,147,239,355][i],'N'+subs[3-i]);
    wire(n,a,i?6-i:1,0,{bend:158+i*31});wire(n,b,i?6-i:0,0,{bus:i?452-14*i:36,bend:i?672-i*25:572,branch:158+i*31})
   }
 }
 return g
}

function bodyShape(t){
  const base=t.replace(/^n(?=and|or)/,'').replace('xnor','xor');
  const inv=t==='nand'||t==='nor'||t==='xnor'||t==='not';
  const line=base==='and'?'M-34 -30H1A30 30 0 0 1 1 30H-34Z':
    base==='not'||base==='buf'?'M-29 -30 28 0-29 30Z':'M-34 -30Q13 -32 35 0Q13 32-34 30Q-15 0-34-30Z';
  const ex=base==='xor'?'<path d="M-42 -30Q-23 0-42 30" fill="none"/>':'';
  const circle=inv?'<circle cx="'+(base==='and'?37:base==='not'?34:41)+'" cy="0" r="6"/>':'';
  return '<g class="cb-body"><path d="'+line+'"/>'+ex+circle+'</g>';
}
function smallGate(t){
  const o=t==='in'?'<rect x="-38" y="-21" width="68" height="42" rx="21"/><circle cx="9" r="10" fill="currentColor"/><path d="M30 0h24"/>':
    t==='out'?'<path d="M-54 0h30"/><circle r="24"/><circle r="10" fill="currentColor"/>':
    '<path d="'+(kinds[t][2]===2?'M-54 -16h33M-54 16h33':'M-54 0h30')+'M24 0h30"/>'+bodyShape(t);
  return '<svg class="cb-mini" viewBox="-60 -40 120 80" aria-hidden="true" stroke="currentColor" stroke-width="5" stroke-linejoin="round" fill="white">'+o+'</svg>';
}
function wirePath(points){
  let d='M'+points[0].join(',');
  const approach=(p,to,r)=>p.map((x,i)=>x+Math.sign(to[i]-x)*r);
  for(let i=1;i<points.length-1;i++){
    const p=points[i],a=points[i-1],b=points[i+1];
    const r=Math.min(7,(Math.abs(a[0]-p[0])+Math.abs(a[1]-p[1]))/2,(Math.abs(b[0]-p[0])+Math.abs(b[1]-p[1]))/2);
    d+='L'+approach(p,a,r).join(',')+'Q'+p.join(',')+' '+approach(p,b,r).join(',');
  }
  return d+'L'+points[points.length-1].join(',');
}

// 对旧版画布也做严格校验。任何不认识的字段都不参与渲染，避免隐含的嵌套数据留在撤销栈。
const cap={nodes:96,links:512,signals:20,samples:256,table:4096,store:2097152,history:1048576};
const fields=(obj,allowed)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>allowed.includes(k));
function validDraft(g){
 if(!fields(g,['nodes','links','probes','goal','binding','target'])||typeof g.goal!=='string'||!Object.hasOwn(tabs,g.goal)||!Array.isArray(g.nodes)||!Array.isArray(g.links)||g.nodes.length>cap.nodes||g.links.length>cap.links)return false;
 if(g.target!==undefined&&(typeof g.target!=='string'||!Object.hasOwn(practice,g.target)))return false;
 if(g.binding!==undefined){
   if(!fields(g.binding,['inputs','outputs']))return false;
   for(const list of [g.binding.inputs,g.binding.outputs]){
    if(!Array.isArray(list)||list.length>96||list.some(k=>typeof k!=='string'||k!==''&&!/^[1-9]\d{0,8}:-?\d{1,2}$/.test(k)))return false;
   }
 }
 const lookup=new Map();
 for(const n of g.nodes){
   if(!fields(n,['id','t','v','bias','x','y','edge','set','init','mask','tag'])||typeof n.t!=='string'||!activeType(n.t)||!Number.isSafeInteger(n.id)||n.id<1||n.id>1e8||lookup.has(n.id))return false;
   if(![0,1].includes(n.v)||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.y<0||n.x>3200||n.y>2400)return false;
   const d=spec(n.t);lookup.set(n.id,d);
   if(n.set!==undefined&&(!Array.isArray(n.set)||n.set.length!==d.inputs.length||n.set.some(v=>![null,0,1].includes(v))))return false;
   if(n.init!==undefined&&(!Number.isInteger(n.init)||n.init<0||n.init>(d.edge?1:15)))return false;
   if(n.mask!==undefined&&(!Number.isInteger(n.mask)||n.mask<0||n.mask>65535))return false;
   if(n.tag!==undefined&&(typeof n.tag!=='string'||n.tag.length>16||/[<>\u0000-\u001f]/.test(n.tag)))return false;
   if(n.edge!==undefined&&!['rise','fall'].includes(n.edge))return false;
   if(n.bias!==undefined&&(!Number.isFinite(n.bias)||n.bias<0||n.bias>1))return false
 }
 for(const l of g.links){
   if(!fields(l,['a','b','i','o','track','bend','bus','branch'])||!lookup.has(l.a)||!lookup.has(l.b)||!Number.isInteger(l.i)||l.o!==undefined&&!Number.isInteger(l.o))return false;
   for(const k of ['track','bend','bus','branch'])if(l[k]!==undefined&&(!Number.isFinite(l[k])||Math.abs(l[k])>4000))return false
 }
 if(g.probes!==undefined){
   if(!Array.isArray(g.probes)||g.probes.length>cap.signals||new Set(g.probes).size!==g.probes.length)return false;
   for(const r of g.probes){
    if(typeof r!=='string'||!/^[1-9]\d{0,8}:-?\d{1,2}$/.test(r))return false;
    const [id,i]=r.split(':').map(Number),d=lookup.get(id);
    if(!d||r!==ref(id,i)||i< -d.inputs.length||i>=Math.max(1,d.outputs.length))return false
   }
 }
 const e=Sim.create(g);return !e.invalid&&!e.loop
}
window.validateProjects=data=>{
 try{
   if(!fields(data,['mode','projects'])||typeof data.mode!=='string'||!Object.hasOwn(names,data.mode)||!fields(data.projects,Object.keys(names))||!Object.hasOwn(data.projects,data.mode))return false;
   return Object.values(data.projects).every(validDraft)&&JSON.stringify(data).length<=cap.store
 }catch{return false}
};
// 保存失败时仍允许本次会话继续搭建、切换页面、导出记录。遇到损坏或被其他标签改写的原始数据时保留原件。
let sessionStore=null,unsaved=false,storedRaw,storeProblem='';
window.readCircuitStore=()=>sessionStore;
window.hasTemporaryCircuit=()=>unsaved;
window.replaceCircuitStore=data=>{
 sessionStore=data;
 try{storedRaw=localStorage.getItem(key);unsaved=storedRaw!==JSON.stringify(data)}catch{unsaved=true}
 storeProblem=unsaved?'仅本次会话有效，请导出记录。':''
};
function restoreStore(){
 if(unsaved&&sessionStore)return sessionStore;
 let raw;
 try{raw=localStorage.getItem(key)}catch{storeProblem='浏览器禁用了保存，请导出记录。';return sessionStore||{}}
 storedRaw=raw?.length>cap.store?undefined:raw;
 let data;
 try{
  if(raw==null){storeProblem='';return {}}
  if(raw.length>cap.store)throw Error();
  data=window.parseCircuitData(raw);
  if(window.validateProjects(data)){storeProblem='';return data}
  throw Error()
 }catch{
  storeProblem='原存档异常，已保留原件。请导出当前记录，再用完整备份恢复。';
  const recovered={projects:{}};
  if(data&&typeof data==='object')try{
   if(typeof data?.mode==='string')recovered.mode=data.mode;
   for(const name in names)try{const g=data?.projects?.[name];if(validDraft(g))recovered.projects[name]=g}catch{}
  }catch{}
  return recovered
 }
}
function persist(data){
 sessionStore=data;
 if(storeProblem){unsaved=true;return false}
 try{
   const s=JSON.stringify(data);
   if(s.length>cap.store)throw Error();
   const other=localStorage.getItem(key);
   if(other!==storedRaw&&other!==s){
     storeProblem='画布已在其他窗口修改。为防覆盖，请先导出本窗口记录。';
     unsaved=true;return false
   }
   if(s!==other)localStorage.setItem(key,s);
   storedRaw=s;unsaved=false;return true
 }catch{
   unsaved=true;storeProblem='浏览器存储不可用或空间不足。请从复习记录导出备份。';return false
 }
}


function compile(g){
 const sim=Sim.create(g),src={},byId={},labels={},num={},expr={},parts=[],ins=inList(g),outs=outList(g);
 let open=0;
 for(const n of g.nodes){
  const t=n.t,k=num[t]=(num[t]||0)+1;
  src[n.id]=spec(t).inputs.map(()=>null);byId[n.id]=n;
  labels[n.id]=n.tag||(t==='in'?(g.goal==='full'&&k===3?'Cin':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[k-1]||'X'+k):t==='out'?(['half','full'].includes(g.goal)?['S','Cout'][k-1]:null)||(ins.length>5?'Y'+(k-1):'FGHIJKLMNOPQRSTUVWXYZ'[k-1]||'Y'+k):t==='clk'?'CLK'+(k===1?'':k):t.startsWith('74')?'U'+(1+g.nodes.filter(j=>j.t.startsWith('74')).indexOf(n))+'·'+t:types[t][1]+k)
 }
 for(const l of g.links)src[l.b][l.i]=l;
 function formula(n){
  if(Object.hasOwn(expr,n.id))return expr[n.id];
  if(block(n.t))return labels[n.id];
  let [a,b]=src[n.id].map(l=>l?(block(byId[l.a].t)?labels[l.a]+'.'+spec(byId[l.a].t).outputs[outNo(l)]:formula(byId[l.a])):'?');
  let text=({in:labels[n.id],high:'1',low:'0',out:a,not:'¬'+a,buf:a,and:'('+a+' · '+b+')',or:'('+a+' + '+b+')',xor:'('+a+' ⊕ '+b+')',nand:'¬('+a+' · '+b+')',nor:'¬('+a+' + '+b+')',xnor:'¬('+a+' ⊕ '+b+')'})[n.t]||labels[n.id];
  if(text.length>90&&n.t!=='out'){parts.push(labels[n.id]+' = '+text);text=labels[n.id]}
  return expr[n.id]=text
 }
 if(!sim.loop&&!sim.invalid)for(const n of g.nodes){formula(n);open+=sim.inputs[n.id].filter(x=>x==null).length}
 return {sim,src,byId,labels,ins,outs,open,expr,parts,clocks:g.nodes.filter(n=>n.t==='clk'),timed:clocked(g),evaluate:bits=>Object.fromEntries(Object.entries(sim.evaluate(bits)).map(([k,v])=>[k,v[0]]))}
}
function pathSet(g,c){
 const lines=[],trunks=new Map(),joints=new Map(),buses=new Map(),marks={};
 for(const [i,l] of g.links.entries()){
   const a=c.byId[l.a],b=c.byId[l.b],p=pin(a,-1-outNo(l)),q=pin(b,l.i),key=ref(l.a,outNo(l));
   const [x,y]=p,[u,v]=q,dx=u-x;
   const sharedClock=a.t==='clk'&&spec(b.t).clock===l.i&&l.bend==null&&l.track==null&&dx>24&&g.links.filter(l=>l.a===a.id).length>1;
   if(l.bus!=null||sharedClock){
     const h=l.bus??y,tx=l.bend??u-15,origin=l.branch??x+12;
     lines.push(wirePath(y===h?[p,[tx,h],[tx,v],q]:[p,[origin,y],[origin,h],[tx,h],[tx,v],q]));
     if(l.branch!=null){
      const sibling=g.links.find(w=>w!==l&&w.a===l.a&&outNo(w)===outNo(l)&&w.bend===origin);
      if(sibling){
       const vy=pin(c.byId[sibling.b],sibling.i)[1];
       (marks[key]??=[]).push([origin,[h,y,vy].sort((a,b)=>a-b)[1]])
      }
     }
     if(!buses.has(key))buses.set(key,[]);buses.get(key).push([tx,h,y===h?x:origin]);continue
   }
   if(l.track!=null||dx<11){
     const offset=l.track==null?outNo(l)%6:0,top=Math.min(a.y-tall(a)/2,b.y-tall(b)/2);
     const h=l.track??(top>22+9*offset?top-14-9*offset:Math.max(8,top-7-offset*2));
     const sx=l.branch??x+12+offset*9,ex=l.track!=null&&l.bend!=null?l.bend:u-15-offset*9;
     lines.push(wirePath([p,[sx,y],[sx,h],[ex,h],[ex,v],q]));continue
   }
   const mid=l.bend??(x+Math.max(8,Math.min(dx-8,Math.round(dx*(a.bias??.5)+(outNo(l)%5-1)*5))));
   const trunk=trunks.get(key)??mid;trunks.set(key,trunk);
   const tx=l.bend??trunk;
   lines.push(wirePath([p,[tx,y],[tx,v],q]));
   const tie=key+'/'+tx;
   if(!joints.has(tie))joints.set(tie,{key,x:tx,ys:[y]});joints.get(tie).ys.push(v)
 }
 for(const {key,x,ys} of joints.values()){
   if(ys.length>2&&ys.slice(1).includes(ys[0])&&ys.some(y=>y!==ys[0]))(marks[key]??=[]).push([x,ys[0]]);
   if(ys.length>2)for(const y of [...new Set(ys)].sort((a,b)=>a-b).slice(1,-1))(marks[key]??=[]).push([x,y])
 }
 for(const [key,vals] of buses)for(const [tx,h,orig]of vals)if(vals.some(([x])=>(x-tx)*(tx-orig)>0))(marks[key]??=[]).push([tx,h]);
 return {lines,marks}
}
function choices(list,val){return list.map(([id,t])=>`<option value="${esc(id)}" ${String(id)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}
const menu=(list,v)=>list.map(([lab,entries])=>`<optgroup label="${lab}">${choices(Object.entries(entries),v)}</optgroup>`).join('');
const extraIcon=(name,px=16)=>window.ic(name,px);
function mini(t){
 if(['in','out','not','and','or','xor','xnor','nand','nor','buf'].includes(t))return smallGate(t);
 if(t==='clk')return '<svg class="cb-mini" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2.2"><path class="wave-left" d="M2 6V21"/><path class="wave-zero" d="M2 21H38"/><path d="M2 21H7V6H16V21H25V6H34V21H38"/></svg>';
 if(t==='high'||t==='low')return '<b class="cb-logic">'+(t==='high'?'1':'0')+'</b>';
 return '<b class="cb-partid">'+types[t][1]+'</b>'
}
const defined=(n,i)=>n.set&&i<n.set.length?n.set[i]:spec(n.t).defaults[i];
function settings(n){return spec(n.t).defaults.map((_,i)=>defined(n,i))}
const stateOpts=(n)=>choices(Array.from({length:n.t.startsWith('74')?16:2},(_,i)=>[n.t==='74X194'?int4(i):i,n.t.startsWith('74')?bin(i):i]),n.init??0);
const edgeOpts=n=>choices([['rise','上升沿 ↑'],['fall','下降沿 ↓']],n.edge||'rise');
function componentName(t){return (t.startsWith('74')?t+'　':'')+spec(t).title}
window.mountBuilder=function(container,preset='',options={}){
 const preview=!!options.preview;
 const exerciseFor=name=>Object.hasOwn(practice,name)?practice[name]:null;
 const root=document.createElement('section');root.className=preview?'builder lx-player':'builder';container.replaceChildren(root);
 const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
 let stored=preview?{}:restoreStore();
 let mode=Object.hasOwn(names,preset)?preset:Object.hasOwn(names,stored.mode)?stored.mode:'blank';
 const projects={},history={},future={};
 for(const name in names){
  history[name]=[];future[name]=[];
  if(stored.projects?.[name])projects[name]=stored.projects[name]
 }
 const project=k=>{const g=projects[k]??=initial(k);g.probes??=[];return g};
 let graph=project(mode),selected=null,start=null,drag=null,clock=0,zoom=1,blocked=false,message='',wirePreview=null;
 let c,vs,rows=[],cursor=0,W=960,H=456,palette=clocked(graph)?2:0,probing=false,stamps=[],sample=0,scopeSource='all',focusTrace=null;
 let manualType='74X148',marking=null,currentTarget='';
 stored=null;
 const save=()=>{projects[mode]=graph;if(preview)return;blocked=!persist({mode,projects})};
 const cmd=(id,label,visible=false)=>'<button type="button" class="cb-action" data-cmd="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(id)+(visible?'<span>'+label+'</span>':'')+'</button>';
 const btnx=(action,label,symbol='',style='')=>`<button type="button" data-action="${action}" class="cb-btn ${style}">${symbol?extraIcon(symbol):''}${label}</button>`;
 const clocks=`<div class="cb-clockbar"><select class="cb-selectclock" aria-label="选择时钟"></select><span class="cb-tick"><span class="cb-count"></span><span class="cb-edge"></span></span>${btnx('resetClock','复位','reset')}${btnx('edge','半周期')}${btnx('pulse','单脉冲','step')}${btnx('auto','自动播放','play','cb-solid')}<span class="cb-rate clock-rate"></span></div>`;
 root.innerHTML=`<section class="cb-panel">
 <div class="cb-top"><div class="cb-tools cb-projects"><button class="cb-project" aria-label="选择画布、课本例题与习题" aria-haspopup="dialog" data-action="choose">${extraIcon('list',17)}<span></span>${extraIcon('down',15)}</button>${btnx('bookpick','课本选题','book')}${btnx('manual','元件手册','circuit')}${btnx('diagnose','检查电路','light')}${btnx('pickjudge','选题判分','check')}</div>
 <div class="cb-tools">${cmd('undo','撤销 (Ctrl+Z)')}${cmd('redo','重做 (Ctrl+Y)')}<i></i>${cmd('del','删除',true)}${cmd('clear','清空',true)}${cmd('reset','还原示例',true)}</div></div>
 <div class="cb-question" hidden></div>
 <div class="cb-report" hidden aria-live="polite"></div>
 <div class="cb-work"><aside class="cb-shelf"><div class="cb-hrow"><strong>元件库</strong><span>点击或拖入</span></div><div class="cb-cat">${groups.map(([t],i)=>`<button data-cat="${i}">${t}</button>`).join('')}</div><div class="cb-palette"></div></aside>
 <section class="cb-stage"><div class="cb-strip">${clocks}<div class="cb-scan" hidden>${btnx('scan','下一组','step')}${btnx('scanAuto','自动遍历','play','cb-solid')}<span class="cb-rate step-rate"></span><span class="cb-scan-label"></span></div><div class="cb-key"><span>高电平 1</span><span>低电平 0</span><span>未定 ?</span></div>
 <div class="cb-right"><button type="button" data-action="pan" class="cb-btn cb-touch-pan" aria-pressed="false" title="平移画布，滑过元件时也能滚动">平移</button>${btnx('probe','选取节点','wave')}<div class="cb-zoom">${cmd('zoomOut','缩小')}${cmd('fit','适应画布')}${cmd('zoomIn','放大')}</div></div></div>
 <div class="cb-viewport"><svg class="cb-board" xmlns="${ns}" viewBox="0 0 960 456" role="group" aria-label="电路画布，拖动元件并连接引脚"></svg></div>
 <div class="cb-selection"></div></section></div>
 <div class="cb-info"><span class="cb-note" role="status"></span><span class="cb-saved"></span></div></section>
 <section class="cb-panel cb-scope"><div class="cb-top"><div class="cb-title">${extraIcon('wave',20)}节点波形 <span class="cb-word"></span></div><div class="cb-tools"><div class="cb-scope-actions">${btnx('tracePulse','单脉冲','step')}${btnx('traceAuto','自动播放','play')}</div><select class="cb-picker" aria-label="添加观察信号"></select>${btnx('clearTrace','清除记录','reset')}${btnx('dropTrace','移除全部')}</div></div>

 <div class="cb-plot"><div class="cb-zero" hidden>「选取节点」可从引脚或导线上取样。</div><div class="cb-leg"></div><svg preserveAspectRatio="none" width="100%" aria-label="节点波形"></svg></div>
 <div class="cb-tracebar" hidden>
   <div class="cb-scopefoot" title="每个时钟沿或手动电平变化记一格，保留最近 256 次。读数按观察顺序排列，略去时钟源。">
    <span></span><div><input type="range" min="0" step="1" aria-label="回看采样">${btnx('latest','最新')}</div>
   </div>
   <div class="cb-span" role="group" aria-label="波形显示范围">
    <span>显示 <b></b> 格</span>
    <button type="button" data-span="-1" aria-label="少显示一个采样" title="少显示一个采样">−</button>
    <input type="range" step="1" aria-label="波形显示采样数">
    <button type="button" data-span="1" aria-label="多显示一个采样" title="多显示一个采样">+</button>
    <button type="button" data-span="0" aria-label="恢复默认显示范围">默认</button>
   </div>
 </div></section>
 <section class="cb-panel cb-test"><div class="cb-top"><div class="cb-title">${icon('grid')}真值表 <span class="cb-score"></span></div><div class="cb-tools"><label>验证目标 <select class="cb-goal">${choices(Object.entries({...tabs,blank:'仅观察'}),graph.goal)}</select></label><i></i>${cmd('next','下一组',true)}${cmd('run','自动测试',true)}</div></div>
 <div class="cb-details"><div class="cb-table"></div><div class="cb-math"></div></div></section>
 <dialog class="cb-handbook"></dialog><dialog class="tree-box" aria-label="选择画布"></dialog>`;
 const board=$('.cb-board'),port=$('.cb-viewport'),goal=$('.cb-goal'),btn=id=>$('[data-cmd="'+id+'"]'),act=id=>$('[data-action="'+id+'"]'),modal=$('dialog'),bar=$('.cb-clockbar');
 const events=new AbortController(),on=(el,type,fn,options={})=>el.addEventListener(type,fn,{signal:events.signal,...options});
 const chooser=$('.tree-box'),question=$('.cb-question');
 // 留白只影响可视区域，不改动电路、芯片或引脚的坐标系。
 const world=preview?null:document.createElement('div');
 let padX=0,padY=0,parkedFocus=null;
 if(world){
   world.className='cb-world';port.classList.add('cb-navigate');
   port.append(world);world.append(board);
   port.title='双指缩放和平移，Ctrl + 滚轮定点缩放，按住鼠标中键拖动画布';
 }
 let running='',scan=[],scanLabel='';
 const rate=mountRate($('.clock-rate'),'step',()=>{if(running==='clock')schedule(false)});
 const steps=mountRate($('.step-rate'),'step',()=>{if(running==='scan'||running==='table')startScan(running,false)});
 function shelf(){
   $$('.cb-cat button').forEach((el,i)=>el.setAttribute('aria-pressed',i===palette));
   $('.cb-palette').innerHTML=groups[palette][1].map(t=>`<button type="button" data-add="${t}" title="添加 ${esc(componentName(t))}" class="${t.startsWith('74')?'cb-widepart':''}">${mini(t)}<span>${esc(t.startsWith('74')?({'74X148':'优先编码器','74X138':'3-8 译码器','74X139':'双 2-4 译码器','74X151':'八选一','74X153':'双四选一','74X157':'四路二选一','74X85':'数值比较器','74X283':'先行进位加法器','74X161':'异步清零计数器','74X163':'同步清零计数器','74X194':'双向移位寄存器'})[t]:block(t)&&t!=='lut4'?'触发器':types[t][0])}</span></button>`).join('')
 }
 function stop(){
  clearInterval(clock);clock=0;running='';
  act('scanAuto').innerHTML=extraIcon('play')+'自动遍历';btn('run').innerHTML=icon('run')+'<span>自动测试</span>';btn('run').setAttribute('aria-label','自动测试');btn('run').title='自动测试';
  act('traceAuto').innerHTML=act('auto').innerHTML=extraIcon('play')+'自动播放'
 }
 function pan(on){
   port.classList.toggle('cb-panning',on);
   const el=act('pan');
   el.setAttribute('aria-pressed',String(on));
   el.textContent=on?'结束平移':'平移';
 }
 function resetSelection(){selected=null;start=null;message=''}
 // 撤销、重做共享总量上限。按修改时间淘汰最老快照，不保留已淘汰的画布对象。
 let order=0;
 function remember(stack,data){
   const text=JSON.stringify(data);
   stack[mode].push({text,time:++order});
   if(stack[mode].length>80)stack[mode].shift();
   const stacks=[...Object.values(history),...Object.values(future)];
   let total=stacks.reduce((sum,a)=>sum+a.reduce((n,e)=>n+e.text.length,0),0);
   while(total>cap.history){
     let oldest=null;
     for(const a of stacks)if(a.length&&(!oldest||a[0].time<oldest[0].time))oldest=a;
     if(!oldest)break;
     total-=oldest.shift().text.length
   }
 }
 function checkpoint(previous){
   future[mode]=[];remember(history,previous||graph);stop();resetSelection()
 }
 function restore(a,b){
   if(!a[mode].length)return;
   stop();resetSelection();
   const snapshot=a[mode].pop();
   remember(b,graph);graph=JSON.parse(snapshot.text);redraw()
 }
 function shade(v){return v==null?'cb-unknown':v?'cb-high':'cb-low'}
 function currents(){vs=Object.fromEntries(Object.entries(c.sim.values).map(([k,v])=>[k,v[0]]))}
 function read(id,i){return i<0?c.sim.inputs[id]?.[-i-1]:c.sim.values[id]?.[i]}
 function labelOf(r){
   let [id,o]=r.split(':').map(Number),n=c.byId[id];
   if(!n)return '';
   const s=spec(n.t),name=c.labels[id].split('·')[0];
   return name+(o<0?' · '+s.inputs[-o-1]:block(n.t)?' · '+s.outputs[o]:'')
 }
 function wire(l,i,d){
   const sel=selected?.link===i,v=read(l.a,outNo(l));
   return `<g data-link="${i}" class="cb-wire ${shade(v)} ${sel?'cb-selected':''}"><title>${esc(labelOf(ref(l.a,outNo(l))))} → ${esc(labelOf(ref(l.b,-1-l.i)))}，电平 ${value(v)}</title><path class="cb-main" d="${d}"/><path class="cb-hit" d="${d}"/></g>`
 }
 function node(n){
   const {id,t,x,y}=n,active=selected?.id===id,label=esc(c.labels[id]),val=vs[id],sz=size(n),h=tall(n),d=spec(t),isBlock=block(t);
   const lead=(s,v)=>'<path class="cb-lead '+shade(v)+'" d="'+s+'"/>';
   let content=`<rect class="cb-select" x="${-sz+7}" y="${-h/2-4}" width="${2*sz-14}" height="${h+8}" rx="12"/>`;
   const portMarkup=(i,v,key)=>{
     const [px,py]=pin(n,i),pinActive=start&&start.id===id&&start.i===i,watched=graph.probes.includes(gkey(n,i));
     return `<g data-pin="${i}" class="cb-port ${shade(v)} ${pinActive?'cb-attached':''}" transform="translate(${px-x} ${py-y})" role="button" tabindex="0" aria-label="${label} ${i<0?'输出':'输入'} ${esc(key)}"><title>${esc(key)} = ${value(v)} · ${probing?'点击切换波形':'点此连线'}</title><circle r="13" class="cb-touch"/>${watched?'<circle r="10" class="cb-watch"/>':''}<circle r="6.25" class="cb-ring"/><circle r="3" class="cb-center"/></g>`
   };
   if(isBlock){
     const a=sz-25,low=d.low||[],head=n.tag?types[t][1]+' · '+label:label;
     content+=`<rect x="${-a}" y="${-h/2}" width="${a*2}" height="${h}" rx="11" class="cb-iccase"/><path class="cb-cap" d="M${-a} ${-h/2+32}v-21q0-11 11-11h${a*2-22}q11 0 11 11v21z"/><text y="${-h/2+21}" class="cb-icname">${head}${d.edge?n.edge==='fall'?' ↓':' ↑':''}</text>`;
     for(const out of [false,true]){
      const side=out?1:-1;
      (out?d.outputs:d.inputs).forEach((k,j)=>{
       const index=out?-1-j:j,dy=pin(n,index)[1]-y,v=(out?c.sim.values:c.sim.inputs)[id][j],isLow=low.includes(k),isClock=!out&&d.clock===j,
       mutable=!out&&!c.src[id][j],x0=side*(a-21);
       content+=lead(`M${side*sz} ${dy}H${side*a}`,v);
       if(isLow||isClock&&n.edge==='fall'||out&&k==='QN')content+=`<circle cx="${side*(a+5)}" cy="${dy}" r="4.5" fill="white" stroke="#666c93" stroke-width="1.7"/>`;
       if(isClock)content+=`<path d="M${-a} ${dy-6}l8 6-8 6" fill="none" stroke="#686894" stroke-width="1.7"/>`;
       content+=`<g transform="translate(${side*a} ${dy})" class="cb-bit ${shade(v)} ${mutable?'cb-live':''}" data-bit="${index}"><title>${esc(k)}${isLow?'（低有效）':''} = ${value(v)} · ${mutable?'点击改变电平':out?'点击观察波形':'由导线驱动'}</title><rect x="${out?-(a-2):2}" y="-14" width="${a-4}" height="28" fill="transparent"/><rect class="cb-val" x="${-side*18-10}" y="-10" rx="5" width="20" height="20"/><text class="cb-bitval" x="${-side*18}" y="5">${value(v)}</text><text class="cb-sockname" style="text-anchor:${out?'end':'start'}" x="${-side*32}" y="5">${esc(k)}</text></g>`;
       content+=portMarkup(index,v,k)
      })
     }
   }else{
    if(t!=='out')content+=lead('M'+(io(t)?40:27)+' 0H'+sz,val);
    d.inputs.forEach((k,i)=>{let dy=pin(n,i)[1]-n.y;content+=lead('M-'+sz+' '+dy+'H-'+(io(t)?40:24),c.sim.inputs[id][i])});
    if(io(t)){
      content+='<rect x="-42" y="-24" width="84" height="48" rx="11" class="cb-chip"/>';
      if(t==='in')content+='<g class="cb-switch"><rect x="-29" y="-13" width="58" height="26" rx="13"/><circle cx="'+(val?16:-16)+'" r="9"/><text x="'+(val?-11:11)+'" y="5">'+val+'</text></g>';
      else if(t==='clk')content+=`<path class="wave-left" d="M-30 -8V8"/><path class="wave-zero" d="M-30 8H14"/><path d="M-30 8h5V-8h12V8h12V-8H9V8h5" fill="none" stroke="currentColor" stroke-width="2.6"/><text class="cb-level" x="26" y="7">${value(val)}</text>`;
      else content+='<circle class="cb-light" cx="-15" r="7"/><text class="cb-level" x="13" y="7">'+value(val)+'</text>'
    }else content+=bodyShape(t);
    content+='<text class="cb-label" y="'+(io(t)?-34:-42)+'">'+label+'</text>';
    if(t!=='out')content+=portMarkup(-1,val,d.outputs[0]);
    d.inputs.forEach((k,i)=>{content+=portMarkup(i,c.sim.inputs[id][i],k)})
   }
   if(marking&&t!=='out')d.outputs.forEach((s,o)=>{
     const alias=marking.alias(ref(id,o));if(!alias||alias===s)return;
     const [px,py]=pin(n,-o-1);
     content+=`<text class="jg-label" x="${px-x+9}" y="${py-y-8}" style="text-anchor:start">${esc(alias.length>13?alias.slice(0,12)+'…':alias)}</text>`
   });
   return `<g class="cb-node cb-${t} ${shade(val)} ${active?'cb-selected':''}" transform="translate(${x} ${y})" data-node="${id}" role="button" tabindex="0" aria-label="${label} ${esc(d.title)}"><title>${label} · ${esc(d.title)}</title>${content}</g>`
 }
 // 高频播放沿用已有 SVG 元素。只改电平变化的引脚和连线，避免反复分配整块画布。
 let live=null;
 function livePaint(){
   $('.cb-report').hidden=true;
   if(board.querySelector('.cb-attached,.cb-selected')&&!selected&&!start){paint();return}
   if(!live){
    const nodes=Array.from(board.querySelectorAll('[data-node]'),el=>{
      const id=+el.dataset.node,n=c.byId[id],d=spec(n.t);
      const leads=el.querySelectorAll('.cb-lead'),isChip=block(n.t);
      const ports=Array.from(el.querySelectorAll('[data-pin]'),(p,j)=>{
       const k=+p.dataset.pin,o=k<0,i=o?-1-k:k,bit=isChip?el.querySelector('[data-bit="'+k+'"]'):null;
       return {p,o,i,key:o?d.outputs[i]:d.inputs[i],title:p.firstElementChild,lead:leads[j],
        bit,text:bit?.querySelector('.cb-bitval'),last:undefined}
      });
      return {id,el,ports,level:el.querySelector('.cb-level'),sw:el.querySelector('.cb-switch'),last:undefined}
    });
    const wires=Array.from(board.querySelectorAll('[data-link]'),el=>{
     const l=graph.links[+el.dataset.link];
     return {el,l,label:labelOf(ref(l.a,outNo(l)))+' → '+labelOf(ref(l.b,-l.i-1))+'，电平 ',last:undefined}
    });
    live={nodes,wires}
   }
   const tint=(el,v)=>{
    if(!el||el.classList.contains(shade(v)))return;
    el.classList.remove('cb-high','cb-low','cb-unknown');el.classList.add(shade(v))
   };
   for(const item of live.nodes){
    const {id,el,ports,sw,level}=item,x=vs[id];
    if(item.last!==x){
      tint(el,x);if(level)level.textContent=value(x);
      if(sw){sw.children[1].setAttribute('cx',x?16:-16);sw.children[2].setAttribute('x',x?-11:11);sw.children[2].textContent=x}
      item.last=x
    }
    for(const term of ports){
      const {o,i,p,key,title,lead,bit,text}=term;
      const x=(o?c.sim.values:c.sim.inputs)[id][i];
      if(x===term.last)continue;
      term.last=x;tint(p,x);tint(lead,x);tint(bit,x);
      title.textContent=key+' = '+value(x)+' · '+(probing?'点击切换波形':'点此连线');
      if(text){text.textContent=value(x);const t=bit.firstElementChild;t.textContent=t.textContent.replace(/= [01?]/,'= '+value(x))}
    }
   }
   for(const wire of live.wires){
     const {el,l}=wire,x=read(l.a,outNo(l));
     if(wire.last===x)continue;
     wire.last=x;tint(el,x);tint(el.parentElement,x);el.firstElementChild.textContent=wire.label+value(x)
   }
 }


 function paint(){
   $('.cb-report').hidden=true;
   live=null;
   const {lines,marks}=pathSet(graph,c),groups=new Map();
   graph.links.forEach((l,i)=>{let k=ref(l.a,outNo(l));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)});
   const assembled=Array.from(groups,([a,ids])=>
      '<g class="'+shade(read(...a.split(':').map(Number)))+'">'+ids.map(i=>'<path class="cb-under" d="'+lines[i]+'"/>').join('')+
      ids.map(i=>wire(graph.links[i],i,lines[i])).join('')+
      (marks[a]||[]).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" class="cb-joint" r="4"/>').join('')+'</g>'
   ).join('');
   board.innerHTML=(graph.nodes.length?'':'<text class="cb-empty" x="480" y="202">空白画布</text><text class="cb-empty-hint" x="480" y="242">时序电路的时钟输出接 CLK</text>')+
     assembled+graph.nodes.map(node).join('')+'<path class="cb-preview" d=""/>';
   wirePreview=$('.cb-preview')
 }


 let pool={},pins=[],indices=new Map(),pickerKey='';
 function prepareSignals(){
  pool={};pickerKey='';
  for(const n of graph.nodes){
    const d=spec(n.t);
    (n.t==='out'?['F']:d.outputs).forEach((_,i)=>pool[ref(n.id,i)]=labelOf(ref(n.id,i)))
  }
  for(const n of graph.nodes)spec(n.t).inputs.forEach((_,i)=>pool[ref(n.id,-i-1)]=labelOf(ref(n.id,-i-1)));
  if(marking)for(const k in pool){
    const alias=marking.alias(k);if(alias)pool[k]=alias+' · '+pool[k]
  }
  graph.probes=graph.probes.filter(x=>Object.hasOwn(pool,x));
  indices=new Map(Object.keys(pool).map((r,i)=>[r,i]));
  pins=Array.from(indices.keys(),r=>r.split(':').map(Number));
  c.axes=Sim.clockAxes(graph).map((axis,i)=>({...axis,i,key:ref(axis.id,axis.pin),level:axis.fall?0:1}));
  const list=c.clocks.map(n=>[n.id,c.labels[n.id]]);
  if(!list.some(([id])=>id==scopeSource))scopeSource='all';
  $('.cb-selectclock').innerHTML=choices([['all','全部时钟'],...list],scopeSource);
  $('.cb-selectclock').hidden=list.length<2;
  $('.cb-scope-actions').hidden=bar.hidden=!list.length;
  scan=[];scanLabel='';
  if(!c.timed){
   const ports=c.ins.length?c.ins:graph.nodes.filter(n=>COMBO[n.t]);
   if(c.ins.length){
     scan=c.ins.slice(-8).reverse().map(n=>[n,-1]);
     scanLabel=c.ins.length>8?'末 8 个开关':c.ins.map(n=>c.labels[n.id]).join(' ')
   }else{
     const n=ports[0];
     if(n){
       scan=traversePins[n.t].filter(i=>!c.src[n.id][i]).map(i=>[n,i]);
       scanLabel=scan.map(([n,i])=>spec(n.t).inputs[i]).reverse().join(' ')
     }
   }
  }
  $('.cb-scan').hidden=!scan.length;
  $('.cb-scan-label').textContent=scanLabel?'遍历 '+scanLabel:'';
  $('.cb-scan-label').title='按二进制顺序调整 '+scanLabel;
  $('.cb-key').hidden=!!list.length||!!scan.length
 }
 function signal(data,r){
  const v=data[indices.get(r)];
  return v===0||v===1?v:null
 }
 function traceAxis(){
   return c.axes.find(a=>a.id==scopeSource)||c.axes[0]
 }
 function traceTime(snap,axis){
   if(!axis)return '采样 '+snap.index;
   const count=snap.counts[axis.i],name=c.clocks.length>1?c.labels[axis.id]:'CLK';
   if(!count)return name+' 0';
   return name+' · 第 '+count+' 个'+(axis.fall?'下降沿':'上升沿')+(snap.hits[axis.i]?'':'后')
 }
 function traceDescription(snap,axis){
   const time=traceTime(snap,axis);
   if(axis&&snap.hits[axis.i])return time;
   return time+'　·　'+snap.label
 }
 function record(label){
  // 全部端口只保留最近 256 个电平，新增探针也能回看已有数据。
  const data=new Int8Array(pins.length);
  for(let j=0;j<pins.length;j++)data[j]=read(pins[j][0],pins[j][1])??-1;
  // 采样可以是换数、反例回放或其他时钟翻转。只按实际的 0→1 / 1→0 计数。
  const prev=stamps.at(-1),counts=prev?prev.counts.slice():new Float64Array(c.axes.length);
  const hits=new Uint8Array(c.axes.length);
  for(const axis of c.axes){
    const now=signal(data,axis.key),old=prev?signal(prev.data,axis.key):null;
    if(now!=null&&old===1-now){
      axis.last=now?'↑':'↓';
      if(now===axis.level){counts[axis.i]++;hits[axis.i]=1}
    }
  }
  if(stamps.length>=cap.samples)stamps.shift();
  stamps.push({data,index:sample++,label:label.length>100?label.slice(0,98)+'…':label,counts,hits});
  focusTrace=null
 }
 function resetTrace(){
   sample=0;stamps=[];focusTrace=null;
   for(const axis of c.axes)axis.last=''
 }
 function fresh(){resetTrace();record('初态')}
 function watch(r){
  if(!Object.hasOwn(pool,r))return;
  let i=graph.probes.indexOf(r);
  if(i>=0)graph.probes.splice(i,1);
  else if(graph.probes.length>=cap.signals){message='最多同时观察 20 路，请先移除一路。';status();return}
  else graph.probes.push(r);
  message='';save();paint();status();plot()
 }
 // 显示范围只改变网格密度，与采样缓存和电路时钟独立。
 const tracebar=$('.cb-tracebar'),spanControl=$('.cb-span'),spanRange=$('.cb-span input');
 const traceReadout=$('.cb-scopefoot span'),review=$('.cb-scopefoot input');
 const traceSvg=$('.cb-plot>svg'),traceLeg=$('.cb-leg'),traceEmpty=$('.cb-plot>.cb-zero');
 let traceScale=1,traceOffset=0,traceLimit=0,traceDrag=null;
 function defaultSpan(){
   const width=root.clientWidth;
   return width<680?clamp(Math.floor((width-120)/24),6,12):clamp(Math.floor((width-210)/25),14,32)
 }
 function changeSpan(n){
   const base=defaultSpan(),min=Math.ceil(base/2),value=clamp(Math.round(n),min,2*base);
   traceScale=value===min ? .5 : value/base;
   plot()
 }
 function visibleSpan(){
   const base=defaultSpan(),min=Math.ceil(base/2),max=2*base;
   const value=clamp(Math.round(base*traceScale),min,max);
   if(spanControl.dataset.default!==String(base)||traceLimit!==value){
     spanControl.dataset.default=base;
     spanRange.min=min;spanRange.max=max;spanRange.value=value;
     spanRange.setAttribute('aria-valuetext',value+' 个采样');
     spanRange.title='显示 '+value+' 格（'+min+'～'+max+'）';
     $('.cb-span b').textContent=value;
     $('[data-span="-1"]').disabled=value===min;
     $('[data-span="1"]').disabled=value===max;
     $('[data-span="0"]').title='恢复默认 '+base+' 格'
   }
   return value
 }
 on(spanRange,'input',()=>changeSpan(spanRange.valueAsNumber));
 on(spanControl,'click',e=>{
   const button=e.target.closest('[data-span]');
   if(!button)return;
   const delta=Number(button.dataset.span);
   changeSpan(delta?traceLimit+delta:defaultSpan())
 });
 function reviewAt(i,keep=false){
   if(!stamps.length)return;
   stop();focusTrace=clamp(i,0,stamps.length-1);plot(keep)
 }
 on(review,'input',()=>reviewAt(review.valueAsNumber));
 // 波形上的直接拖动以当前时间轴为准，回看滑杆则可浏览全部缓存。
 on(traceSvg,'pointerdown',e=>{
   if(e.isPrimary&&e.button===0&&!drag)traceDrag={id:e.pointerId,x:e.clientX}
 });
 on(traceSvg,'pointermove',e=>{
   if(traceDrag?.id!==e.pointerId||!e.buttons)return;
   if(!traceDrag.moved){
     if(Math.abs(e.clientX-traceDrag.x)<4)return;
     traceSvg.setPointerCapture(e.pointerId);traceDrag.moved=true
   }
   const rect=traceSvg.getBoundingClientRect();if(!rect.width)return;
   const j=clamp(Math.floor((e.clientX-rect.left)*traceLimit/rect.width),0,traceLimit-1);
   const index=Math.min(stamps.length-1,traceOffset+j);
   if(focusTrace!==index)reviewAt(index,true)
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(traceSvg,type,e=>{
   if(traceDrag?.id===e.pointerId)traceDrag=null
 });
 function plot(keep=false){
  const snapshot=stamps[focusTrace??stamps.length-1],axis=traceAxis();
  const vector=marking&&snapshot?marking.display(k=>signal(snapshot.data,k),focusTrace==null?null:traceTime(snapshot,axis)):'';
  const probes=graph.probes,rows=probes.length,scope=$('.cb-scope'),picker=$('.cb-picker');
  scope.hidden=!rows&&!c.timed&&!probing&&!Object.keys(pool).length;
  tracebar.hidden=!rows;traceEmpty.hidden=!!rows;traceLeg.hidden=!rows;traceSvg.toggleAttribute('hidden',!rows);
  if(!rows){traceDrag=null;traceLeg.replaceChildren();traceSvg.replaceChildren()}
  if(scope.hidden){picker.replaceChildren();pickerKey='';return}
  const idKey='p'+probes.join(',');
  if(pickerKey!==idKey){
   const picked=new Set(probes);
   picker.innerHTML=choices([['','＋ 添加信号'],...Object.entries(pool).filter(([r])=>!picked.has(r))],'');
   pickerKey=idKey;picker.value=''
  }
  act('dropTrace').disabled=!rows;
  if(!rows){$('.cb-word').textContent='';return}
  const limit=visibleSpan(),active=focusTrace??stamps.length-1,last=Math.max(0,stamps.length-limit);
  const offset=focusTrace==null?last:clamp(keep?traceOffset:active-Math.floor(limit/2),0,last);
  traceOffset=offset;traceLimit=limit;
  const frame=stamps.slice(offset,offset+limit),current=stamps[active],h=35,H=h*rows+36;
  // 有 CLK 时刻度对齐触发沿（格左边界），无 CLK 时采样号仍在格中心。
  const W=Math.max(80,traceSvg.clientWidth),w=W/limit,mark=active-offset;
  const number=s=>axis?s.counts[axis.i]:s.index;
  const tick=s=>!axis||s.index===0||s.hits[axis.i];
  const space=String(number(frame.at(-1))).length*7.5+5;
  const position=j=>(axis?j:j+.5)*w;
  const labelX=j=>clamp(position(j),space/2,W-space/2);
  let selectedTick=mark;
  while(selectedTick>=0&&!tick(frame[selectedTick]))selectedTick--;
  let previous=-Infinity;
  let lines='',traces='',legend='';
  const color=['#aaa3ff','#51e0bf','#82c4ff','#f7bc76','#ed9dc7','#bdcbfb'];
  for(let j=0;j<=limit;j++){
    const x=j*w,snap=frame[j];
    const major=axis?snap?.hits[axis.i]:j%2===0;
    if(j)lines+=`<path d="M${x} 2V${H-26}" stroke="${major?'#495072':'#383e61'}" stroke-dasharray="${major?'none':'3 4'}"/>`;
    if(snap){
      if(active===offset+j)lines+=`<rect width="${w}" x="${x}" height="${H-26}" rx="4" fill="#a59bff" opacity=".2"/>`;
      if(!tick(snap))continue;
      const tx=labelX(j),chosen=j===selectedTick;
      if(chosen||tx-previous>=space&&(selectedTick<0||Math.abs(tx-labelX(selectedTick))>=space)){
        if(tx!==position(j))lines+=`<path d="M${position(j)} ${H-25}L${tx} ${H-19}" fill="none" stroke="#a59bff"/>`;
        lines+=`<text y="${H-7}" x="${tx}" font-size="12" text-anchor="middle" fill="${chosen?'#fff':'#bcbfdb'}">${number(snap)}</text>`;
        previous=tx
      }
    }
  }
  probes.forEach((r,i)=>{
   const y=i*h+8,ink=color[i%color.length],v=signal(current.data,r);
   legend+=`<button data-remove="${r}" title="移除 ${esc(pool[r])}" style="--trace:${ink}"><i></i><span>${esc(pool[r])}</span><b>${value(v)}</b>${extraIcon('close',13)}</button>`;
   let d='',unknown='';
   frame.forEach(({data},j)=>{
    const z=signal(data,r),x=w*j,py=y+(z==null?9:z?0:18);
    if(z==null){unknown+='M'+x+' '+py+'h'+w;return}
    d+=((j>0&&signal(frame[j-1].data,r)!=null)?'V'+py:'M'+x+' '+py)+'h'+w
   });
   lines+=`<path class="wave-left" d="M.65 ${y}v18"/><path class="wave-zero" d="M0 ${y+18}H${W}"/>`;
   traces+=`<path fill="none" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round" d="${d}"/><path stroke="#9095b5" stroke-dasharray="3 4" stroke-width="2" d="${unknown}"/>`
  });
  traceLeg.innerHTML=legend;
  traceSvg.setAttribute('viewBox','0 0 '+W+' '+H);traceSvg.setAttribute('height',H);
  traceSvg.setAttribute('aria-label',axis?'节点波形，横轴为 CLK '+(axis.fall?'下降沿':'上升沿')+'序号':'节点波形，横轴为采样序号');
  traceSvg.innerHTML=`${lines}${traces}${frame.map((snap,j)=>`<rect data-sample="${j+offset}" x="${w*j}" width="${w}" height="${H}" fill="transparent"><title>${esc(traceDescription(snap,axis))}</title></rect>`).join('')}`;
  const word=probes.filter(r=>c.byId[r.split(':')[0]].t!=='clk').map(r=>value(signal(current.data,r))).join('');
  $('.cb-word').textContent=vector||(word?'读数 '+word:'');
  $('.cb-word').title=vector?'按题目端口顺序读取当前采样，共用节点也逐位显示。':'从上到下依次读取所选信号，略去时钟源。';
  traceReadout.textContent=traceDescription(current,axis);
  review.max=stamps.length-1;review.value=active;review.disabled=stamps.length<2;
  review.setAttribute('aria-label',axis?'回看时钟波形':'回看采样');
  review.setAttribute('aria-valuetext',traceReadout.textContent)
 }
 const countText=$('.cb-count'),edgeMark=$('.cb-edge');
 act('edge').title='半个时钟周期，时钟翻转一次';
 act('tracePulse').title=act('pulse').title='单脉冲 = 1 CLK，时钟翻转两次';
 function tickStatus(){
   const axis=traceAxis();
   window.paintPulseNumber(countText,axis?stamps.at(-1)?.counts[axis.i]??0:0);
   edgeMark.textContent=axis?.last||''
 }
 function applyInput(why,clockOnly=false){
   if(!clockOnly){marking?.invalidate();marking?.pins()}
   c.sim.update();currents();record(why);
   if(c.sim.error)stop();
   if(!clockOnly)save();
   if(clockOnly)livePaint();else paint();status();plot();if(!c.timed){
    // 切换开关不需要重复编译整张真值表。
    const next=parseInt(c.ins.map(n=>n.v).join(''),2);
    if(rows.length&&why.includes(' = ')&&selected?.id&&c.byId[selected.id]?.t==='in'){
     cursor=next;$('.cb-now')?.classList.remove('cb-now');$('[data-row="'+cursor+'"]')?.classList.add('cb-now')
    }else renderTable()
   }
 }
 function halfTick(only=null){
   if(c.sim.error?.includes('反馈')){stop();status();return}
   let clks=only?[only]:c.clocks.filter(n=>scopeSource==='all'||scopeSource==n.id);
   if(!clks.length)return;
   clks.forEach(n=>n.v^=1);
   applyInput(clks.map(n=>c.labels[n.id]+(n.v?' ↑':' ↓')).join('  '),true)
 }
 function scanOnce(){
   marking?.invalidate();
   if(rows.length){play((cursor+1)%rows.length);return}
   if(!scan.length)return;
   let carry=1;
   for(const [n,i] of scan){
    if(!carry)break;
    if(i<0){n.v=1-n.v;carry=+!n.v}
    else{n.set=settings(n);n.set[i]=+!n.set[i];carry=+!n.set[i]}
   }
   c.sim.update();currents();record('遍历 '+scanLabel);if(scan.some(pair=>pair[1]>=0))marking?.pins();
   if(!clock)save();
   livePaint();status();plot()
 }
 function startScan(kind,now=true){
   stop();resetSelection();probing=false;running=kind;
   btn('run').innerHTML=icon('pause')+'<span>暂停测试</span>';
   btn('run').title='暂停测试';btn('run').setAttribute('aria-label','暂停测试');
   act('scanAuto').innerHTML=extraIcon('pause')+'暂停遍历';
   clock=setInterval(scanOnce,1000/steps.value);
   if(now){if(kind==='table'&&rows.length)play(0);else scanOnce()}
 }
 function schedule(immediate=true){
   if(c.sim.error?.includes('反馈')){status();return}
   stop();resetSelection();probing=false;act('traceAuto').innerHTML=act('auto').innerHTML=extraIcon('pause')+'暂停播放';
   running='clock';clock=setInterval(()=>halfTick(),1000/rate.value);if(immediate)halfTick()
 }
 function feedback(n){
  const lut=c.sim.inputs[n.id],index=lut.includes(null)?-1:parseInt(lut.join(''),2);
  let pattern='',v=index,visited=new Map();
  while(v>=0&&!visited.has(v)){visited.set(v,visited.size);pattern+=bin(v)+' → ';v=(v>>1)|((n.mask>>v&1)<<3)}
  const active=pattern?`${pattern}${bin(v)}　·　周期 ${visited.size-visited.get(v)}`:'输入未定';
  return `<div class="cb-lut">
  <div class="cb-tools"><strong>四级移位反馈</strong>${btnx('mask43690','环形 Q₀')}${btnx('mask21845','扭环 Q₀′')}${btnx('mask26214','Q₁ ⊕ Q₀')}${btnx('mask0','全 0')}</div>
  <p>每个地址下方为反馈值 F。右移时，F 接回最高位。${mode==='custom'?'环形和异或初态为 1000，其余预设为 0000。':''}</p>
  <div class="cb-lutbits">${Array.from({length:16},(_,i)=>`<button data-lut="${i}" class="${i===index?'cb-active':''}"><small>${bin(i)}</small><b class="${shade((n.mask>>i)&1)}">${(n.mask>>i)&1}</b></button>`).join('')}</div>
  <p>按 F 移入高位推算　${active}</p></div>`
 }
 function selection(){
  let n=c.byId[selected?.id],info=$('.cb-selection'),h='';
  if(n&&block(n.t)){
    const t=n.t,d=spec(t),seq=SEQ[t],o=c.sim.values[n.id],v=c.sim.inputs[n.id];
    h=`<div class="cb-nodeinfo"><div class="cb-tools"><strong>${esc(c.labels[n.id])}</strong>
     ${seq?.edge?`<select data-config="edge" aria-label="触发沿">${edgeOpts(n)}</select>`:''}
     ${seq?`<label>初态 ${t==='74X194'?'QA→QD':t.startsWith('74')?'QD→QA':''}<select data-config="init" aria-label="初态">${stateOpts(n)}</select></label>`:''}
     ${d.examples?`<select data-config="example" aria-label="应用参数">${choices([['','套用参数'],...d.examples.map((x,i)=>[i,x.title])],'')}</select>${btnx('details','引脚与应用','book')}`:''}
    </div>${d.summary?`<div class="cb-calc">${esc(d.summary(v,o))}</div>`:''}
    ${t==='lut4'?feedback(n):''}</div>`
  }
  if(!h&&advice[mode]&&!selected&&!start&&!probing&&graph.nodes.length){
   const [str,url]=advice[mode];h=`<div class="cb-labnote">${extraIcon('light',17)}<span>${str}</span><a href="#${url}">${url.startsWith('q')?'查看题解':'知识点'} ${extraIcon('next',14)}</a></div>`
  }
  if(!h&&c.timed&&!c.clocks.length)h='<div class="cb-labnote">CLK 可接时钟，也可手动切换电平。</div>';
  if(info.innerHTML!==h)info.innerHTML=h;
  info.hidden=!h
 }
 function status(){
   const n=c.byId[selected?.id],l=graph.links[selected?.link];
   let note='空闲输入的电平可调，空心圆表示反相或低有效。';
   if(!graph.nodes.some(n=>block(n.t)))note='输出脚接输入脚，同一输出可接多路。';
   if(n)note=c.labels[n.id]+' · '+spec(n.t).title+'　'+(block(n.t)?'空闲输入可调，点输出数字看波形。':'当前值 '+value(vs[n.id])+'。');
   if(l)note='已选中 '+labelOf(ref(l.a,outNo(l)))+' → '+labelOf(ref(l.b,-l.i-1))+'。';
   if(start)note='已选 '+labelOf(gkey(c.byId[start.id],start.i))+(start.i<0?' 输出端，待接输入脚':' 输入端，待接信号源')+'，点空白取消。';
   if(probing)note='选点中　点选引脚、导线或元件，再点移除。';
   if(preview&&!probing)note='开关和空闲输入可调，引脚可取样。';
   let warning=c.sim.error||message||(!preview&&storeProblem);
   $('.cb-note').innerHTML=icon(warning?'warn':start?'arrow':'cursor')+esc(warning||note);
   $('.cb-note').classList.toggle('is-warn',!!warning);
   $('.cb-saved').innerHTML=preview?'副本从初态开始':blocked?'未保存 · 请导出备份':icon('check')+'已存至本机';
   btn('undo').disabled=!history[mode].length;btn('redo').disabled=!future[mode].length;btn('del').disabled=!n&&!l;btn('clear').disabled=!graph.nodes.length;
   btn('reset').hidden=['blank','work2','work3','copy'].includes(mode);goal.value=graph.goal;
   btn('reset').title=exerciseFor(mode)?'还原起步元件':'还原示例';
   if(btn('reset').lastElementChild)btn('reset').lastElementChild.textContent=exerciseFor(mode)?'重新搭建':'还原示例';
   act('probe').classList.toggle('cb-on',probing);act('probe').innerHTML=extraIcon('wave')+(probing?'完成选点':'选取节点');
   board.classList.toggle('cb-probing',probing);
   tickStatus();selection()
 }

 function renderTable(){
   $('.cb-test').hidden=c.timed;
   if(c.timed){rows=[];$('.cb-table').replaceChildren();$('.cb-math').replaceChildren();return}
   const {ins,labels,expr}=c,ports=marking?.ports();
   // 逐脚读取多输出芯片，保留同源的各位。
   const ordered=ports&&ports.binding.outputs.every(Boolean)&&!tasks[graph.goal];
   const outs=ordered?ports.binding.outputs.map((k,i)=>{const [id,o]=k.split(':').map(Number);return {id,o,name:ports.outputs[i].name}}):c.outs;
   const task=tasks[graph.goal],dense=ins.length<=8&&(1<<ins.length)*(ins.length+outs.length)>cap.table,ready=ins.length&&outs.length&&ins.length<=8&&!dense;
   const test=task&&task.inputs===ins.length&&task.outputs===outs.length;
   const score=$('.cb-score'),table=$('.cb-table'),math=$('.cb-math');
   score.className='cb-score';score.textContent='';rows=[];cursor=0;
   btn('next').disabled=btn('run').disabled=!ready;
   let tip=task&&!test?'需要 '+task.inputs+' 个输入和 '+task.outputs+' 个输出。'+(task.outputs===2?'第一个输出为和 S，第二个为进位 Cout。':''):'';
   if(c.open)tip+=(tip?' ':'')+'有 '+c.open+' 个输入端悬空。';
   if(preview&&!ready){$('.cb-test').hidden=true;return}
   if(!ready){
     table.innerHTML='<div class="cb-zero">'+(dense?'真值表超过 4096 格，请减少输出灯或改看波形。':ins.length>8?'真值表最多支持 8 路输入，实时信号仍可查看。':'真值表需要输入开关和输出灯。')+'</div>';
     stop();
   }else{
     for(let j=0;j<(1<<ins.length);j++){
       const bits=Array.from(j.toString(2).padStart(ins.length,'0'),Number);
       const v=c.sim.evaluate(bits),actual=outs.map(n=>v[n.id]?.[n.o??0]??null),expected=test?task.calc(bits):[];
       const ok=test&&expected.every((e,i)=>actual[i]===e);
       rows.push({bits,actual,expected,ok});
     }
     const correct=rows.filter(r=>r.ok).length;
     if(test){score.textContent=correct+' / '+rows.length+' 组通过';score.classList.add(correct===rows.length?'is-right':'is-wrong');}
     cursor=parseInt(ins.map(n=>n.v).join(''),2);
     const cell=(v,cl='')=>'<td class="'+cl+'">'+value(v)+'</td>';
     const top=ins.map(n=>'<th>'+esc(labels[n.id])+'</th>').join('')+outs.map(n=>'<th class="cb-actual">'+esc(n.name??labels[n.id])+'</th>').join('')+(test?outs.map(n=>'<th>目标 '+esc(labels[n.id])+'</th>').join('')+'<th>核对</th>':'');
     table.innerHTML='<table><thead><tr>'+top+'</tr></thead><tbody>'+rows.map(({bits,actual,expected,ok},j)=>
       '<tr title="设为 '+bits.join('')+'" data-row="'+j+'" tabindex="0" class="'+(j===cursor?'cb-now':'')+'">'+bits.map(b=>cell(b)).join('')+
       actual.map((v,i)=>cell(v,'cb-actual'+(test&&v!==expected[i]?' cb-bad':''))).join('')+
       expected.map(v=>cell(v)).join('')+(test?'<td class="'+(ok?'cb-ok':'cb-bad')+'">'+icon(ok?'check':'warn')+'</td>':'')+'</tr>').join('')+'</tbody></table>';
   }
   math.innerHTML=(tip?'<p class="cb-tip">'+tip+'</p>':'')+(c.outs.length?'<strong>当前电路</strong>'+c.outs.map(n=>'<p class="cb-formula">'+esc(labels[n.id])+' = '+esc(expr[n.id])+'</p>').join(''):'')+
   c.parts.map(s=>'<p class="cb-formula">'+esc(s)+'</p>').join('')+
   (task?'<strong>目标关系</strong><p class="cb-formula">'+task.formula+'</p>':'')+
   '<p class="cb-fine">'+(ready?'选中一行可代入该组输入。':'')+'端口按添加顺序编号，表中为稳态值。</p>';
 }
 function play(j){
   marking?.invalidate();
   if(!rows[j])return;
   cursor=j;c.ins.forEach((n,i)=>n.v=rows[j].bits[i]);c.sim.update();currents();record('真值表 '+rows[j].bits.join(''));if(!clock)save();livePaint();status();plot();
   $('.cb-now')?.classList.remove('cb-now');
   const active=$('[data-row="'+j+'"]'),table=$('.cb-table');active.classList.add('cb-now');
   if(active.offsetTop<table.scrollTop+32||active.offsetTop+active.offsetHeight>table.scrollTop+table.clientHeight)table.scrollTop=active.offsetTop-42;
 }

 function changeTarget(id){
   if(preview||drag||exerciseFor(mode)||id===graph.target)return;
   checkpoint();delete graph.binding;
   if(id)graph.target=id;else delete graph.target;
   redraw()
 }
 function syncQuestion(){
   const id=preview?'':exerciseFor(mode)?mode:graph.target||'';
   act('pickjudge').hidden=preview||!!exerciseFor(mode);
   if(currentTarget!==id){
    marking?.destroy();marking=null;currentTarget=id;
    LabGuide.qPanel(question,id,options.adapted);
    if(id)marking=Grader.mount(question,Reference.make(id),{
     graph:()=>graph,labels:()=>c.labels,label:labelOf,stop,locked:()=>!!drag,
     detach:exerciseFor(mode)?null:()=>changeTarget(''),
     assign(binding){
       checkpoint();if(binding)graph.binding=binding;else delete graph.binding;
       marking.refresh();prepareSignals();save();paint();status();plot();renderTable()
     },
     locate(id,link=-1){
       const n=c.byId[id];if(!n)return;
       probing=false;activate(id,false);if(link>=0){selected={link};paint();status()}revealNode(n);port.scrollIntoView({block:'nearest'})
     },
     load(g,reference){
       checkpoint();if(!exerciseFor(mode))g.target=id;graph=g;
       palette=clocked(g)?2:g.nodes.some(n=>COMBO[n.t])?1:0;shelf();
       message=(reference?'已载入参考接线。':'已放置题目端口。')+'可撤销。';
       redraw();frameProject()
     },
     replay(binding,fail){
       checkpoint();probing=false;resetTrace();
       const extra=[...c.clocks.map(key=>ref(key.id)),...binding.outputs,...binding.inputs];
       graph.probes=[...new Set([...extra,...graph.probes])].slice(0,cap.signals);
       Grader.replay(graph,binding,c.sim,fail,record);
       currents();marking?.pins();save();paint();status();plot();renderTable();
       port.scrollIntoView({block:'nearest'})
     }
    })
   }
   marking?.refresh()
 }
 function redraw(){
   stop();c=compile(graph);c.sim.reset();currents();syncQuestion();prepareSignals();fresh();
   if(selected&&!c.byId[selected.id]&&!graph.links[selected.link])selected=null;
   let oldW=W,oldH=H;
   W=Math.max(960,...graph.nodes.map(n=>n.x+size(n)+(marking?86:22)));H=Math.max(456,...graph.nodes.map(n=>n.y+tall(n)/2+22));
   if(W!==oldW||H!==oldH){board.setAttribute('viewBox','0 0 '+W+' '+H);scale(zoom)}
   save();paint();status();plot();renderTable();centerEmpty()
 }
 function connection(id,i){
   if(probing||preview){watch(gkey(c.byId[id],i));return}
   message='';selected=null;
   if(start&&start.id===id&&start.i===i)start=null;
   else if(!start)start={id,i};
   else if((i<0)===(start.i<0)){
     start={id,i};message='已切换起点，请连接输出脚与输入脚。'
   }else{
     const l=i<0?{a:id,o:-i-1,b:start.id,i:start.i}:{a:start.id,o:-start.i-1,b:id,i};
     const links=graph.links.filter(x=>x.b!==l.b||x.i!==l.i).concat(l);
     if(links.length>cap.links){message='最多连接 512 条导线，请先移除不用的连线。';start=null;paint();status();return}
     const old=graph.links.find(x=>x.b===l.b&&x.i===l.i);
     if(old&&old.a===l.a&&outNo(old)===l.o){message='两端已连接。';start=null;paint();status();return}
     const trial=Sim.create({...graph,links});
     if(trial.loop||trial.invalid){message=trial.error;start=null}
     else{checkpoint();graph.links=links;if(old)message='输入端已改接，可撤销。';redraw();return}
   }
   paint();status()
 }
 function changeBit(n,i){
   if(probing||i<0){watch(gkey(n,i));return}
   if(c.src[n.id][i]){message='输入已接线，请修改信号源或断开导线。';status();return}
   stop();resetSelection();selected={id:n.id};n.set=settings(n);n.set[i]=+!n.set[i];
   applyInput(labelOf(ref(n.id,-i-1))+' = '+n.set[i])
 }
 function activate(id,toggle=true){
   const n=c.byId[id];if(!n)return;
   if(probing){watch(ref(id));return}
   stop();resetSelection();selected={id};
   if(toggle&&n.t==='in'){n.v^=1;applyInput(c.labels[id]+' = '+n.v);return}
   if(toggle&&n.t==='clk'){halfTick(n);return}
   paint();status()
 }
 function discard(){
   if(!selected)return;
   const {id,link}=selected;
   if(id!=null?!c.byId[id]:!Number.isInteger(link)||!graph.links[link]){resetSelection();status();return}
   checkpoint();
   if(id!=null){
     graph.nodes=graph.nodes.filter(n=>n.id!==id);
     graph.links=graph.links.filter(l=>l.a!==id&&l.b!==id)
   }else graph.links.splice(link,1);
   redraw()
 }
 function place(t,x,y,skip){
   const m=size({t})+19,h=tall({t})/2+24,tx=clamp(snap(x),m,Math.min(3160-m,W-m)),ty=clamp(snap(y),h,Math.min(2360-h,H-h));
   const free=(x,y)=>!graph.nodes.some(n=>n.id!==skip&&Math.abs(n.x-x)<size(n)+m&&Math.abs(n.y-y)<tall(n)/2+h);
   if(free(tx,ty))return [tx,ty];
   let best=null,dist=Infinity;
   for(let X=m;X<=Math.min(W+280-m,3160-m);X+=12)for(let Y=h;Y<=Math.min(H+410-h,2360-h);Y+=12){
     const d=(X-tx)**2+(Y-ty)**2+(X>W-m?55000:0)+(Y>H-h?80000:0);
     if(d<dist&&free(X,Y)){dist=d;best=[X,Y]}
   }
   return best
 }
 function add(t,at,config={}){
   if(!activeType(t))return;
   if(graph.nodes.length>=cap.nodes){message='当前画布已放置 96 个元件，请换一张空白画布。';status();return}
   const col=['in','clk','high','low'].includes(t)?88:t==='out'?W-88:W/2,rank=graph.nodes.filter(n=>Math.abs(n.x-col)<76).length;
   const pos=place(t,...(at||[col,block(t)?H/2:t==='clk'?H-80:100+[0,126,250][rank%3]]));
   if(!pos){message='没有空余位置，请先整理画布。';status();return}
   let id=1+Math.max(0,...graph.nodes.map(n=>n.id));
   if(id>1e8){id=1;while(c.byId[id])id++}
   checkpoint();probing=false;
   const n={t,id,x:pos[0],y:pos[1],bias:.3+(id%5)*.1,v:0,init:0,edge:'rise',...config};
   if(t==='lut4')n.mask=0x5555;
   graph.nodes.push(n);selected={id};
   if((t==='clk'||SEQ[t])&&graph.probes.length<8)graph.probes.push(ref(id));
   redraw();revealNode(n)
 }
 function revealNode(n){
   const trg=$('[data-node="'+n.id+'"]');
   const a=trg.getBoundingClientRect(),b=port.getBoundingClientRect();
   const x=a.left<b.left||a.right>b.right?n.x/W*board.clientWidth-b.width/2:b.left-board.getBoundingClientRect().left;
   const y=a.top<b.top||a.bottom>b.bottom?n.y/H*board.clientHeight-b.height/2:b.top-board.getBoundingClientRect().top;
   moveView(x,y)
 }
 function touchBoard(){
   return !preview&&matchMedia('(any-pointer:coarse)').matches
 }
 function unitScale(){
   return Math.min(1.02,Math.max(touchBoard() ? .94 : .74,port.clientWidth/960))
 }
 function fitted(){
   return Math.min(port.clientWidth/W,port.clientHeight/H)/unitScale()
 }
 function centered(d){return d<0?d/2:0}
 function inside(x,d){return d<0?d/2:clamp(x,0,d)}
 // 坐标为视窗左上角相对 SVG 左上角的像素偏移。两轴各留一屏余量，
 // 让边缘点在缩小时也能停在原处。滚动量取整后由 SVG 的小数偏移补偿。
 function moveView(x,y,margin=false){
   if(!world){port.scrollLeft=x;port.scrollTop=y;return}
   const dw=board.clientWidth-port.clientWidth,dh=board.clientHeight-port.clientHeight;
   x=margin?clamp(x,1-padX,dw+padX-1):inside(x,dw);
   y=margin?clamp(y,1-padY,dh+padY-1):inside(y,dh);
   port.scrollLeft=padX+x;port.scrollTop=padY+y;
   const left=port.scrollLeft-x,top=port.scrollTop-y;
   board.style.left=left+'px';board.style.top=top+'px'
 }
 function centerEmpty(){
   if(!graph.nodes.length)moveView((board.clientWidth-port.clientWidth)/2,(board.clientHeight-port.clientHeight)/2)
 }
 function frameProject(){
   endNavigation();pan(false);
   const fit=fitted(),detailed=marking&&graph.binding;
   scale(detailed&&!touchBoard()?Math.min(1,Math.max(.64,fit)):1);
   moveView(0,0);centerEmpty();
   if(touchBoard()&&graph.nodes.length){
     const first=c.byId[selected?.id]||graph.nodes.filter(n=>n.t!=='clk')
       .sort((a,b)=>a.x-b.x||a.y-b.y)[0]||graph.nodes[0];
     const sx=board.clientWidth/W,sy=board.clientHeight/H;
     moveView(first.x*sx-port.clientWidth/2,first.y*sy-Math.max(port.clientHeight/2,tall(first)*sy/2+18));
     return
   }
   if(detailed&&H>880&&graph.nodes.length){
     const first=Math.min(...graph.nodes.map(n=>n.y-tall(n)/2));
     moveView(0,Math.max(0,first-70)*board.clientHeight/H)
   }
 }
 function anchorAt(x,y){
   const r=board.getBoundingClientRect();
   return {u:(x-r.left)/(r.width||1),v:(y-r.top)/(r.height||1)}
 }
 function scale(z,anchor,x,y){
   const old=port.getBoundingClientRect(),base=unitScale();
   const cx=old.left+old.width/2,cy=old.top+old.height/2;
   const focus=anchor||parkedFocus||anchorAt(cx,cy);
   parkedFocus=null;
   port.style.height=Math.max(335,base*456)+'px';
   const fit=fitted(),min=Math.min(.55,fit||.55);
   zoom=clamp(z,min,2.4);
   const width=base*W*zoom,height=base*H*zoom;
   board.style.width=width+'px';board.style.height=height+'px';
   if(world){
     padX=port.clientWidth;padY=port.clientHeight;
     world.style.width=(width+2*padX)+'px';world.style.height=(height+2*padY)+'px';
   }
   const r=port.getBoundingClientRect();
   const dx=anchor?x-r.left:r.width/2,dy=anchor?y-r.top:r.height/2;
   moveView(focus.u*width-dx,focus.v*height-dy,!!world);
   btn('zoomIn').disabled=zoom>=2.4;btn('zoomOut').disabled=zoom<=min
 }
 function chooseTab(name){
   if(!Object.hasOwn(names,name))return;
   stop();resetSelection();probing=false;mode=name;graph=project(mode);scopeSource='all';
   palette=clocked(graph)?2:graph.nodes.some(n=>COMBO[n.t])?1:0;
   if(preview&&!clocked(graph)&&!graph.probes.length){
     // 示例打开时直接显示输入、输出，仍可按需移除和添加探针。
     const watched=[...inList(graph),...outList(graph)].map(n=>ref(n.id));
     if(!outList(graph).length){
       const units=graph.nodes.filter(n=>n.t==='74X138');
       for(const n of units)spec(n.t).outputs.forEach((_,i)=>watched.push(ref(n.id,i)))
     }
     graph.probes=watched.slice(0,cap.signals)
   }
   if(mode.startsWith('unit')||mode==='custom'){
     const part=graph.nodes.find(n=>n.t===(mode==='custom'?'lut4':mode.slice(4)));
     if(part)selected={id:part.id};
   }
   $('.cb-project').value=mode;$('.cb-project span').textContent=names[mode];$('.cb-project').title=names[mode]+' · 选择画布';
   marking?.destroy();marking=null;currentTarget='~';
   shelf();redraw();frameProject()
 }
 function switchProject(name){
   if(!Object.hasOwn(names,name)||preview||drag||name===mode)return;
   chooseTab(name);
   window.history.replaceState(null,'','#build/'+name)
 }
 function loadDemo(t,params){
   if(preview){transfer(single(t,params));return}
   switchProject('unit'+t);checkpoint();
   graph=single(t,params);selected={id:graph.nodes.find(n=>n.t===t).id};redraw()
 }
 function hand(t){stop();manualType=allchips[t]?t:graph.nodes.find(n=>allchips[n.t])?.t||manualType;window.openHandbook(modal,manualType,(part,params)=>{manualType=part;add(part,null,params)},(part,params)=>{manualType=part;loadDemo(part,params)})}
 function setMask(mask,preset=false){
  const n=c.byId[selected?.id];if(n?.t!=='lut4')return;
  checkpoint();n.mask=mask;
   if(preset&&mode==='custom'){
    const link=graph.links.find(l=>l.a===n.id&&l.i===4&&c.byId[l.b]?.t==='74X194');
    if(link)c.byId[link.b].init=[43690,26214].includes(mask)?1:0;
   }
   selected={id:n.id};redraw()
 }
 function diagnose(){
   stop();resetSelection();probing=false;paint();status();
   const items=[],seen=new Set(),report=$('.cb-report');
   const add=(n,text)=>{if(!seen.has(text)){items.push([n,text]);seen.add(text)}};
   if(!graph.nodes.length)add(null,'画布上还没有元件。');
   if(c.sim.error)add(null,c.sim.error);
   if(storeProblem)add(null,storeProblem);
   for(const n of graph.nodes){
    const d=spec(n.t),src=c.src[n.id],v=c.sim.inputs[n.id],q=c.sim.values[n.id];
    const floating=d.inputs.filter((_,i)=>v[i]==null&&!src[i]);
    const unclear=d.inputs.filter((_,i)=>v[i]==null&&src[i]);
    if(floating.length)add(n,'输入 '+floating.join('、')+' 悬空。请接信号源，或用常量 0、1 固定电平。');
    else if(unclear.length)add(n,'输入 '+unclear.join('、')+' 的电平未定。沿导线向前检查信号源和触发器初态。');
    if(n.t==='clk'&&!graph.links.some(l=>l.a===n.id))add(n,'时钟未接入电路，输出应接 CLK。');
    if(SEQ[n.t]){
      const driver=c.byId[src[d.clock]?.a];
      if(!driver)add(n,'CLK 未接线，可接时钟或手动切换。');
      else if(['high','low'].includes(driver.t))add(n,'CLK 接常量无法产生有效沿，请改接时钟或开关。');
      else if(driver.t==='in')add(n,'CLK 由开关驱动，自动播放需接时钟。');
      if(n.t==='srff'&&v[0]===1&&v[1]===1)add(n,'S 和 R 同时为 1。下个有效沿会进入禁态，请先把其中一个改成 0。');
      if(n.t==='jkff'&&v[0]===0&&v[1]===0)add(n,'JK = 00 保持现态，JK = 11 实现二分频。');
      if(n.t==='tff'&&v[0]===0)add(n,'T = 0 保持现态，T = 1 时每个有效沿都翻转。');
      if(n.t==='dff'&&src[0]?.a===n.id&&outNo(src[0])===0)add(n,'Q 接回 D 保持现态，QN 接回 D 实现二分频。');
      if(d.inputs.includes('CLR')&&v[d.inputs.indexOf('CLR')]===0)add(n,n.t==='74X163'?'CLR 已拉低，下一上升沿清零。若要继续计数，先释放 CLR。':'CLR 已拉低，正在异步清零。请让 CLR 回到 1 再操作。');
      else if(['74X161','74X163'].includes(n.t)){
        if(v[6]===0)add(n,'LD 为 0，下一个上升沿将装入 D、C、B、A。要计数请把 LD 置为 1。');
        else if(v[4]===0||v[5]===0)add(n,'计数已暂停。请把 ENP 和 ENT 都置为 1。');
      }else if(n.t==='74X194'){
        if(v[6]===0&&v[7]===0)add(n,'S1 S0 = 00，处于保持模式。右移用 01，左移用 10，并行装入用 11。');
        const feedback=c.byId[src[4]?.a];
        if(v[6]===0&&v[7]===1&&q.every(x=>x===0)&&v[4]===0&&
         (feedback?.id===n.id||feedback?.t==='lut4'&&c.src[feedback.id].every(l=>l?.a===n.id)))add(n,'全零状态的反馈也为零，右移后仍是全零。请把初态设成 1000，或把反馈表的 0000 项改为 1。')
      }
    }
    if(n.t==='74X138'&&(v[0]===0||v[1]===1||v[2]===1))add(n,'译码器未使能。单片使用时将 G1、G2A、G2B 依次置为 1、0、0。');
    if(['74X148','74X151','74X157'].includes(n.t)){
      const en={'74X148':'EI','74X151':'EN','74X157':'G'}[n.t];
      if(v[d.inputs.indexOf(en)]===1)add(n,en+' 为高电平，器件被禁止。需要使能时将它置 0。')
    }
   }
   const ff=graph.nodes.filter(n=>n.t==='dff');
   if(ff.length===4&&ff.every(n=>c.sim.values[n.id][0]===0&&ff.some(m=>m.id===c.src[n.id][0]?.a)&&outNo(c.src[n.id][0])===0))
     add(ff[0],'四级 D 反馈全为 0，打时钟也不会变化。若要做环形计数器，请将一级的初态改为 1。');
   const hint=items.length?'接线与控制信号提示':'未发现悬空输入或常见控制端问题。';
   report.innerHTML=`<div class="cb-report-title"><strong>接线检查</strong><span>${graph.nodes.length} 个元件 · ${graph.links.length} 条导线</span>${btnx('closeReport','收起')}</div>
   <p>${hint}</p>${items.map(([n,text])=>`<div>${n?btnx('find'+n.id,esc(c.labels[n.id])):''}<span>${esc(text)}</span></div>`).join('')}`;
   report.hidden=false;report.scrollTop=0
 }


 function pickAction(a){
   if(a==='pan'){pan(!port.classList.contains('cb-panning'));return}
   if(a==='probe')pan(false);
   if(a==='pickjudge'){stop();LabGuide.pick(chooser,graph.target||mode,changeTarget,true,{},true);return}
   if(a==='choose'||a==='bookpick'){stop();LabGuide.pick(chooser,mode,switchProject,a==='bookpick',projects);return}
   if(a==='scan'){stop();scanOnce();return}
   if(a==='scanAuto'){if(clock)stop();else startScan('scan');return}
   if(a==='diagnose'){diagnose();return}
   if(a==='closeReport'||a.startsWith('find')){
     $('.cb-report').hidden=true;
     if(a.startsWith('find')){
       const id=+a.slice(4),n=c.byId[id];
       if(n){activate(id,false);revealNode(n);root.focus({preventScroll:true})}
     }
     return
   }
   if(a.startsWith('mask')){setMask(+a.slice(4),true);return}
   switch(a){
    case 'tracePulse':pickAction('pulse');break;
    case 'traceAuto':pickAction('auto');break;
    case 'auto':if(clock)stop();else schedule();break;
    case 'edge':stop();halfTick();break;
    case 'pulse':stop();halfTick();if(!c.sim.error?.includes('反馈'))halfTick();break;
    case 'resetClock':stop();c.sim.reset();message='';fresh();currents();save();paint();status();plot();break;
    case 'probe':stop();resetSelection();probing=!probing;paint();status();plot();break;
    case 'dropTrace':graph.probes=[];save();paint();plot();break;
    case 'clearTrace':{
      const latest=stamps.at(-1);
      stamps=[{...latest,index:0,label:'当前',hits:new Uint8Array(c.axes.length)}];
      sample=1;focusTrace=null;plot();break
    }
    case 'latest':focusTrace=null;plot();break;
    case 'manual':case 'details':hand(c.byId[selected?.id]?.t);break;
   }
 }
 on(root,'change',e=>{
   const el=e.target;
   if(modal.contains(el)||drag)return;

   if(el.matches('.cb-project'))switchProject(el.value);
   if(el.matches('.cb-picker')&&el.value)watch(el.value);
   if(el.matches('.cb-selectclock')){stop();scopeSource=el.value;tickStatus();plot()}
   if(el.matches('[data-config]')&&el.value!==''){
     const n=c.byId[selected?.id];if(!n)return;const d=spec(n.t),k=el.dataset.config;
     checkpoint();selected={id:n.id};
     if(k==='example'){
       const ex=d.examples[+el.value];n.set=ex.values.slice();n.init=ex.init??0;
       if(ex.edge)n.edge=ex.edge;message=ex.note+' 现有连线优先。'
     }else n[k]=k==='init'?+el.value:el.value;
     redraw()
   }
 });
 on(root,'click',e=>{
   if(modal.contains(e.target)||chooser.contains(e.target)||drag)return;
   const el=e.target.closest('[data-action],[data-cat],[data-remove],[data-sample],[data-lut]');
   if(!el)return;
   const a=el.dataset;
   if(a.action)pickAction(a.action);
   if(a.cat!=null){palette=+a.cat;shelf()}
   if(a.remove)watch(a.remove);
   if(a.sample!=null)reviewAt(+a.sample,true);
   if(a.lut!=null&&c.byId[selected?.id]?.t==='lut4')setMask(c.byId[selected.id].mask^(1<<+a.lut))
 });

 function action(cmd){
   switch(cmd){
     case 'undo':restore(history,future);break;
     case 'redo':restore(future,history);break;
     case 'del':discard();break;
     case 'clear':checkpoint();graph.nodes=[];graph.links=[];graph.probes=[];delete graph.binding;graph.goal="blank";redraw();break;
     case 'reset':checkpoint();graph=initial(mode);redraw();frameProject();break;
     case 'zoomIn':scale(zoom+.25);break;
     case 'zoomOut':scale(zoom-.25);break;
     case 'fit':endNavigation();scale(fitted());moveView(0,0);break;
     case 'next':stop();play((cursor+1)%rows.length);break;
     case 'run':
       if(clock)stop();
       else if(rows.length)startScan('table');
       break;
   }
 }
 function pointerXY(e){
   const p=board.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
   const q=p.matrixTransform(board.getScreenCTM().inverse());return [q.x,q.y];
 }
 function portData(el){
   const p=el?.closest?.('[data-pin]');
   return p?{id:+p.closest('[data-node]').dataset.node,i:+p.dataset.pin}:null;
 }
 function drawPreview(p,e){
   const n=c.byId[p.id];if(!n)return;
   const a=pin(n,p.i),b=pointerXY(e),d=(a[0]+b[0])/2;
   wirePreview.setAttribute('d',wirePath([a,[d,a[1]],[d,b[1]],b]));
 }
 // 预览保留原生滚动。编辑画布的双指操作与接线、探针和移动器件互斥。
 let touchTap=null,slide=null,pinch=null;
 const fingers=new Map();
 const point=e=>({x:e.clientX,y:e.clientY});
 function pair(){
   const [a,b]=fingers.values();
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function endNavigation(){
   fingers.clear();touchTap=pinch=slide=null;
   port.classList.remove('cb-moving')
 }
 function beginSlide(e){
   const a=board.getBoundingClientRect(),b=port.getBoundingClientRect();
   slide={id:e.pointerId,x:e.clientX,y:e.clientY,left:b.left-a.left,top:b.top-a.top,
     mouse:e.pointerType!=='touch',moved:false,page:document.getElementById('page-scroll').scrollTop};
   root.setPointerCapture(e.pointerId)
 }
 function beginNavigation(e){
   if(!world||!port.contains(e.target))return false;
   if(e.button===1){
     e.preventDefault();
     if(!drag&&!fingers.size){beginSlide(e);port.classList.add('cb-moving')}
     return true
   }
   if(e.pointerType!=='touch'||e.button!==0)return false;
   if(slide?.mouse||fingers.size>=2||drag?.item)return true;
   fingers.set(e.pointerId,point(e));root.setPointerCapture(e.pointerId);
   if(fingers.size===2){
     // 第二指加入时撤回未提交的拖动，保留之前选定的引脚；两指松开均不触发轻点。
     if(drag){
       if(drag.at&&c.byId[drag.id])Object.assign(c.byId[drag.id],drag.at);
       selected=drag.previous;start=drag.source;drag=null;paint();status()
     }
     slide=touchTap=null;
     const p=pair();
     pinch={zoom,gap:p.gap,focus:anchorAt(p.x,p.y)};
     return true
   }
   if(!e.target.closest('[data-node]')){
     beginSlide(e);
     if(!port.classList.contains('cb-panning'))touchTap={id:e.pointerId,...point(e),wire:e.target.closest('[data-link]')};
     return true
   }
   return false
 }
 function moveNavigation(e){
   if(fingers.has(e.pointerId)){
     fingers.set(e.pointerId,point(e));
     if(pinch){
       const p=pair();
       scale(pinch.zoom*p.gap/pinch.gap,pinch.focus,p.x,p.y);
       return true
     }
   }
   if(!slide||slide.id!==e.pointerId)return false;
   const dx=e.clientX-slide.x,dy=e.clientY-slide.y;
   if(!slide.moved&&Math.hypot(dx,dy)<5)return true;
   slide.moved=true;touchTap=null;
   const x=slide.left-dx,y=slide.top-dy;
   if(slide.mouse||port.classList.contains('cb-panning'))moveView(x,y,true);
   else{
     // 单指滑至上下边界后，将剩余位移交给页面；横滑时不因手指抖动而挪动页面。
     const sx=clamp(x,Math.min(0,slide.left),Math.max(board.clientWidth-port.clientWidth,slide.left));
     const sy=clamp(y,Math.min(0,slide.top),Math.max(board.clientHeight-port.clientHeight,slide.top));
     moveView(sx,sy,true);
     if(Math.abs(dy)>Math.abs(dx))document.getElementById('page-scroll').scrollTo({top:slide.page+y-sy,behavior:'instant'})
   }
   return true
 }
 function finishNavigation(e){
   if(fingers.delete(e.pointerId)&&pinch){
     pinch=null;
     return true
   }
   if(slide?.id===e.pointerId){
     slide=null;port.classList.remove('cb-moving')
   }
   return false
 }
 if(world){
   // 画布内的触摸由指针事件统一处理，避免浏览器把快速平移当作惯性滚动，
   // 或在自动播放重绘后给另一个器件补发一次点击。
   on(port,'touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
   on(port,'wheel',e=>{
     if(!e.ctrlKey||!e.deltaY||!e.cancelable)return;
     e.preventDefault();
     if(drag||slide||fingers.size)return;
     const unit=e.deltaMode===1?16:e.deltaMode===2?port.clientHeight:1;
     const ratio=Math.exp(clamp(-e.deltaY*unit*.002,-.7,.7));
     scale(zoom*ratio,anchorAt(e.clientX,e.clientY),e.clientX,e.clientY)
   },{passive:false});
   on(port,'auxclick',e=>{if(e.button===1)e.preventDefault()});
 }
 function tapSurface(wire){
   if(!wire){resetSelection();paint();status();return;}
   if(wire){if(probing||preview){let l=graph.links[+wire.dataset.link];watch(ref(l.a,outNo(l)));return}stop();resetSelection();selected={link:+wire.dataset.link};paint();status();root.focus({preventScroll:true});return;}
 }
 on(root,'pointerdown',e=>{
   if(e.isPrimary)touchTap=null;
   if(beginNavigation(e))return;
   if(e.button!==0||drag||!e.isPrimary||modal.contains(e.target))return;
   const item=e.target.closest('[data-add]'),elem=e.target.closest('[data-node]'),wire=e.target.closest('[data-link]');
   if(e.target.closest('.cb-plot,.cb-scopefoot')&&clock)stop();
   if(!item&&!(world?port:board).contains(e.target))return;
   if(item)pan(false);
   // 在触屏上，空白或导线处抬手后才判定轻点。滑动找下一引脚时保留起点。
   if(preview){
     touchTap={id:e.pointerId,x:e.clientX,y:e.clientY,wire,node:elem?.dataset.node,
       bit:e.target.closest('[data-bit]')?.dataset.bit,pin:portData(e.target)};
     root.setPointerCapture(e.pointerId);
     return
   }
   if(item||elem||wire)e.preventDefault();
   if(!item&&!elem){tapSurface(wire);return}
   if(e.pointerType!=='touch'||item)stop();
   const id=elem?+elem.dataset.node:null;
   drag={previous:selected,source:start,bit:e.target.closest("[data-bit]")?.dataset.bit,pointer:e.pointerId,id,pin:portData(e.target),item:item?.dataset.add,pos:[e.clientX,e.clientY],moved:false,origin:pointerXY(e),at:id?clone(c.byId[id]):null,copy:clone(graph)};
   root.setPointerCapture(e.pointerId);
   root.focus({preventScroll:true});
 });
 let dragFrame=0;
 on(root,'pointermove',e=>{
   if(moveNavigation(e))return;
   if(!drag){if(e.pointerType!=="touch"&&start&&board.contains(e.target))drawPreview(start,e);return;}
   if(e.pointerId!==drag.pointer)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.pos[0],e.clientY-drag.pos[1])<5)return;
   if(!drag.moved)stop();
   drag.moved=true;
   if(drag.item){
     if(!drag.ghost){
       drag.ghost=document.createElement('div');drag.ghost.className='cb-ghost';drag.ghost.innerHTML=mini(drag.item)+types[drag.item][0];root.append(drag.ghost);
     }
     drag.ghost.style.left=e.clientX+10+'px';drag.ghost.style.top=e.clientY+10+'px';
   } else if(drag.pin)drawPreview(drag.pin,e);
   else{
     const n=c.byId[drag.id],[x,y]=pointerXY(e);start=null;message='';selected={id:drag.id};
     n.x=clamp(snap(drag.at.x+x-drag.origin[0]),size(n)+16,W-size(n)-16);
     n.y=clamp(snap(drag.at.y+y-drag.origin[1]),tall(n)/2+19,H-tall(n)/2-16);
     if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;if(drag)paint()});
   }
 });
 function cancelDrag(e){
   if(e)finishNavigation(e);else endNavigation();
   if(!e||touchTap?.id===e.pointerId)touchTap=null;
   if(!drag||e?.pointerId!=null&&e.pointerId!==drag.pointer)return;
   const d=drag;drag=null;d.ghost?.remove();
   if(root.hasPointerCapture(d.pointer))root.releasePointerCapture(d.pointer);
   if(d.at&&c.byId[d.id])Object.assign(c.byId[d.id],d.at);
   resetSelection();paint();status();
 }
 // 切换栏目时只中止正在进行的操作，保留缩放、画布中心、波形和电路状态。
 root.setAttribute('data-study-pause','');
 on(root,'study:pause',()=>{
   traceDrag=null;
   stop();
   cancelAnimationFrame(dragFrame);dragFrame=0;
   const activePointers=new Set(fingers.keys());
   if(slide)activePointers.add(slide.id);
   cancelDrag();
   for(const id of activePointers)if(root.hasPointerCapture(id))root.releasePointerCapture(id);
   wirePreview?.removeAttribute('d');
   if(port.isConnected&&port.clientWidth){
     const r=port.getBoundingClientRect();
     parkedFocus=anchorAt(r.left+r.width/2,r.top+r.height/2)
   }
 });
 on(window,'blur',()=>cancelDrag());
 on(document,'visibilitychange',()=>{if(document.hidden){stop();cancelDrag()}});
 on(window,'pagehide',()=>{stop();cancelDrag()});
 on(root,'pointercancel',cancelDrag);
 on(root,'lostpointercapture',cancelDrag);
 on(root,'pointerup',e=>{
   if(finishNavigation(e))return;
   if(touchTap?.id===e.pointerId){
     const p=touchTap;touchTap=null;
     if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<7){
       if(p.bit!=null)changeBit(c.byId[+p.node],+p.bit);
       else if(p.pin)connection(p.pin.id,p.pin.i);
       else if(p.node)activate(+p.node);
       else tapSurface(p.wire);
     }
     return
   }
   if(!drag||drag.pointer!==e.pointerId)return;
   const d=drag;drag=null;d.ghost?.remove();
   root.focus({preventScroll:true});
   const target=document.elementFromPoint(e.clientX,e.clientY);
   if(d.item){
     if(!d.moved)add(d.item);
     else if(port.contains(target))add(d.item,pointerXY(e));
     return;
   }
   if(e.pointerType==='touch'&&!d.moved)stop();
   if(d.bit!=null&&!d.moved){changeBit(c.byId[d.id],+d.bit);return}
   if(d.pin){
     const p=portData(target);
     if(d.moved&&p&&(p.id!==d.pin.id||p.i!==d.pin.i)){start=d.pin;connection(p.id,p.i);}
     else if(d.moved){resetSelection();message='请在另一端的引脚上松开。';paint();status()}else connection(d.pin.id,d.pin.i);
   }else if(d.moved){
     const n=c.byId[d.id],pos=place(n.t,n.x,n.y,d.id);
     if(pos){checkpoint(d.copy);n.x=pos[0];n.y=pos[1];selected={id:d.id};
      for(const l of graph.links)if(l.a===d.id||l.b===d.id){delete l.bend;delete l.track;delete l.bus;delete l.branch}
      if(n.x+size(n)+16<=W&&n.y+tall(n)/2+16<=H){save();paint();status();return}
     }
     else graph=d.copy;
     redraw();
   }else activate(d.id);
 });
 root.tabIndex=-1;
 on(root,'click',e=>{
   if(modal.contains(e.target)||chooser.contains(e.target)||drag)return;const el=e.target.closest('button,[data-row]');if(!el||drag)return;
   if(el.dataset.tab)chooseTab(el.dataset.tab);
   else if(el.dataset.cmd)action(el.dataset.cmd);
   else if(el.dataset.row!=null){stop();play(+el.dataset.row);}
   else if(el.dataset.add&&e.detail===0)add(el.dataset.add);
 });
 on(goal,'change',()=>{if(drag||preview)return;checkpoint();graph.goal=goal.value;redraw();});
 on(root,'keydown',e=>{
   if(modal.open||chooser.open||e.target.closest('select,input,textarea'))return;
   if(e.target.closest('.cb-question')&&['Backspace','Delete'].includes(e.key))return;
   const mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
   const r=e.target.closest('[data-row]'),n=e.target.closest('[data-node]'),p=portData(e.target);
   if(k==='escape'){pan(false);probing=false;cancelDrag();resetSelection();paint();status();}
   else if(drag)return;
   else if(mod&&(k==='z'||k==='y'))action(k==='z'&&!e.shiftKey?'undo':'redo');
   else if(!preview&&(k==='delete'||k==='backspace'))discard();
   else if(k==='enter'||k===' '){
     if(r){stop();play(+r.dataset.row);}
     else if(n){
       const id=+n.dataset.node;
       if(p)connection(id,p.i);else activate(id);
       $('[data-node="'+id+'"]'+(p?' [data-pin="'+p.i+'"]':'')).focus({preventScroll:true});
     }else return;
   }else return;
   e.preventDefault();e.stopPropagation();
 });
 let lastWidth=root.clientWidth;
 const resize=new ResizeObserver(()=>{
   if(!port.isConnected||!port.clientWidth||events.signal.aborted)return;
   scale(zoom);status();
   if(lastWidth!==root.clientWidth){lastWidth=root.clientWidth;plot()}
 });resize.observe(port);
 chooseTab(mode);
 if(!preview&&mode==='copy'&&pending){
  checkpoint();graph=pending;pending=null;
  message='已带入实验参数与接线，可撤销。';
  redraw();frameProject()
 }
 if(preview){
   on(options.copy,'click',()=>{stop();transfer(graph)});
   on(options.reset,'click',()=>{stop();projects[mode]=initial(mode);chooseTab(mode)});
 }
 return ()=>{
   root.removeAttribute('data-study-pause');
   marking?.destroy();stop();cancelDrag();cancelAnimationFrame(dragFrame);resize.disconnect();events.abort();
   if(chooser.open)chooser.close();chooser.onclick=chooser.onclose=null;
   rate.destroy();steps.destroy();
   if(modal.open)modal.close();
   window.detachHandbook?.(modal);
   // 主动断开放大画布的 SVG、波形和撤销历史，浏览器保留焦点或旧事件时也能及时回收。
   live=c=vs=wirePreview=null;rows=[];stamps=[];pool={};pins=[];indices.clear();
   for(const a of [...Object.values(history),...Object.values(future)])a.length=0;
   for(const el of [board,modal,...$$('.cb-table,.cb-math,.cb-plot,.cb-picker,.cb-selection')])el.replaceChildren();
   root.replaceChildren();root.remove()
 };
};
})();
