(()=>{
'use strict';
const names=['','一','二','三','四','五','六','七','八'],sub=n=>String(n).split('').map(i=>'₀₁₂₃₄₅₆₇₈₉'[i]).join('');
const labs=window.labs={
 adder:{name:'串行进位加法器',ch:4,q:14,desc:'进位从最低位逐级传向高位。',note:'两个加数位相异时传递进位，同为 1 时产生进位，同为 0 时清除进位。',link:'例 14 的 74×283 采用先行进位。演示按位展开，步数不表示芯片延迟。四位时，C₀ 为进位输入，C₄ 对应图 4-14 的 C₃。'},
 mux:{name:'四选一数据选择器',ch:4,q:21,desc:'地址 S₁S₀ 选通 D₀～D₃ 中的一路。',note:'地址为 i 时，输出等于 Dᵢ，其他数据端不影响输出。',link:'例 21 以 X₂X₁ 为地址，四路数据依次为 X₃、0、X₃′、1。X₃ 取 0 和 1 时各对应四行真值表。'},
 ff:{name:'边沿触发器',ch:5,q:6,desc:'每步半个时钟周期。上升沿采样，下降沿保持。',note:'上升沿之间，Q 保持不变。这里忽略传播延迟，未接异步置位与清零端。',link:'J = K = 1 时，Q 每个上升沿翻转一次，输出周期为 2 CLK，实现二分频。'},
 counter:{name:'同步计数器',ch:6,q:4,desc:'每步半个时钟周期。上升沿加一，末态在下一上升沿同步清零。',note:'模 M 计数器有 0 至 M−1 共 M 个稳定状态。末态发出清零请求，下一个上升沿生效。',link:'模 11 时，1010 保持 1 CLK。计数到 10 时 Q₃Q₁ 首次为 11，例 4 因此只用这两位译码。'},
 hazard:{name:'静态 1 型冒险',ch:4,q:16,desc:'两路延迟不同，输出可能短暂变低。',note:'输入 A 在 1Δ 时上升，在 6Δ 时下降。每经过一个反相器，先把波形反相，再右移 Δ。或门先对两路输入取或，再把结果右移 Δ。',link:'每门延迟 Δ 时，A 在 6Δ 变低，D 到 9Δ 才变高。或门两端同时为 0，F 在 7Δ 至 10Δ 出现宽度为 3Δ 的负脉冲。零延迟时 F 恒为 1。'},
 reg:{name:'移位寄存器',ch:6,q:12,desc:'每步半个时钟周期。上升沿右移一位，首位接收串行输入或反馈。',note:'各级在同一上升沿采样，右边一级接收左边一级在沿前的值。',link:'环形由单个 1 出发，周期为 n CLK。扭环形由全零出发，周期为 2n CLK。例 12 讨论两片级联。'}
};
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),bit=(v,i)=>v>>i&1,bin=(x,n)=>x.toString(2).padStart(n,'0');
const label=(x,y,t,cl='lb')=>`<text x="${x}" y="${y}" class="${cl}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
const wire=(d,v,carry=false)=>`<path class="wire ${v===1?carry?'mint':'hot':v===null?'waiting':''}" d="${d}"/>`;
function pin(x,y,v,k,mint=false,r=16){
 const h=/^[DS][₀₁₂₃]$/.test(k)?27.8:30.7;
 const hit=k?`<rect x="${x-h}" y="${y-h}" width="${2*h}" height="${2*h}" class="pin-area" style="fill:transparent;stroke:none;filter:none"/>`:'';
 return `<g class="pin ${k?'change':''} ${v===1?(mint?'high':'lit'):v===null?'idle':''}" ${k?`role="button" data-pin="${k}" tabindex="0" aria-label="切换 ${k}，当前 ${v}"`:''}>
 <g class="pin-face"><rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="${r*.36}"/>${label(x,y,v??'·','digit')}</g>${hit}</g>`
}
function chip(x,y,t,w=86,h=72,active=false){
 return `<g transform="translate(${x},${y})" class="icblock ${active?'active':''}">${arr(5,i=>`<path d="M${-w/2-5} ${(i-2)*12}h${w+10}" stroke="#827fc0" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="${-w/2}" y="${-h/2+5}" width="${w}" height="${h}" rx="10" fill="#0c1033" stroke="#15183e"/>
 <rect class="face" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="10" fill="url(#plate)" stroke-width="1.6"/>
 <circle cx="${-w/2+10}" cy="${-h/2+10}" r="2.35" fill="#c3c1ff"/>${label(0,1,t,'chiptext')}</g>`
}
const svg=(w,body,h=262,inset=0)=>`<svg class="diagram" viewBox="${inset} 0 ${w-inset*2} ${h}" xmlns="http://www.w3.org/2000/svg" aria-label="电路信号图"><defs><linearGradient id="plate" x1="0" y1="0" x2=".94" y2="1"><stop stop-color="#544f9c"/><stop offset=".65" stop-color="#393570"/><stop offset="1" stop-color="#2b2b5e"/></linearGradient></defs>${body}</svg>`;
function adder(s){
 const {n,x,y,c,t}=s, w=Math.max(400,152*n+100),cx=i=>w/2+(n-1-2*i)*76;
 let carry=c, rows=[],wires='',nodes='',out='',a=t===n;
 for(let i=0;i<n;i++){
   let X=bit(x,i),Y=bit(y,i),sum=X+Y+carry,known=i<t,xi=cx(i);
   for(let b of [0,1]){
     let u=xi+(b?31:-31),id=(b?'Y':'X')+sub(i),v=b?Y:X;
     nodes+=label(u,14,id)+pin(u,49,v,id);
     wires+=wire(`M${u} 65V103`,v)
   }
   let z=known?sum%2:null;
   wires+=wire(`M${xi} 167V198`,z);
   nodes+=chip(xi,132,'FA'+sub(i),88,72,i===t-1&&s.started)+pin(xi,214,z)+label(xi,249,'S'+sub(i));
   let last=i===n-1, xl=last?xi-100:xi-152+49,mid=(xl+xi-49)/2,co=known?sum>>1:null;
   wires+=wire(`M${xi-47} 132H${xl}`,co,true);
   if(!last)nodes+=label(mid,112,'C'+sub(i+1),co?'green':'lb')+`<path d="M${mid+4} 127l-6 5 6 5" class="wire ${co?'mint':''}"/>`;
   else nodes+=pin(xi-94,132,co,null,true)+label(xi-94,98,'C'+sub(n),co?'green':'lb');
   if(i===0){wires+=wire(`M${xi+47} 132H${xi+90}`,c,true);nodes+=pin(xi+94,132,c,'C₀',true)+label(xi+94,98,'C₀',c?'green':'lb')}
   rows.push([i,X,Y,i<=t?carry:'·',z??'·',co??'·',known?X===Y?X?'产生':'清除':'传递':'等待']);
   out=(z??'·')+out; carry=sum>>1
 }
 return {pic:svg(w,wires+nodes),width:w,value:`${bin(x,n)} + ${bin(y,n)} + ${c} = <b>${a?carry:'·'}${out}</b>`,
   status:a?`${x} + ${y} + ${c} = ${x+y+c}，输出进位 C${sub(n)} = ${carry}`:`第 ${t} / ${n} 步　FA${sub(t-1)} ${rows[t-1]?.[6]}进位，C${sub(t)} = ${rows[t-1]?.[5]}`,
   title:'逐位计算',heads:['位 i','Xᵢ','Yᵢ','输入进位','和 Sᵢ','输出进位','动作'],rows,current:t-1,rule:'Sᵢ = Xᵢ ⊕ Yᵢ ⊕ Cᵢ<br>Cᵢ₊₁ = XᵢYᵢ + (Xᵢ ⊕ Yᵢ)Cᵢ'}
}
function mux(s){
 const a=s.t%4,v=bit(s.x,a);
 let d=`<path d="M272 21L454 61V183L272 223Z" fill="url(#plate)" stroke="#aaa4ff" stroke-width="2"/>`+label(387,24,'MUX','chiptext'),rows=[];
 for(let i=0;i<4;i++){
  let y=38+56*i,b=bit(s.x,i);
  d+=label(63,y,'D'+sub(i))+wire(`M126 ${y}H272`,b)+pin(110,y,b,'D'+sub(i))+label(295,y,i,i===a?'green':'lb');
  rows.push([bin(i,2),'D'+sub(i),b])
 }
 d+=wire(`M312 ${38+a*56} L396 122H568`,1,true)+pin(576,122,v,null,true)+label(625,122,'F');
 for(let i=0;i<2;i++){
  let x=387-i*56;
  d+=wire(`M${x} 200V228`,bit(a,i))+pin(x,228,bit(a,i),'S'+sub(i))+label(x,263,'S'+sub(i))
 }
 return {pic:svg(690,d,282,37),value:`S₁S₀ = ${bin(a,2)}　 F = D${sub(a)} = <b>${v}</b>`,status:'绿色路径标出选通通道',heads:['地址','选通输入','输出 F'],rows,current:a,title:'选择表',rule:'F = S₁′S₀′D₀ + S₁′S₀D₁ + S₁S₀′D₂ + S₁S₀D₃'}
}
function next(s){
 if(s.k==='counter')return (s.q+1)%s.mod;
 if(s.k==='reg')return (s.q>>1)|(feedback(s)<<(s.n-1));
 return s.type==='D'?s.j:s.type==='T'?s.q^s.j:s.q?1-s.k0:s.j
}
function feedback(s){return s.mode==='串行'?s.j:(s.q&1)^(s.mode==='扭环形'?1:0)}
// 三个时序示例均从低电平开始，奇数半步为上升沿，下一下降沿沿用该编号。
const triggerNumber=t=>Math.ceil(t/2);
function clocked(s){
 const {q,n,k,type,t}=s,clk=t%2,m=clk?q:next(s),isFF=k==='ff',reg=k==='reg';
 let d='',value,rule,status;
 if(isFF){
   d=chip(340,126,type==='JK'?'J-K':type,145,155);
   for(let [id,y,v] of type==='JK'?[['J',77,s.j],['K',175,s.k0]]:[[type,77,s.j]])d+=label(80,y,id)+wire(`M147 ${y}H268`,v)+pin(130,y,v,id);
   for(let i=0;i<2;i++){let y=77+98*i;d+=label(612,y,i?'Q′':'Q')+wire(`M413 ${y}H550`,q^i)+pin(555,y,q^i,null,true)}
   d+=label(176,126,'CLK='+clk,clk?'green':'lb')+wire('M208 126H268l13-8v16l-13-8',clk,true);
   rule=type==='D'?'Q* = D':type==='T'?'Q* = T ⊕ Q':'Q* = JQ′ + K′Q';
   status='下一步'+(type==='JK'?['保持','清零','置一','翻转'][2*s.j+s.k0]:type==='T'?(s.j?'翻转':'保持'):'采样 D');
   value=`Q = ${q}　→　<b>${m}</b>`
 }else{
   let x=i=>345+(n-1-2*i)*(reg?71:79),y=129;
   for(let i=0;i<n;i++){
    let u=x(i),v=bit(q,i);
    d+=wire(`M${u} ${y-32}V59`,v,true)+pin(u,43,v,null,true)+label(u,11,'Q'+sub(i))+chip(u,y,reg?'D'+sub(i):'Q'+sub(i),80,65)+wire(`M${u} 164v40`,clk,true);
    if(reg&&i<n-1)d+=wire(`M${x(i+1)+45} ${y}H${u-45}m-8-5 8 5-8 5`,bit(q,i+1),true)
   }
   d+=wire(`M${x(n-1)-27} 204H${x(0)}`,clk,true)+label(x(n-1)-60,204,'CLK='+clk,clk?'green':'lb');
   if(reg){
     const f=feedback(s);
     if(s.mode!=='串行')d+=wire(`M${x(0)+45} 129H661V247H46V129H${x(n-1)-45}`,f,true)+label(345,268,s.mode==='扭环形'?'反馈 = Q₀′':'反馈 = Q₀','green')+(s.mode==='扭环形'?`<circle cx="${x(0)+49}" cy="129" r="5" fill="#171b45" stroke="#6ff5d5" stroke-width="2"/>`:'');
     else d+=wire(`M61 129H${x(n-1)-45}`,f,true)+pin(45,129,f,'D')+label(45,95,'D');
     rule='Qᵢ* = Qᵢ₊₁　　Q'+sub(n-1)+'* = '+(s.mode==='扭环形'?'Q₀′':s.mode==='环形'?'Q₀':'D');
     status=`下一步移入 ${f}，移出 ${q&1}`
   }else{
     rule=`Q* = (Q + 1) mod ${s.mod}`;status=m===0?'已到末态，下一步清零':'下一步加一';d+=label(345,244,`MOD ${s.mod}　·　${q} / ${s.mod-1}`,'green')
   }
   value=`${bin(q,n)}　→　<b>${bin(m,n)}</b>`
 }
 const bits=isFF?['Q']:arr(n,i=>'Q'+sub(n-1-i));
 const progress=t===0?'初态 0 CLK':`${triggerNumber(t)} CLK ${clk?'↑':'↓'}`;
 status=`${progress} · CLK=${clk}· ${clk?'下一步保持':status}`;
 const signal=i=>i===0?'0':i%2?'1 ↑':'0 ↓';
 const names=type==='JK'?['J','K']:[type];
 const heads=['CLK 数','电平',...(isFF?[...names,'沿前 Q','沿后 Q']:[...bits,'十进制'])];
 const rows=s.trace.slice(-8).map(([i,v,j,k,before])=>[triggerNumber(i),signal(i),...(isFF?[...names.map((_,index)=>(index?k:j)??'—'),before??'—',v]:[...bin(v,n),v])]);
 return {pic:svg(690,d,282),value,rule:'上升沿更新<br>'+rule,status,heads,rows,title:'时钟记录',current:rows.length-1,bits}
}
const defaultSpan=13,minSpan=Math.ceil(defaultSpan/2),maxSpan=defaultSpan*2;
function wave(s,bits){
 const hist=s.trace.slice(-s.span),h=36,base=(bits.length+1)*h;
 // 刻度对齐上升沿所在格的左边界。窗口移动后沿用原编号，空间不足时优先标最新沿。
 const space=String(triggerNumber(s.t)).length*14+5,x=Math.max(65,42+space/2);
 const w=(700-x-Math.max(24,space/2))/s.span,step=2*Math.ceil(space/(2*w));
 const ticks=new Set();
 if(hist[0][0]===0)ticks.add(0);
 for(let i=hist.length-1-(s.t%2?0:1);i>=0;i-=step)ticks.add(i);
 const path=(values,i,cl)=>`<path class="wave-signal" d="M${x} ${i*h+33-values[0]*18}${values.map(v=>`V${i*h+33-v*18}h${w}`).join('')}" stroke="${cl}" fill="none" stroke-width="2.5"/>`;
 const grid=hist.map(([t],i)=>(i?`<path stroke="#e1e1ef" d="M${x+w*i} 3v${base+6}"/>`:'')+(ticks.has(i)?label(x+w*i,base+21,triggerNumber(t)):'')).join('');
 const zero=arr(bits.length+1,i=>`<path class="wave-left" d="M${x} ${i*h+15}v18"/><path class="wave-zero" d="M${x} ${i*h+33}h${w*s.span}"/>`).join('');
 const signals=['CLK',...bits].map((b,i)=>label(28,i*h+24,b)+path(i?hist.map(r=>bit(r[1],s.n-i)):hist.map(r=>r[0]%2),i,i?'#6756db':'#079e88')).join('');
 return `<svg viewBox="0 0 700 ${base+40}" role="img" aria-label="输出波形，CLK 上升沿编号 ${triggerNumber(hist[0][0])} 至 ${triggerNumber(s.t)}">${label(28,base+21,'CLK')}${grid}${zero}${signals}</svg>`
}

function hazard(s){
 const A=t=>Number(t>=1&&t<6),d=s.delta,t=s.t;
 const values=i=>[A(i),1-A(i-d),A(i-2*d),1-A(i-3*d),A(i-d)|1-A(i-4*d)];
 const sig=values(t),[a,b,c,z,f]=sig;
 let body=pin(44,90,a)+label(44,54,'A')+wire('M60 90H484',a)+wire('M104 90V189H153',a)+`<circle cx="104" cy="90" r="5" fill="${a?'#baabff':'#7d82a1'}"/>`;
 for(let i=0;i<3;i++){
   let x=153+i*103,v=sig[i+1];
   body+=wire(i===2?`M${x+54} 189H452V122H484`:`M${x+54} 189h49`,v);
   body+=`<path d="M${x} 161l44 28-44 28z" fill="url(#plate)" stroke="#beb1ff" stroke-width="2"/><circle cx="${x+49}" cy="189" r="5" fill="#363067" stroke="#beb1ff" stroke-width="2"/>`+label(x+75,160,'BCD'[i]+'='+v,v?'green':'lb')
 }
 body+=wire('M563 106H629',f,true)+`<path d="M473 66Q544 65 568 106Q544 147 473 146Q500 106 473 66Z" fill="url(#plate)" stroke="#b9b4ff" stroke-width="2"/>`+label(520,106,'≥1','chiptext')+pin(643,106,f,null,true)+label(643,70,'F');
 let rows=arr(12,i=>[i,...values(i)]),status=!f?'出现负脉冲':!a&&!z?'两路输入同时为 0':t===10&&d?'负脉冲结束':'输出保持高电平';
 let graph=`<rect x="${53+52*t}" y="3" width="52" height="190" rx="4" fill="${f?'#eeebff':'#ffe7e5'}"/>`;
 rows.forEach(([i])=>graph+=(i?`<path d="M${53+52*i} 3v190" stroke="#e1e3ec" stroke-dasharray="4 4"/>`:'')+label(79+i*52,210,i));
 for(let j=0;j<5;j++) graph+=`<path class="wave-left" d="M53 ${10+j*38}v22"/><path class="wave-zero" d="M53 ${32+j*38}h${52*rows.length}"/>`;
 for(let j=0;j<5;j++) graph+=label(23,21+j*38,'ABCDF'[j])+`<path class="wave-signal" d="M53 ${32+j*38-22*sigAt(0,j)}${rows.map(([i])=>`V${32+j*38-22*sigAt(i,j)}h52`).join('')}" fill="none" stroke="${j===4?'#e35e53':'#685ade'}" stroke-width="2.7"/>`;
 function sigAt(i,j){return rows[i][j+1]}
 return {pic:svg(690,body),value:`t = ${t}Δ　 F = <b>${f}</b>`,status,rule:'F = A + A′ = 1（稳态）',heads:['t / Δ','A','B','C','D','F'],rows:[rows[t]],current:0,title:'当前电平',wave:`<div class="waves"><h3>各级波形</h3><svg viewBox="0 0 700 228">${graph}</svg><small>每格 Δ，红线为输出 F。</small></div>`}
}
window.mountLab=(root,key,home=false,preset)=>{
 const example={adder:['full','搭建一位全加器'],mux:['unit74X153','试用 74X153'],ff:['divide','搭建 JK 二分频'],reg:['custom','设计四级移位计数器'],counter:['mod11','搭建模 11 计数器']}[key];
 const L=labs[key],add=key==='adder',mx=key==='mux',ff=key==='ff',ct=key==='counter',rg=key==='reg',hz=key==='hazard';
 const baseX=home?12:5,baseY=home?9:10;
 let s={k:key,span:defaultSpan,started:false,delta:1,n:ff?1:4,mod:11,q:0,type:'JK',mode:'扭环形',j:1,k0:1,t:add?4:0,trace:[[0,0]],x:mx?9:baseX,y:baseY,c:1},timer=0;
 if(add&&preset&&/^\d+,\d+,[01]$/.test(preset)){let [x,y,c]=preset.split(',').map(Number);if(x<16&&y<16)Object.assign(s,{x,y,c})}
 const control=(a,t,icon='',cls='',title='')=>`<button class="${cls}" data-act="${a}" title="${title||t}" aria-label="${title||t}">${icon?ic(icon,17,icon==='play'||icon==='pause'):''}${t}</button>`;
 const select=(id,opts,v,lab)=>`<label>${lab}<select data-act="${id}" aria-label="${lab}">${opts.map(p=>`<option ${v==p?'selected':''}>${p}</option>`).join('')}</select></label>`;
 function params(){
  const w=select('n',add?[1,2,3,4,5,6,7,8]:[2,3,4],s.n,'位宽');
  if(hz)return control('delay1','例 16 · 每门延迟 Δ','',s.delta?'selected':'')+control('delay0','零延迟对照','',s.delta?'':'selected')+select('moment',arr(12,i=>i),s.t,'时刻 t / Δ');
  if(add)return w+'<span>例 14</span>'+[[2,7,0],[5,10,1],[10,11,0]].map((p,i)=>control('preset'+i,`（${i+1}）${p[0]} + ${p[1]} + ${p[2]}`,'',s.n===4&&p.join()===[s.x,s.y,s.c].join()?'selected':'')).join('');
  if(mx)return '<span>例 21</span>'+[0,1].map(i=>control('mux'+i,'X₃ = '+i,'',s.x===(i?9:12)?'selected':'')).join('');
  if(ct)return select('mod',arr(15,i=>i+2),s.mod,'模数 M')+'<span>四位同步加法计数器</span>';
  if(rg)return w+select('mode',['串行','环形','扭环形'],s.mode,'反馈')+'<span>初态</span>'+[0,1,2**s.n-1].map(x=>control('initial'+x,bin(x,s.n))).join('');
  return select('type',['JK','D','T'],s.type,'触发器类型')+'<span>初态</span>'+[0,1].map(x=>control('initial'+x,'Q = '+x)).join('');
 }
 root.innerHTML=`${home?'':'<div class="labconfig row"></div>'}<div class="stage ${home?'compact':''}">
 <div class="stageleft">
 <div class="stagehead">${ic('wave',18)} 信号演示 <span></span>第${names[L.ch]}章 · ${['','','','','组合逻辑电路','触发器','时序逻辑电路'][L.ch]}</div>
 <h2></h2><p>${L.desc}</p>
 <div class="playbar row">${control('play','自动播放','play','play')}${control('step','单步','step')}${control('reset','','reset','restart','重置')}<span class="cb-rate"></span></div>
 <div class="footlab row">${home?`<a class="openlab" href="#lab/adder">进入实验室 ${ic('go',16)}</a><a href="#q/e4-14">查看例题 ${ic('next',15)}</a>`:`<a href="#q/e${L.ch}-${L.q}">第 ${L.ch} 章 · 例 ${L.q} ${ic('next',15)}</a>${example?'<a href="#build/'+example[0]+'">'+example[1]+' '+ic('go',15)+'</a>':''}`}</div>
 </div>
 <div class="stageright"><div class="drawing"></div><div class="result"></div></div>
 </div>${home?'':'<div class="labnotes"></div>'}`;
 const $=sel=>root.querySelector(sel);
 const rate=mountRate($('.cb-rate'),'step',()=>{if(timer)run()});
 const play=$('[data-act="play"]');
 function updatePlay(){
  const text=timer?'暂停播放':'自动播放';
  if(play.title===text)return;
  play.title=text;play.setAttribute('aria-label',text);
  play.innerHTML=ic(timer?'pause':'play',17,true)+text;
 }
 // 控件只挂载一次，自动播放刷新表格时保留滑杆的拖动和键盘焦点。
 let plot,waveBits,configMarkup;
 function mountWave(){
  $('.labtable').insertAdjacentHTML('beforeend',`<div class="waves labwave">
   <div class="labwave-head"><h3>输出波形</h3><div class="labwave-range">
    <button type="button" aria-label="少显示一格">−</button>
    <input type="range" min="${minSpan}" max="${maxSpan}" step="1" value="${s.span}" aria-label="波形显示格数">
    <button type="button" aria-label="多显示一格">+</button>
    <output></output><button type="button" title="恢复默认 ${defaultSpan} 格" aria-label="恢复默认 ${defaultSpan} 格">默认</button>
   </div></div><div class="labwave-plot"></div><small>0 表示初态，数字标在各次上升沿，每格半个周期。</small>
  </div>`);
  plot=$('.labwave-plot');
  const range=$('.labwave-range input'),num=$('.labwave-range output');
  const [less,more,reset]=root.querySelectorAll('.labwave-range button');
  function setSpan(n){
   s.span=Math.max(minSpan,Math.min(maxSpan,n));
   range.value=s.span;
   num.textContent=s.span+' 格';
   range.setAttribute('aria-valuetext',num.textContent);
   less.disabled=s.span===minSpan;more.disabled=s.span===maxSpan;
   if(plot.firstElementChild)drawWave()
  }
  less.onclick=()=>setSpan(s.span-1);more.onclick=()=>setSpan(s.span+1);
  reset.onclick=()=>setSpan(defaultSpan);
  range.oninput=range.onchange=()=>setSpan(range.valueAsNumber);
  setSpan(s.span)
 }
 function drawWave(){plot.innerHTML=wave(s,waveBits)}
 function render(){
  const focused=document.activeElement?.dataset?.act;
  let d=add?adder(s):mx?mux(s):hz?hazard(s):clocked(s);
  if(!home){
    const markup=params();
    if(!d.bits||configMarkup!==markup)$('.labconfig').innerHTML=configMarkup=markup;
    if(add){
      $('.labconfig').insertAdjacentHTML('beforeend',`<form class="numbers"><label>X<input required type="number" aria-label="X 的十进制值" title="十进制 0 至 ${2**s.n-1}" min="0" max="${2**s.n-1}" value="${s.x}" name="x"></label><label>Y<input required type="number" aria-label="Y 的十进制值" title="十进制 0 至 ${2**s.n-1}" min="0" max="${2**s.n-1}" value="${s.y}" name="y"></label>${select('cin',[0,1],s.c,'C₀')}<button type="submit">代入</button></form>`);
      const form=$('.numbers');
      form.onsubmit=e=>{e.preventDefault();stop();s.x=+form.elements.x.value;s.y=+form.elements.y.value;s.c=+form.querySelector('select').value;reset();render()};
      form.onfocusin=()=>{if(timer){stop();updatePlay()}};
    }
  }
  $('h2').textContent=(add||rg?s.n+' 位 ':ct?'模 '+s.mod+' ':ff?s.type+' ':'')+L.name;
  updatePlay();
  let dr=$('.drawing'),pos=dr.scrollLeft;
  dr.innerHTML=d.pic;
  const shown=dr.firstElementChild;
  if(d.width>708)shown.style.minWidth=d.width*.82+'px';
  if(!home&&add&&s.n>4)shown.style.minWidth=d.width*.73+'px';
  if(dr.scrollWidth>dr.clientWidth&&add){
   dr.scrollLeft=s.started&&s.t===s.n?0:s.t<s.n?Math.max(0,dr.scrollWidth*(1-(s.t-.5)/s.n)-dr.clientWidth/2):pos||dr.scrollWidth;
  }
  if(add&&s.started){
    const path=dr.querySelectorAll('path.wire')[4*(s.t-1)+3];
    if(path&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const trace=path.cloneNode();
      trace.setAttribute('class','signalpath');trace.setAttribute('pathLength','100');
      path.after(trace)
    }
  }
  $('.result').innerHTML=`<strong>${d.value}</strong>${home?'<span class="lights"><i></i>高电平<i></i>低电平</span>':`<span>${d.status}</span>`}`;
  if(focused)root.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true});
  if(home){$('.openlab').href='#lab/adder/'+[s.x,s.y,s.c].join(',');return}
  if(!$('.labnotes').firstElementChild){
   $('.labnotes').innerHTML=`<section class="panel labtable"><div class="labrecord"></div></section>
   <section class="panel labtext"><h3>工作原理</h3><p>${L.note}</p><div class="eq"></div><p>${L.link}</p><a class="more" href="#study/${L.ch}/${({adder:5,mux:3,reg:6,ff:3,counter:3,hazard:7})[key]}">复习相关知识点 ${ic('arrow',16)}</a></section>`;
   if(d.bits)mountWave()
  }
  $('.labrecord').innerHTML=`<div class="row spread"><h3>${d.title}</h3><small>${add?'由低位到高位':mx?'选通路径':hz?'逐门传输':'↑ 采样　↓ 保持'}</small></div><div class="overflow"><table><thead><tr>${d.heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${d.rows.map((r,i)=>`<tr class="${d.current===i?'current':''}">${r.map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</tbody></table></div>${d.wave||''}`;
  $('.labtext .eq').innerHTML=d.rule;
  if(plot){waveBits=d.bits;drawWave()}
 }
 function stop(){clearInterval(timer);timer=0}
 function run(){stop();timer=setInterval(tick,1000/rate.value)}
 function pause(){stop();updatePlay()}
 function visibility(){if(document.hidden)pause()}
 function reset(q=rg&&s.mode==='环形'?1:0){s.started=false;s.q=q;s.trace=[[0,q]];s.t=add?s.n:0}
 function tick(){
   if(add){s.started=true;s.t=s.t>=s.n?1:s.t+1;if(s.t===s.n)stop()}
   else if(mx)s.t=(s.t+1)%4;
   else if(hz){s.t=(s.t+1)%12;if(s.t===11)stop()}
   else{
    const before=s.q,rising=s.t%2===0;
    if(rising)s.q=next(s);
    s.trace.push([++s.t,s.q,rising?s.j:null,rising?s.k0:null,before]);
    if(s.trace.length>maxSpan)s.trace.shift()
   }
   render()
 }
 function operate(e){
  const el=e.target.closest('[data-pin],[data-act]');
  if(!el||el.closest('.numbers')||el.matches('select')&&e.type!=='change')return;
  let {pin:p,act:a}=el.dataset,was=timer;
  stop();
  if(p){
    const i='₀₁₂₃₄₅₆₇₈'.indexOf(p[1]);
    if(add){s.started=false;if(p[0]==='C')s.c^=1;else s[p[0].toLowerCase()]^=1<<i;s.t=s.n}
    else if(mx){if(p[0]==='S')s.t^=1<<i;else s.x^=1<<i}
    else if(p==='K')s.k0^=1;else s.j^=1
  }else if(a==='play'){
   if(!was){if(add&&s.t===s.n)s.t=0;run();tick();return}
  }else if(a==='step'){tick();return}
  else if(a==='reset'){reset();if(add){s.x=baseX%(2**s.n);s.y=baseY%(2**s.n);s.c=1}if(mx)s.x=9;if(ff||rg)s.j=s.k0=1}
  else if(a==='moment')s.t=Number(el.value);
  else if(a.startsWith('delay'))s.delta=Number(a.at(-1));
  else if(a.startsWith('preset')){s.n=4;[s.x,s.y,s.c]=[[2,7,0],[5,10,1],[10,11,0]][+a.at(-1)];reset()}
  else if(a.startsWith('initial'))reset(+a.slice(7));
  else if(a.startsWith('mux')){s.x=a==='mux0'?12:9;reset()}
  else{ s[a]=['n','mod'].includes(a)?+el.value:el.value;
   if(add){s.x=2**s.n-1;s.y=0;s.c=1} reset() }
  render();
  if(e.type==='keydown')root.querySelector('[data-pin="'+p+'"]')?.focus()
 }
 const onkey=e=>{if(e.target.matches('[data-pin]')&&[' ','Enter'].includes(e.key)){e.preventDefault();operate(e)}};
 root.setAttribute('data-study-pause','');
 root.addEventListener('study:pause',pause);
 document.addEventListener('visibilitychange',visibility);
 root.addEventListener('click',operate);root.addEventListener('change',operate);root.addEventListener('keydown',onkey);
 render();
 return ()=>{
  root.removeAttribute('data-study-pause');root.removeEventListener('study:pause',pause);
  stop();rate.destroy();document.removeEventListener('visibilitychange',visibility);root.removeEventListener('click',operate);root.removeEventListener('change',operate);root.removeEventListener('keydown',onkey)}
}
})()
