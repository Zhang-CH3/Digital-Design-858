/* 门电路、组合逻辑。图中同名端点相连，交叉处以圆点表示节点。 */
(()=>{
'use strict'
const {add,table,svg}=window.StudyVisuals
const ink='#354364',blue='#6251d6',teal='#007d68',amber='#b65a13',faint='#8796b4',grid='#d2dbee',lilac='#f3f1ff',mint='#e8f8f3',sand='#fff4e6'
const each=(a,fn)=>a.map(fn).join('')
const sub=i=>String(i).replace(/\d/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n])
const bits=(n,len)=>n.toString(2).padStart(len,'0')
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const tx=(x,y,v,c=ink,s=15,w=500)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'" font-weight="'+w+'">'+esc(v)+'</text>'
const path=(d,c=ink,w=2,fill='none',at='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+at+'/>'
const box=(x,y,w,h,fill=lilac,c=blue,r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.8"/>'
const dot=(x,y,c=ink,r=3,fill=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="1.6"/>'
const inv=(x,y,c=ink)=>dot(x,y,c,4,'white')
const L=(x,y,u,v,c=ink,w=2)=>path('M'+x+' '+y+'L'+u+' '+v,c,w)
const H=(x,y,u,c=ink,w=2)=>L(x,y,u,y,c,w)
const V=(x,y,v,c=ink,w=2)=>L(x,y,x,v,c,w)
const ground=(x,y)=>V(x,y,y+6)+path('M'+(x-10)+' '+(y+6)+'h20l-10 10z')
const vcc=(x,y,label='VDD')=>tx(x,y,label,ink,14,650)+H(x-12,y+15,x+12)+V(x,y+15,y+25)
const resistor=(x,y)=>path('M'+x+' '+y+'v6l-6 4 12 6 -12 6 12 6 -6 4v6')
const arr=(x,y,c=ink)=>path('M'+(x-6)+' '+(y-4)+'l6 4 -6 4',c)
const arrow=(x,y,u,c=ink)=>H(x,y,u,c)+arr(u,y,c)
const chip=(x,y,w,h,name,c=blue)=>box(x,y,w,h,c===teal?mint:lilac,c,4)+tx(x+w/2,y+18,name,c,15,700)
function gate(x,y,name,neg=false,c=blue){
 const body=name==='&'?'M0 -22h23a22 22 0 0 1 0 44H0z':name==='!'?'M0 -21L45 0 0 21Z':'M-4 -22Q28 -24 45 0Q28 24 -4 22Q9 0 -4 -22Z'
 return '<g transform="translate('+x+' '+y+')">'+path(body,c,2,c===teal?mint:lilac)+(name==='xor'?path('M-10 -22Q3 0 -10 22',c):'')+(neg?inv(49,0,c):'')+'</g>'
}
function mos(x,y,p,pin,active=null,side=1){
 const c=active==null?ink:active?teal:faint
 const d=path('M0 -30V-13H-12V13H0V30M-18 -16V16M-44 0H'+(p?-26:-18),c,active?3:2)+(p?inv(-22,0,c):'')
 return '<g transform="translate('+x+' '+y+') scale('+side+' 1)">'+d+'</g>'+(pin?tx(x-57*side,y,pin,c,15,650):'')
}
function draw(id,title,w,h,d,desc,min=.8*w){add('c34-'+id,title,svg(w,h,title,d,min),desc)}
function tb(id,title,head,body,caption){add('c34-'+id,title,table(head,body),caption)}
function pick(id,title,names,first,render,caption){
 const bar='<div class="sv-choices" role="group" aria-label="'+title+'">'+each(names,(name,i)=>'<button type="button" aria-pressed="'+(first===i)+'">'+name+'</button>')+'</div>'
 add('c34-'+id,title,bar+'<div class="sv-output">'+render(first)+'</div>',caption(first),el=>{
  const out=el.querySelector('.sv-output'),line=el.querySelector('.sv-result'),buttons=el.querySelectorAll('button')
  line.setAttribute('aria-live','polite')
  buttons.forEach((b,i)=>b.onclick=()=>{
   const left=out.querySelector('.sv-scroll')?.scrollLeft||0
   buttons.forEach((a,j)=>a.setAttribute('aria-pressed',i===j?'true':'false'))
   out.innerHTML=render(i)
   out.querySelector('.sv-scroll').scrollLeft=left
   line.textContent=caption(i)
  })
 })
}
{
 let d=each([[32,144,'低电平',mint,teal],[176,216,'未定义区',sand,amber],[392,234,'高电平',lilac,blue]],([x,w,n,f,c])=>box(x,38,w,42,f,c,2)+tx(x+w/2,60,n,c,15,650))
 d+=each([[32,'0'],[176,'0.8'],[392,'2.0'],[626,'3.3']],([x,s])=>V(x,81,91)+tx(x,106,s+' V'))
 d+=tx(374,14,'1.9 V',amber,15,700)+path('M374 26v15m-4 -6l4 6 4 -6',amber)
 draw('level','例 8 · 电压落在哪一段',660,126,d,'负逻辑交换高电平与低电平的含义，两个门限之间的电压仍没有确定的逻辑值。')
 tb('duality','表 3-1 至表 3-3 · 同一行的电压保持不变',['电平 AB','电平 F','正逻辑 AB','正逻辑 F','负逻辑 AB','负逻辑 F'],[0,1,2,3].map(i=>[bits(i,2).replace(/0/g,'L').replace(/1/g,'H'),i===3?'L':'H',bits(i,2),+(i!==3),bits(3-i,2),+(i===3)]),'正逻辑按与非读，负逻辑按或非读。')
 pick('switch','受控开关 · 反相输出',['A = 0','A = 1'],0,i=>{
  let z=1-i,d=vcc(141,13)+V(141,38,47)+V(141,91,145)+V(141,189,202)+ground(141,202)
  for(const j of [0,1]){
   const y=47+98*j,c=i===j?teal:faint
   d+=dot(141,y,c)+dot(141,y+44,c)+L(141,y,141+(i===j?0:28),y+44,c,3)+tx(76,y+22,j?'下拉':'上拉')+tx(226,y+22,i===j?'接通':'断开',c,15,650)
  }
  d+=dot(141,118,teal)+H(141,118,266,teal)+tx(303,118,'Z = '+z,teal,16,700)
  return svg(352,231,'两条互补控制的通路',d,272)
 },i=>i?'下拉接地，Z 为低电平。':'上拉接电源，Z 为高电平。')
 tb('series','器件功能号与系列名',['器件','系列','功能','输入数'],[['74HC00','HC','与非','2'],['74LS00','LS','与非','2'],['74LS08','LS','与','2']],'同一芯片含多组门。表中的输入数按单个门计。')
}
// 图 3-1 至 3-3，电源在上，地在下。各开关的输入用同名端表示。
{
 const stage=(x,y)=>mos(x,y,true,'')+mos(x,y+76,false,'')+V(x,y+30,y+46)+V(x-44,y,y+76)+dot(x-44,y+38)+dot(x,y+38)
 const graph=i=>{
  const a=i>>1,b=i&1
  let d=''
  for(const [j,x] of [100,320,540].entries()){
   const z=+!(j===0?a:j===1?a||b:a&&b)
   d+=vcc(x,19,'VDD = +5 V')+tx(x,388,['反相器','或非门','与非门'][j],blue,16,650)
   if(!j){
    d+=V(x,44,90)+mos(x,120,true,'',!a)+V(x,150,230)+mos(x,260,false,'',a)+V(x,290,344)+V(x-44,120,260)+H(x-68,190,x-44)+dot(x-44,190)+tx(x-80,190,'A')
   }else if(j===1){
    d+=mos(x,74,true,'A',!a)+mos(x,134,true,'B',!b)+V(x,164,216)+H(x-36,216,x+36)+H(x-36,318,x+36)
    for(const k of [0,1]){
     const u=x+(k?36:-36)
     d+=V(u,216,237)+mos(u,267,false,k?'B':'A',k?b:a,k?-1:1)+V(u,297,318)
    }
    d+=V(x,318,344)+dot(x,216)+dot(x,318)
   }else{
    d+=H(x-36,44,x+36)+H(x-36,164,x+36)
    for(const k of [0,1]){
     const u=x+(k?36:-36)
     d+=V(u,44,74)+mos(u,104,true,k?'B':'A',!(k?b:a),k?-1:1)+V(u,134,164)
    }
    d+=dot(x,44)+dot(x,164)+V(x,164,224)+mos(x,254,false,'A',a)+mos(x,314,false,'B',b)
   }
   d+=H(x,190,x+46,z?blue:teal)+dot(x,190)+tx(x+74,190,'Z='+z,z?blue:teal,15,700)+ground(x,344)
  }
  return svg(656,413,'三种 CMOS 门，绿色的管子导通，灰色的管子截止',d,523)
 }
 pick('mos','图 3-1 至 3-3 · 哪些晶体管导通',['AB = 00','01','10','11'],1,graph,i=>'绿色导通，灰色截止。反相器只看 A。'+['A、B 均为低，三路输出都接到电源。','B 管接通或非门的下拉支路，与非门的串联支路仍断开。','A 管接通或非门的下拉支路，与非门的串联支路仍断开。','两个下拉网络都导通，三路输出都接地。'][i])
 let d=vcc(210,14)+H(131,39,289)+dot(210,39)+V(131,39,69)+mos(131,99,true,'A')+V(131,129,159)+mos(289,69,true,'B',null,-1)+mos(289,129,true,'C',null,-1)+H(131,159,289)+dot(210,159)+V(210,159,181)+dot(210,181)+H(210,181,363)+tx(380,181,'Z',teal,17,700)
 d+=mos(210,211,false,'A')+H(131,241,289)+dot(210,241)+mos(131,271,false,'B')+mos(289,271,false,'C',null,-1)+H(131,301,289)+dot(210,301)+ground(210,301)
 draw('mos6','例 12 · 三只上拉管和三只下拉管',420,334,d,"同名输入相连。下拉为 A 串接 B、C 的并联支路，上拉为 A 与 B、C 的串联支路并联。")
 d=vcc(202,14)+H(111,39,293)+dot(202,39)+stage(111,69)+stage(293,69)+H(111,175,293)+dot(202,175)+ground(202,175)
 d+=tx(23,107,'A')+H(37,107,67)+H(111,107,249)+tx(181,90,'A′',blue,16,650)+H(293,107,362)+tx(378,107,'Z',teal,16,650)
 draw('buffer','图 3-5 · 两级 CMOS 反相器',404,208,d,'中间节点是 A′，再反相一次便有 Z = A。')
}
{
 pick('tgmux','图 3-7 · 传输门选择数据',['S = 0','S = 1'],0,s=>{
  let d=V(401,79,223)+dot(401,151)+H(401,151,468,teal,3)+tx(503,151,s?'Z = B':'Z = A',teal,16,700)
  for(const j of [0,1]){
   const y=79+144*j,c=s===j?teal:faint
   d+=tx(38,y,j?'B':'A',c,17,700)+H(54,y,230,c,2.6)+H(296,y,401,c,2.6)
   d+=V(230,y-11,y+11,c)+V(296,y-11,y+11,c)+H(229,y-11,297,c)+H(229,y+11,297,c)
   d+=H(229,y-18,297)+H(229,y+18,297)+inv(263,y-22)+V(263,y-26,y-38)+V(263,y+18,y+38)
   d+=tx(263,y-52,(j?'S′ = ':'S = ')+(j?1-s:s),blue)+tx(263,y+52,(j?'S = ':'S′ = ')+(j?s:1-s),blue)+tx(351,y-22,s===j?'接通':'断开',c)
  }
  d+=tx(34,151,'S')+H(51,151,80)+gate(80,151,'!',true)+H(133,151,159)+tx(177,151,'S′')
  return svg(544,301,'两只传输门按互补信号交替开关',d,409)
 },s=>s?'S 为 1，下支路接通，Z 随 B。':'S 为 0，上支路接通，Z 随 A。')
 let d=tx(36,25,'输出')+tx(457,217,'输入')
 d+=path('M63 25V205H476',faint,1.2,'none','stroke-dasharray="1 3"')
 d+=path('M63 52H325V176H462',blue,3)+path('M462 176H192V52H63',teal,2.7)
 d+=path('M192 176V205M325 176V205',faint,1.5,'none','stroke-dasharray="3 4"')
 d+=tx(192,224,'VT−',teal)+tx(325,224,'VT+',blue)+tx(24,52,'H')+tx(24,176,'L')
 d+=tx(258,104,'滞后电压')+path('M198 126H319m-7 -5 7 5 -7 5M205 121l-7 5 7 5',amber)
 d+=tx(258,33,'升压',blue)+arr(287,52,blue)+tx(258,157,'降压',teal)+path('M248 171l-7 5 7 5',teal)
 draw('schmitt','施密特触发反相器 · 两个转换电平',492,248,d,'紫线从左向右读，绿线从右向左读。两门限之间，同一输入电压可能对应两种输出，取决于此前的变化方向。')
 pick('bus','三态输出 · 哪一路在驱动 Y',['011','101','110','111'],0,i=>{
  let d=V(334,60,240)+H(334,150,379)+tx(414,150,'Y = '+('ABCZ'[i]),i===3?amber:teal,16,700)
  for(let j=0;j<3;j++){
   const y=60+90*j,c=i===j?teal:faint
   d+=tx(50,y,'ABC'[j],c,16,700)+H(66,y,178,c)+gate(178,y,'!',false,c)+H(223,y,334,c,i===j?3:1.6)+dot(334,y)
   d+=inv(199,y-15,ink)+V(199,y-19,y-34)+H(140,y-34,199)+tx(100,y-34,'X'+sub(j+1)+' = '+(i===j?0:1),blue)
  }
  return svg(464,275,'图 3-13 三个低有效使能端，共用 Y',d,368)
 },i=>'X₁X₂X₃ = '+['011','101','110','111'][i]+'。'+(i===3?'三个输出都处于高阻态。':'只有第 '+(i+1)+' 路被使能。'))
 d=vcc(202,15,'VCC')+resistor(202,40)+tx(242,58,'R')+V(202,78,104)+H(118,104,341)+dot(202,104)+tx(358,104,'Y',teal,16,700)
 for(const [x,p] of [[118,'A'],[286,'B']])d+=dot(x,104)+V(x,104,130)+mos(x,160,false,p)+ground(x,190)
 draw('open','漏极开路 · 两路共用一个上拉电阻',395,225,d,"A、B 是两只输出管的栅极信号。两路分别上拉时输出为 A′ 和 B′。共线后 $Y=A'B'$，任一管导通都把 Y 拉低。")
 d=vcc(187,14,'VCC = 5 V')+resistor(187,39)+tx(224,56,'R')+V(187,77,88)+path('M175 88h24l-12 19z',amber,2,sand)+H(175,107,199)+tx(123,99,'LED',amber)
 d+=path('M205 94l12 -12m-6 0h6v6M214 101l12 -12m-6 0h6v6',amber)+V(187,107,121)+dot(187,121)+H(187,121,274)+tx(292,121,'Z')
 d+=mos(187,151,false,'A')+mos(187,211,false,'B')+ground(187,241)
 draw('led','图 3-17 · 上拉支路串接 LED',346,272,d,'A、B 同为 1 时，两只 NMOS 都导通，电流经电阻和 LED 流向地。',298)
 d=tx(102,18,'门 1',blue,16,650)+tx(405,18,'门 2',blue,16,650)+tx(249,17,'输出驱动输入')
 d+=H(39,60,81)+gate(81,60,'!',true)+arrow(134,60,383)+gate(383,60,'!',true)+H(436,60,469)
 d+=tx(102,108,'VOHmin1',blue)+tx(102,163,'VOLmax1',blue)+tx(405,108,'VIHmin2',teal)+tx(405,163,'VILmax2',teal)
 d+=arrow(344,108,349,teal)+H(159,108,345,teal)+path('M349 163H155l6 -4m-6 4 6 4',teal)
 d+=tx(249,92,'高态相减',teal)+tx(249,147,'低态相减',teal)
 draw('margin','图 3-8 · 用两端的极限值计算噪声容限',504,192,d,'箭头起点的电压减去终点电压。信号由门 1 送到门 2。')
 d=vcc(262,12,'VCC = 5 V')+resistor(262,37)+V(262,75,131)+resistor(262,131)+ground(262,169)
 d+=gate(85,103,'&',true)+tx(107,62,'74HC00',blue)+H(37,94,85)+H(37,112,85)+H(138,103,355)+dot(262,103)
 d+=tx(354,54,'R₁ = 1 kΩ')+tx(354,150,'R₂ = 1 kΩ')+tx(382,103,'Vout',teal)
 draw('load','图 3-9 · 两个电阻接到同一输出端',424,206,d,'取输出节点列电流平衡。高态时下方电阻所需电流由上方电阻和门共同提供，低态时多余电流流向门内。')
 d=gate(195,70,'or',true)+H(55,60,196)+H(125,80,196)+V(125,80,115)+resistor(125,115)+ground(125,153)+H(248,70,325)
 d+=tx(35,60,'VI')+tx(166,45,'A')+tx(166,97,'B')+tx(76,133,'R1')+tx(345,70,'Y',teal,16,700)
 draw('unused','图 3-10 · 或非门的空余输入下拉',380,184,d,'A 接输入，B 经电阻接地。B 保持为低电平，输出随 A 反相。')
 d=''
 for(let i=0;i<6;i++){
  const x=56+i*93
  d+=gate(x,83,'&',true)+tx(x+20,23,'1')+path('M'+(x+20)+' 39h-39V72H'+x)+tx(x+25,134,i%2?'↑':'↓',i%2?blue:teal,23,700)
  d+=i===0?H(10,94,x):path('M'+(x-40)+' 83h10V94H'+x)
 }
 d+=H(574,83,645)+tx(25,115,'IN ↑')+tx(615,63,'OUT ↑')
 draw('delay','图 3-18 · 六级与非门的一端都接 1',654,155,d,'输入上升时，第 1、3、5 级输出下降，第 2、4、6 级输出上升。',520)
 function pair(x,y,label,kind='&'){
  return tx(x-67,y-11,label[0])+tx(x-67,y+11,label[1])+H(x-48,y-11,x+1)+H(x-48,y+11,x+1)+gate(x,y,kind)
 }
 function tree(x,y,kind){
  return pair(x,y,['A','B'],kind)+pair(x,y+100,['C','D'],kind)+path('M'+(x+45)+' '+y+'h32v39h43M'+(x+45)+' '+(y+100)+'h32v-39h43')+gate(x+119,y+50,kind)+H(x+164,y+50,x+219)+tx(x+235,y+50,'F',teal,16,650)
 }
 d=pair(100,75,['A','B'],'xor')+path('M145 75h62M163 115h23V97h21M251 86h62M267 126h24V108h22')+gate(206,86,'xor')+gate(312,97,'xor')+H(357,97,404)+tx(421,97,'F',teal)
 d+=tx(146,115,'C')+tx(250,126,'D')+tx(232,20,'串行链 · 最长 3 级',blue,16,700)+tx(232,172,'平衡树 · 最长 2 级',teal,16,700)+tree(140,223,'xor')
 draw('tree','四输入奇偶校验 · 同样三只异或门',463,367,d,'串行链上 A 和 B 要经过三只门，D 只经过一只。平衡树的每一路都经过两只门。')
 draw('fanin','四路输入分为两组',395,189,tree(110,45,'&'),'三只二输入与门，最大扇入为 2，最长路径经过两级门。')
}
// 组合电路。标注相同信号名的分支在电气上相连。
{
 function vote(neg){
  let d=gate(360,134,neg?'&':'or',neg,teal)+H(neg?413:405,134,460,teal)+tx(479,134,'F',teal,16,700)
  const pair=[[0,1],[0,2],[1,2]]
  for(let j=0;j<3;j++){
   const y=51+83*j,x=44+39*j
   d+=V(x,38,[123,206,228][j])+tx(x,20,'ABC'[j],blue,16,700)+gate(190,y,'&',neg)
   for(let k=0;k<2;k++){
    const u=44+39*pair[j][k],v=y-11+22*k
    d+=H(u,v,190)+dot(u,v)
   }
   d+=path('M'+(neg?243:235)+' '+y+'H318V'+(121+j*13)+'H'+(neg?360:363))
   d+=tx(276,y-15,['AB','AC','BC'][j]+(neg?'′':'')).replace(/>(AB|AC|BC)′</,'>($1)′<')
  }
  return d
 }
 draw('major','从三个与门读出多数决',503,260,vote(false),'三条支路只要有一条为 1，输出就为 1。实心点表示相连。')
 draw('nandvote','图 4-3 · 四只与非门实现多数决',503,260,vote(true),'与上一节的与或结构逐线对照。每个一级门的输出都取反，末级用三输入与非门。')
 const table8=Array.from({length:8},(_,i)=>{
  const a=i>>2,b=i>>1&1,c=i&1,n=1-a*b,p=1-a*c*n,r=1-b*c*n
  return [a,b,c,n,p,r,a^b^c,1-n*p*r]
 })
 tb('fatab','从中间节点到和与进位',['A','B','C','N','P','R','F','H'],table8,'输入 111 时，N 为 0，P、R 都为 1，故 F 和 H 都为 1。')
 let d=''
 function group(x,y,inputs,out,carry=false){
   let s=gate(x,y,'&',true,carry?teal:blue)
   inputs.forEach((v,j)=>{
    const z=y+(j-(inputs.length-1)/2)*19
    s+=tx(x-47,z,v,ink,13,650)+H(x-27,z,x)
   })
   return s+H(x+53,y,x+80)+tx(x+94,y,out,carry?teal:ink,14,650)
 }
 d+=group(73,199,['A','B'],'N')+group(241,141,['A','C','N'],'P')+group(241,257,['B','C','N'],'R')
 d+=group(425,78,['A','N','P'],'U')+group(425,156,['C','P','R'],'V')+group(425,234,['B','N','R'],'W')+group(425,312,['N','P','R'],'H',true)
 d+=group(609,156,['U','V','W'],'F',true)
 d+=each([97,265,449,633],(x,i)=>tx(x,21,'第 '+(i+1)+' 级',blue,15,650))
 draw('nandfa','图 4-1 · 按级重画八只与非门',733,352,d,'同名节点相连。为减少长线，将上三支路的输出依次记为 U、V、W。末级求 (UVW)′，进位 H 直接从第三级取出。',630)
 tb('dc','例 24 · 未用输入如何影响最低位',['输入','允许任取','要求全 0','说明'],[['0101','1','1','5 加 4，得 9'],['1001','1','1','9 加 4，得 13'],['1011','1','0','未用码'],['1111','1','0','未用码']],'两种方案的有效输入完全相同，差别在于能否把未用输入当成无关项。')
 pick('encode','74×148 · 低有效请求的判读',['I₃、I₁','I₇、I₃','仅 I₀','无请求'],0,i=>{
  const active=[[3,1],[7,3],[0],[]][i],idx=active[0],code=idx===undefined?'111':bits(7-idx,3)
  let s=chip(149,13,173,281,'74×148')
  for(let j=0;j<8;j++){
   const y=59+j*26,value=+!active.includes(j),c=j===idx?teal:!value?amber:ink
   s+=tx(79,y,value,c,16,700)+H(96,y,141,c,j===idx?3:2)+inv(145,y)+tx(178,y,'I'+sub(j),c,15,650)
  }
  s+=tx(79,271,'0')+H(96,271,141)+inv(145,271)+tx(178,271,'EI')
  const lines=[['A₀',code[2]],['A₁',code[1]],['A₂',code[0]],['GS',+!active.length],['EO',+!!active.length]]
  s+=each(lines,([label,v],j)=>{
   const y=[78,115,152,234,271][j],c=+v?teal:ink
   return tx(292,y,label)+inv(326,y)+H(330,y,382,c)+tx(406,y,v,c,16,700)
  })
  return svg(469,308,'74×148 的 EI 接 0，按 I7 到 I0 判优先级',s,349)
 },i=>['I₃ 优先，编号 011 取反得 100。','I₇ 优先，编号 111 取反得 000。','I₀ 请求，地址为 111，GS 为 0。','没有请求，地址也为 111，GS 为 1，EO 为 0。'][i])
 d=''
 for(let j=0;j<4;j++){
  const y=9+98*j,c=j===1?teal:ink
  d+=chip(154,y,157,78,'74×148',j===1?teal:blue)+tx(69,y+19,'第 '+(3-j)+' 组',c,15,650)+tx(66,y+53,'请求 '+(31-j*8)+'～'+(24-j*8),c,14)+H(120,y+53,154,c)
  d+=tx(175,y+32,'EI')+inv(150,y+32)+H(132,y+32,146)+tx(285,y+32,'GS')+inv(315,y+32)+H(319,y+32,366)+tx(388,y+32,+((j!==1)),c)
  d+=tx(285,y+58,'EO')+inv(315,y+58)+H(319,y+58,348)+tx(388,y+58,+!!j,c)
  if(j!==3)d+=path('M348 '+(y+58)+'v30H132v42')
 }
 d+=tx(112,41,0)+tx(465,139,'本组获选',teal,15,700)
 draw('chain','图 4-5 · 四片编码器的使能链',531,398,d,'以第 3 组空闲、第 2 组有请求为例。图中只展开使能链。后两组 EI 均为 1，即使有请求也不参与编码。')
 function dec(x,y,idx){
  let s=chip(x,y,153,198,'74×138')
  for(let k=0;k<6;k++){
    const l=y+44+27*k
    s+=tx(x+31,l,['G1','G2A','G2B','A','B','C'][k],ink,14)+([1,2].includes(k)?inv(x-4,l):'')+H(x-50,l,x-([1,2].includes(k)?8:0))
    s+=tx(x-91,l,idx[k],k<3?blue:ink,14,650)
  }
  for(let k=0;k<8;k++)s+=tx(x+128,y+39+21*k,'Y'+k,ink,13)+inv(x+157,y+39+21*k)
  return s
 }
 d=dec(157,10,['1','N₃','EN_L','N₀','N₁','N₂'])+dec(157,229,['N₃','EN_L','0','N₀','N₁','N₂'])
 for(let i=0;i<16;i++){
  const y=49+Math.floor(i/8)*219+(i%8)*21
  d+=H(318,y,361)+tx(416,y,'DEC'+i+'_L',teal,13)
 }
 draw('4x16','图 4-6 · 两片 74×138 扩成 4–16 译码器',488,441,d,'EN_L = 0 时允许译码。N₃ = 1 时下片工作，若 N₂N₁N₀ = 010，输出 DEC10_L 为 0。')
 d=dec(151,16,['D','B','0','E','C','A'])
 const addr=[0,1,3,4,6]
 d+=box(455,78,50,111,mint,teal,2)+tx(480,133,'&',teal,17,650)+inv(509,133,teal)+H(513,133,554,teal)+tx(572,133,'F',teal,16,700)
 d+=each(addr,(i,j)=>path('M312 '+(55+i*21)+'H'+(346+j*14)+'V'+(90+j*21)+'H455',ink,1.85))
 draw('decode5','例 27 · 两个变量用于使能，三个变量用于地址',600,231,d,'图中相邻芯片引脚的字母是端名，框外字母是函数变量。五个输出送入与非门，若只用八输入与非门，剩余三端置 1。')
}
{
 let d=chip(169,12,162,301,'74×151')
 const data=['1','Z','0','Z','Z','0','Z','Z′']
 for(let j=0;j<8;j++){
  const y=53+21*j
  d+=tx(116,y,data[j],teal,15,700)+H(138,y,169)+tx(196,y,'D'+j)
 }
 d+=tx(112,222,'0')+H(132,222,161)+inv(165,222)+tx(196,222,'EN')
 d+=tx(302,115,'Y')+H(331,115,394,teal)+tx(417,115,'F',teal,17,700)
 d+=tx(302,170,'Y')+inv(335,170)+H(339,170,394)+tx(417,170,'F′')
 d+=each(['W','X','Y'],(v,j)=>tx(102,247+j*23,v,blue,15,650)+H(133,247+j*23,169)+tx(211,247+j*23,'CBA'[j]+' (S'+(2-j)+')',ink,14))
 d+=tx(423,42,'固定 WXY',blue,14,650)+tx(423,66,'变动 Z',blue,14,650)
 add('c34-mux151','例 29 · 由成对的最小项确定输入',svg(510,326,'74×151 的三根地址端与八路数据',d,393)+table(['WXY','对应编号','Z = 0','Z = 1','数据端'],data.map((v,i)=>[bits(i,3),2*i+'、'+(2*i+1),+[0,7].includes(i),+[0,1,3,4,6].includes(i),'D'+sub(i)+' = '+v])),'同相输出接 F。表格按普通二进制次序排列，即使从卡诺图读数，也要恢复数据端的编号顺序。')
 d=''
 for(let i=0;i<4;i++){
  let y=20+86*i
  d+=chip(154,y,143,66,'74×153 · '+(i<2?'甲':'乙'))+tx(76,y+40,'D'+sub(4*i)+'～D'+sub(4*i+3))+H(113,y+40,154)+tx(187,y+42,(1+i%2)+'Cⱼ')+tx(268,y+42,(1+i%2)+'Y')
  d+=path('M297 '+(y+42)+'H'+[342,366,366,342][i]+'V'+(118+i*47)+'H424')
 }
 d+=chip(424,77,141,210,'74×153 · 丙',teal)+each([0,1,2,3],i=>tx(454,118+i*47,'1C'+i))+tx(538,190,'1Y')+H(565,190,605)+tx(623,190,'Y',teal)
 d+=tx(223,373,'甲、乙用 S₁S₀ 寻址',blue)+tx(495,317,'丙用 S₃S₂ 寻址',teal)
 draw('expand','自测十四 · 两级选择实现十六选一',646,396,d,'甲、乙各用两组，丙用第一组。每个使用单元的 G 接低电平，B、A 分别接本级高、低地址位。',540)
 d=''
 for(let i=0;i<3;i++){
   const x=65+i*214
   d+=chip(x,96,165,148,'74×85')+tx(x+82,16,['低四位','中四位','高四位'][i],blue,15,650)
   for(let j=0;j<2;j++){
    let l=x+39+j*84
    d+=tx(l,47,(j?'YD':'XD')+'['+(i*4+3)+'..'+(i*4)+']',ink,13,600)+V(l,64,96,ink,3)+tx(l,79,j?'B':'A',teal,12,700).replace('x="'+l+'"','x="'+(l+13)+'"')
   }
   for(let j=0;j<3;j++){
     const y=145+j*33,v=['A<B','A>B','A=B'][j]
     d+=tx(x+38,y,v+'IN',ink,13)+tx(x+137,y,v,ink,13)+H(x-49,y,x,blue)+H(x+165,y,x+214,blue)+arr(x+214,y,blue)
     if(!i)d+=tx(15,y-14,j===2?1:0,blue,13,700)
     if(i===2)d+=tx(x+201,y-15,['XLTY','XGTY','XEQY'][j],teal,12,700)
   }
 }
 draw('compare','图 4-12 · 三片 74×85 串联比较',730,264,d,'最低位片预置为相等。每一级都接收来自较低位组的三根比较线，最高位组给出总结果。',620)
 d=gate(155,63,'xor')+gate(369,74,'xor')+gate(155,221,'&')+gate(369,145,'&')+gate(518,199,'or',false,teal)
 d+=tx(32,52,'X')+tx(32,74,'Y')+tx(32,156,'CIN')
 d+=H(49,52,156)+H(49,74,156)+path('M86 52V210H155M117 74V232H155')+dot(86,52)+dot(117,74)
 d+=H(200,63,370)+path('M246 63V134H369')+dot(246,63)+tx(275,43,'X ⊕ Y',blue,15,700)
 d+=H(57,156,369)+path('M307 156V85H370')+dot(307,156)
 d+=H(414,74,563,teal)+tx(596,74,'S',teal,16,700)
 d+=path('M414 145H471V188H519M200 221H471V210H519')+H(563,199,600,teal)+tx(633,199,'COUT',teal,15,700)
 d+=each([[178,27],[391,38],[178,257],[391,180],[540,236]],([x,y],i)=>tx(x,y,['①','②','③','④','⑤'][i],amber,17,700))
 draw('fagates','一位全加器 · 沿共享支路数门',674,283,d,'①、②为异或门，③、④为与门，⑤为或门。①的输出同时送给②、④。交叉处有实点才连接。',556)
 pick('283','图 4-14、4-15 · 加法与减法',['加法','减法'],0,i=>{
   let s=chip(211,13,171,300,'74×283')
   for(let j=0;j<4;j++){
     const y=57+j*26,z=y+113
     s+=tx(62,y,'X'+j)+H(87,y,211)+tx(241,y,'A'+(j+1))+tx(349,y,'S'+(j+1))+H(382,y,444,teal)+tx(463,y,'S'+j,teal)
     s+=tx(62,z,'Y'+j)+H(87,z,211)+tx(241,z,'B'+(j+1))
     if(i)s+=path('M130 '+(z-11)+'l23 11 -23 11Z',blue,1.8,lilac)+inv(157,z,blue)
   }
   s+=tx(64,282,i?'1':'CIN')+H(92,282,211)+tx(241,282,'C0')+tx(349,282,'C4')+H(382,282,445)+tx(465,282,i?'bout':'C3',teal)
   return svg(513,328,'74×283 加减法连线，最低位接到 A1、B1',s,402)
 },i=>i?'减法时每个 Y 输入都先取反，C0 接 1。bout 为低时发生借位。':'加法时输入直接送入 A、B，C0 接外来进位，C4 是最高进位。')
 d=tx(28,42,'A')+H(44,42,450)+dot(85,42)+V(85,42,125)
 d+=gate(449,53,'or',false,teal)+H(494,53,539,teal)+tx(558,53,'F',teal,17,700)
 for(let j=0;j<3;j++){
  const x=115+j*105
  d+=H(j?x-52:85,125,x)+gate(x,125,'!',true)+tx(x+76,105,'BCD'[j],blue,15,650)
 }
 d+=path('M378 125H413V64H450')
 draw('hazard','图 4-16 · 在或门处重新会合的两条路径',582,175,d,'上方直接送入 A，下方经过三个反相器得到 D。沿途信号从左到右为 B、C、D。')
 pick('map','图 4-19 · 消除相切处的冒险',['原电路','加入一致项'],0,i=>{
   const order=['00','01','11','10']
   let s=tx(71,19,'AB')+tx(22,52,'CD')+path('M18 12L81 64')
   for(let j=0;j<4;j++){
     s+=tx(126+74*j,42,order[j])+tx(53,93+j*56,order[j])
     for(let k=0;k<4;k++){
      const x=89+74*k,y=65+56*j,n=parseInt(order[k]+order[j],2)
      s+=box(x,y,74,56,'white',grid,0)+tx(x+37,y+28,[7,11,13,14,15].includes(n)?1:'',ink,17,700)
     }
   }
   s+=box(244,190,59,92,'none',blue,13)+box(169,184,134,42,'none',teal,13)
   s+=box(252,126,42,i?90:44,'none',amber,13)+box(i?262:324,193,i?111:40,21+12,'none',amber,12)
   return svg(422,308,'AB 为列，CD 为行，橙色圈表示相切处两项的覆盖',s,335)
 },i=>i?'扩圈后，ABD 与 ACD 分别把 1101、1011 和 1111 连在同一圈内。':'橙色两格各自成圈，均与 1111 相邻。')
}

// 例 36 和例 33。斜杠上的数字表示并行线数。
{
 const bus=(x,y,u,n=4,c=ink)=>H(x,y,u,c,2.7)+L((x+u)/2-4,y+6,(x+u)/2+4,y-6,c)+tx((x+u)/2-7,y-13,n,c,13)
 let d=chip(104,111,128,164,'74×85')+chip(473,111,127,164,'74×157',teal)
 for(let k=0;k<2;k++){
  const y=162+42*k,pin='AB'[k],a='XY'[k]
  d+=tx(20,y,a)+bus(36,y,104)+tx(126,y,pin)+tx(390,y,a)+bus(406,y,473)+tx(495,y,pin)
 }
 d+=each([131,169,207],(x,i)=>tx(x,248,'<=>'[i])+tx(x,297,'010'[i])+V(x,275,285))
 d+=tx(200,162,'A>B')+path('M232 162H260V65H307')+tx(271,140,'P',teal)+tx(262,43,'M')+H(277,43,307)+gate(306,54,'xor')+path('M351 54H537V111',teal)+tx(537,151,'S',teal)
 d+=tx(537,251,'G')+inv(537,279)+V(537,283,296)+tx(537,308,'0')+tx(580,184,'Y')+bus(600,184,663,4,teal)+tx(679,184,'Z',teal)
 draw('max','例 36 · 一个异或门切换较大值和较小值',704,333,d,'两片芯片的 A、B 分别接同一组 X、Y。比较器下方依次为小于、等于、大于级联输入。S 为 0 选 A，S 为 1 选 B。',570)
 d=chip(91,24,145,180,'74×283')+chip(457,24,145,180,'74×283',teal)
 for(let i=0;i<2;i++){
  const y=80+i*59
  d+=tx(22,y,'XY'[i])+bus(39,y,91)+tx(111,y,'AB'[i])+tx(477,y,'AB'[i])
 }
 for(const x of [163,529])d+=tx(x,182,'C0')+V(x,204,226)+tx(x,241,'0')
 d+=tx(208,80,'S')+bus(236,80,457)+dot(301,80)+path('M301 80V266')+tx(336,219,'S₃～S₁',ink,14)
 d+=tx(208,139,'C4')+path('M236 139H258V266')+box(191,266,250,55,sand,amber)+tx(316,294,'F = C4 + S₃(S₂ + S₁)',amber,16,650)
 d+=tx(581,80,'S')+bus(602,80,665,4,teal)+tx(694,80,'个位',teal,16,650)
 d+=path('M441 294H617',teal,2.5)+dot(480,294,teal)+path('M480 294V258H410V139H457',teal)+tx(429,121,'0FF0',teal,15,650)+tx(651,294,'十位',teal,16,650)
 draw('bcd','例 33 · 把十进制进位与二进制进位分开',732,345,d,'修正信号 F 为 1 时，第二片的 B4 至 B1 分别为 0、1、1、0。十位由 F 给出，第二片 C4 不接。',590)
}
})();
