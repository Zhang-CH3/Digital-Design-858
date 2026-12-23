/* 章节学习 · 锁存器、触发器与状态机。符号及引脚按曾洁教材。 */
(()=>{
'use strict';
const {add,table,svg}=window.StudyVisuals;
const ink='#344469',blue='#5145c9',sea='#007e70',heat='#aa5413',mute='#6d7997',key='#eeecff',mint='#e1f8f1',sand='#fff3df';
const t=(x,y,v,c=ink,z=15,b=false)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+z+'"'+(b?' font-weight="700"':'')+'>'+v+'</text>';
const d=(s,c=ink,w=1.9,f='none',ex='')=>'<path d="'+s+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" fill="'+f+'" '+ex+'/>';
const wire=(x,y,u,v,c)=>d('M'+x+' '+y+'L'+u+' '+v,c);
const dot=(x,y,c=ink,r=3.4,f=c)=>'<circle cx="'+x+'" cy="'+y+'" fill="'+f+'" r="'+r+'" stroke="'+c+'" stroke-width="1.7"/>';
const ring=(x,y)=>dot(x,y,ink,4,'white');
const rect=(x,y,w,h,f=key,c=blue,r=9)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="1.7" rx="'+r+'"/>';
const g=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>';
const inv=(x,y)=>g(x,y,d('M0 -13L27 0 0 13Z',ink,1.8,'white')+ring(31,0));
const gate=(x,y,k='and',neg=false)=>g(x,y,d(k==='or'?'M-6 -21 Q35 -24 55 0 Q35 24 -6 21 Q10 0 -6 -21Z':'M0 -21H33 A22 21 0 0 1 33 21H0Z',ink,1.9,'white')+(neg?ring(59,0):''));
const clock=(x,y)=>g(x,y,d('M0 -7L10 0 0 7'));
const txt=(x,y,v,c=blue)=>t(x,y,v,c,16,true);
const badge=(x,y,label,c=sea,f=mint,w=38)=>rect(x-w/2,y-13,w,26,f,'none',6)+txt(x,y,label,c);
const arrow=(s,x,y,dx,dy,c=ink)=>d(s,c,1.9)+'<g transform="translate('+x+' '+y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+')">'+d('M0 0L-8 -4V4Z',c,1,c)+'</g>';
const edge=(x,y,u,v,c=ink)=>arrow('M'+x+' '+y+'L'+u+' '+v,u,v,u-x,v-y,c);
const bit=(n,k)=>n.toString(2).padStart(k,'0');
const color=v=>v===1?sea:v===0?ink:heat;
const signal=(x,y,u,v,n)=>wire(x,y,u,v,color(n))+badge(u+22,v,n,color(n),n===1?mint:n===0?'#eff2fa':sand,28);
const tabs=(labels,fn)=>{
 const buttons='<div class="sv-choices" role="group" aria-label="切换图例">'+labels.map((l,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+l+'</button>').join('')+'</div>';
 const first=fn(0);
 return [buttons+'<div data-frame>'+first[0]+'</div>',first[1],el=>{
  const btn=[...el.querySelectorAll('.sv-choices button')],view=el.querySelector('[data-frame]'),cap=el.querySelector('.sv-result');
  cap.setAttribute('aria-live','polite');
  btn.forEach((b,i)=>b.onclick=()=>{
   const [frame,note]=fn(i);view.innerHTML=frame;cap.textContent=note;
   btn.forEach((v,k)=>v.setAttribute('aria-pressed',String(i===k)));
  });
 }];
};
function traces(rows,n,marks,label){
 const w=580,h=rows.length*55+53,x=i=>76+i*(w-103)/n;
 let body=d('M76 10V'+(h-36)+'H'+(w-18),mute,1.45,'none','stroke-dasharray="0.4 3"');
 for(let i=0;i<=n;i++)body+=t(x(i),h-16,i,mute,12);
 for(const j of marks)body+=d('M'+x(j)+' 7V'+(h-38),blue,1.2,'none','stroke-dasharray="4 5"');
 rows.forEach(([id,pulses,c],k)=>{
  const y=k*55+48;
  body+=t(37,y-13,id,c,16,true);
  let path='M76 '+y;
  for(const [start,end] of pulses)path+='H'+x(start)+'v-27H'+x(end)+(end===n?'':'v27');
  if(!pulses.length||pulses[pulses.length-1][1]!==n)path+='H'+x(n);
  body+=d(path,c,2.35);
 });
 return svg(w,h,label,body,470);
}
const clk=[['CLK',[[2,4],[6,8],[10,12]],blue],['D',[[1,3],[5,5.5],[7,9],[9.5,11]],ink]];
add('c56-compare','同一条 D 波形，两种记忆方式',
 traces([...clk,['锁存',[[2,3],[7,11]],heat],['触发',[[2,6],[10,12]],sea]],12,[2,6,10],'初态为 0。锁存器高电平透明，触发器只在上升沿读取 D。'),
 '横坐标为时刻，虚线标出上升沿。把 CLK 同时接高有效锁存器的 C 和正边沿触发器的时钟端。时刻 3，前者随 D 变低，后者保留 1 到时刻 6。');
/* 上、下门输入相反，反馈线交叉处没有连接点。 */
function latchPair(nor=false,q,qn){
 let s=gate(0,50,nor?'or':'and',true)+gate(0,198,nor?'or':'and',true);
 const a=q===undefined?blue:color(q),b=qn===undefined?sea:color(qn);
 s+=d('M63 50H100V89L-35 158V188H0',a,2.15)+dot(100,50,a);
 s+=d('M63 198H100V159L-35 90V60H0',b,2.15)+dot(100,198,b);
 s+=t(24,14,'G1',mute,14,true)+t(24,235,'G2',mute,14,true);
 return s;
}
add('c56-sr','S-R 锁存器 · 交叉反馈的两只或非门',...tabs(
 ['初态','① 置位','② 保持','③ 复位','禁用','同时解除'],i=>{
 const [s,r,q,qn,info]=[
  [0,0,0,1,'设初态 Q = 0。G2 输出 1，反馈到 G1，保证 Q 仍为 0。'],
  [1,0,1,0,'先看下门。S 变为 1，G2 输出 QN 降为 0。G1 的两个输入都为 0，Q 升为 1，再反馈到 G2。'],
  [0,0,1,0,'撤去 S 后，G2 仍收到 Q = 1。现在输入和初态图相同，输出却不同，电路记住了置位操作。'],
  [0,1,0,1,'先看上门。R 变为 1，迫使 Q 变为 0。G2 的两个输入为 0，QN 变为 1。'],
  [1,1,0,0,'每只或非门各有一个输入为 1，两输出同时为 0，已失去互补关系。'],
  [0,0,'?','?','从禁用组合同时解除时，两门都可能先翻转。若不知道实际延迟差异，无法预言最后的稳态。']
 ][i];
 let a=g(220,0,latchPair(true,q,qn));
 for(const [y,n,id] of [[40,r,'R'],[208,s,'S']])a+=wire(100,y,221,y,color(n))+badge(81,y,n,color(n),n===1?mint:key,30)+txt(42,y,id);
 for(const [y,n,id] of [[50,q,'Q'],[198,qn,'QN']])a+=signal(320,y,395,y,n)+txt(471,y,id);
 return [svg(523,250,'图 5-1 的或非门锁存器，'+info,a,410),info];
}));
add('c56-srtab','功能表与状态表并读',
 table(['$S$','$R$','$Q^{n+1}$','$QN^{n+1}$','操作'],[[0,0,'$Q^n$','$QN^n$','保持'],[0,1,0,1,'复位'],[1,0,1,0,'置位'],[1,1,0,0,'禁用']])+
 table(['$S$','$R$','现态为 0 时的次态','现态为 1 时的次态'],[[0,0,0,1],[0,1,0,0],[1,0,1,1],[1,1,'$d$','$d$']]),
 '上表读实际门输出，下表按原书表 5-2 填允许的状态转移。禁用行的 $d$ 用于化简，不能据此指定同时解除后的状态。');
add('c56-srw','沿反馈逐步画波形',
 traces([['S',[[1,3],[8,10]],blue],['R',[[5,6],[9,11]],heat],['Q',[[1,5],[8,9]],sea],['QN',[[0,1],[5,8],[10,12]],ink]],12,[1,5,8,9,10,11],'交叉或非门锁存器在禁用后先撤 S，最终复位。'),
 '初态 Q = 0，忽略门延迟。时刻 9 至 10，两输入均为 1，Q 和 QN 均为 0。时刻 10 先撤 S，R 仍有效，QN 应立即回到 1。');
function enabled(isD){
 let s=g(360,0,latchPair());
 s+=gate(190,50,'and',true)+gate(190,198,'and',true);
 s+=txt(30,40,isD?'D':'S')+wire(49,40,190,40,blue);
 s+=txt(30,124,'C')+d('M49 124H145M145 60H190M145 60V188H190',heat)+dot(145,124,heat);
 if(isD)s+=dot(85,40,blue)+d('M85 40V208H100',blue)+inv(100,208)+wire(135,208,190,208,blue)+t(114,235,'G5',mute);
 else s+=txt(30,208,'R')+wire(49,208,190,208,blue);
 return svg(580,250,(isD?'D':'S-R')+' 锁存器的与非门电路',s+t(213,14,'G3',mute)+t(213,235,'G4',mute)+d('M253 50H292V40H360M253 198H292V208H360')+wire(460,50,520,50,blue)+wire(460,198,520,198,sea)+txt(551,50,'Q')+txt(551,198,'QN'),455);
}
add('c56-enable','把使能端加在输入级',...tabs(['带使能的 S-R 锁存器','带使能的 D 锁存器'],i=>[enabled(i),i?'图 5-10 的数据端按图 5-12 标 D。令 S = D、R = D′，输入级只能传递置位或复位中的一种。':'图 5-6。C = 0 时 G3、G4 同时输出 1，后级的两只与非门保持。C = 1 时，S、R 各经一次反相到达后级。']));
function dl(x,name){
 return g(x,37,rect(0,0,96,94,'white',ink,1)+txt(18,20,'D')+txt(18,74,'C')+txt(78,20,'Q')+txt(78,74,'Q')+ring(100,74)+t(48,-19,name,mute));
}
add('c56-master','两个 D 锁存器构成正边沿 D 触发器',
 svg(574,194,'图 5-14。主级接反相时钟，从级接两次反相的时钟。',dl(170,'主锁存器')+dl(378,'从锁存器')+
 txt(42,57,'D')+wire(60,57,170,57,blue)+wire(266,57,378,57,blue)+txt(321,40,'QM')+
 wire(474,57,523,57,sea)+wire(482,111,523,111,sea)+txt(546,57,'Q',sea)+txt(546,111,'QN',sea)+txt(42,163,'CLK')+
 wire(68,163,91,163)+inv(91,163)+wire(126,163,291,163)+dot(144,163)+d('M144 163V111H170')+inv(291,163)+d('M326 163H350V111H378'),439)+
 traces([...clk,['QM',[[1,4],[5,5.5],[8,9],[9.5,12]],heat],['Q',[[2,6],[10,12]],sea]],12,[2,6,10],'主从两级的 D、QM 和 Q 波形'),
 '按图 5-14、5-15 的方法，初态全 0，忽略延迟。时刻 5 至 5.5 的窄脉冲通过了主级，但在上升沿 6 到达前已结束，从级没有输出这个脉冲。');
function useD(jk){
 let s=rect(382,72,96,100,'white',ink,1)+txt(410,95,'D')+txt(452,95,'Q')+txt(452,151,'Q')+ring(482,151)+clock(382,151)+t(417,151,'C');
 s+=gate(128,69)+gate(128,153)+gate(260,95,'or')+d('M183 69H215V85H261M183 153H233V105H261M315 95H382');
 s+=d('M478 95H554M486 151H554')+txt(581,95,'Q')+txt(581,151,'QN')+txt(37,213,'CLK')+d('M63 213H355V151H382');
 if(!jk){
  s+=txt(25,79,'T')+d('M44 79H67M53 79V143H128')+dot(53,79)+inv(67,79)+wire(102,79,128,79);
  s+=d('M525 95V19H102V59H128',sea)+dot(525,95,sea)+d('M525 151V193H103V163H128',blue)+dot(525,151,blue);
 }else{
  s+=txt(25,79,'J')+wire(44,79,128,79)+txt(25,143,'K')+wire(44,143,67,143)+inv(67,143)+wire(102,143,128,143);
  s+=d('M525 95V19H107V163H128',sea)+dot(525,95,sea)+d('M527 151V193H57V59H128',blue)+dot(527,151,blue);
 }
 return svg(612,241,'两路反馈经与或逻辑送到正边沿 D 触发器',s+t(162,34,jk?'J·Q′':'T′·Q',blue)+t(163,188,jk?'K′·Q':'T·Q′',blue),460);
}
add('c56-Dconvert','由 D 触发器的反馈电路读出特征方程',...tabs(['T 型','J-K 型'],i=>[useD(i),i?'对照图 5-20，以特征方程接线。J 与反相输出相与，K 取反后与 Q 相与。两支路相或就是 D。':'图 5-17。T = 0 时上支路选 Q，T = 1 时下支路选 Q′。只有在有效沿，D 端上的这个值才成为新的 Q。']));
add('c56-edge','正边沿 J-K 触发器 · 四种操作',
 traces([['CLK',[[2,3],[5,6],[8,9],[11,12]],blue],['J',[[1,4],[7,10]],ink],['K',[[7,12]],heat],['Q',[[2,8]],sea]],12,[2,5,8,11],'上升沿依次置位、保持、翻转、复位'),
 '初态 Q = 0。横轴时刻 2、5、8、11 的 JK 依次为 10、00、11、01。次态为 1、1、0、0。末次复位时输出已经为 0，所以看不到新的跳变。');
add('c56-excite','从目标转移反查已有触发器的输入',
 table(['$Q^n$','$Q^{n+1}$','所需 $D$','所需 $T$','所需 $J$','所需 $K$'],[[0,0,0,0,0,'$d$'],[0,1,1,1,1,'$d$'],[1,0,0,1,'$d$',1],[1,1,1,0,'$d$',0]]),
 '对照表 5-4、表 6-12、表 6-19。$d$ 表示这一输入可任选。例如从 1 到 0，令 $K=1$ 即可，$J=0$ 实现清零，$J=1$ 实现翻转。');
function chip74(x,pins){
 let s=rect(66,52,142,106,'white',ink,1)+txt(86,83,'D')+txt(103,127,'CLK')+clock(66,127)+txt(186,83,'Q')+txt(186,127,'Q')+ring(212,127);
 s+=t(140,68,'PR',sea)+t(140,142,'CLR',sea)+ring(140,48)+ring(140,162)+d('M140 44V9M140 166V201M7 83H66M7 127H66M208 83H267M216 127H267');
 for(const [i,[u,v]] of [[40,70],[40,114],[153,30],[153,183],[240,70],[240,114]].entries())s+=t(u,v,pins[i],mute,13,true);
 return g(x,0,s);
}
add('c56-chip','74×74 · 两个正边沿 D 触发器',
 svg(582,208,'图 5-27，低电平有效的 PR 位于上方，CLR 位于下方。',chip74(10,[2,3,4,1,5,6])+chip74(298,[12,11,10,13,9,8]),472),
 '小圆圈表示低有效输入或反相输出，线旁数字为引脚号。第一组的 PR、CLR 分别为 4、1 脚，第二组分别为 10、13 脚。');
/* Arrowheads are part of each path group. No global SVG identifiers. */
function state(x,y,id,out,initial=false,r=24){
 return dot(x,y,initial?sea:blue,r,initial?mint:key)+txt(x,y-(out==null?0:8),id,initial?sea:blue)+(out==null?'':t(x,y+10,'Z='+out,ink,12));
}
function models(){
 const a=rect(145,46,116,77,key,blue)+rect(332,46,107,77,mint,sea)+rect(515,46,101,77,key,blue);
 return svg(680,203,'图 6-1。输入与现态求激励，时钟沿更新状态。',a+t(203,70,'次态逻辑')+txt(203,98,'F')+t(385,70,'状态存储器')+txt(385,98,'S',sea)+t(565,70,'输出逻辑')+txt(566,98,'G')+txt(24,73,'I')+
 edge(43,73,145,73)+edge(261,85,332,85)+txt(296,67,'E')+edge(439,85,515,85,sea)+txt(475,68,'S',sea)+dot(472,85,sea)+
 d('M472 85V145H107V102',sea)+edge(107,102,145,102,sea)+edge(616,85,657,85)+txt(667,85,'O')+
 txt(46,180,'时钟')+wire(76,180,385,180)+edge(385,180,385,123)+
 d('M78 73V19H565V44',heat,1.8,'none','stroke-dasharray="5 5"')+dot(78,73)+edge(565,30,565,46,heat)+t(636,19,'仅米立型',heat,13),550);
}
add('c56-models','同步状态机 · 沿信号找出三组关系',models(),'现态沿绿色反馈线参与计算。米立型还有图中橙色虚线这一路输入，摩尔型没有这条直达输出逻辑的通路。');
const words='10100110'.split('').map(Number);
const mealy={A:['B0','D1'],B:['A1','C1'],C:['B1','D0'],D:['A0','C1']};
const moore={A:['A','B'],B:['B','C'],C:['C','D'],D:['D','A']};
function follow(machine,start,isMoore){
 let before=start;
 return words.map(x=>{
  const [next,o]=machine[before][x],row=[before,next,isMoore?+(before==='D'):+o];
  before=next;return row;
 });
}
function mealyMoore(isMoore){
 const turns=isMoore?follow(moore,'B',true):follow(mealy,'A',false);
 let s='';
 const pts=[[171,55],[399,55],[399,214],[171,214]];
 if(isMoore){
  s+=edge(195,55,375,55)+t(286,41,'1')+edge(399,79,399,190)+t(417,131,'1')+edge(375,214,195,214)+t(286,199,'1')+edge(171,190,171,79)+t(154,131,'1');
  s+=arrow('M151 41C57 -17 78 125 148 66',148,66,70,-59)+t(82,54,'0')+arrow('M419 41C513 -17 492 125 422 66',422,66,-70,-59)+t(488,54,'0')+
     arrow('M151 228C57 286 78 144 148 203',148,203,70,59)+t(82,215,'0')+arrow('M419 228C513 286 492 144 422 203',422,203,-70,59)+t(488,215,'0');
 }else{
  s+=edge(192,45,378,45)+t(285,30,'0 / 0')+edge(378,65,192,65)+t(285,82,'0 / 1');
  s+=edge(161,76,161,193)+t(129,135,'1 / 1')+edge(181,193,181,76)+t(215,135,'0 / 0');
  s+=edge(389,76,389,193)+t(355,135,'1 / 1')+edge(409,193,409,76)+t(443,135,'0 / 1');
  s+=edge(378,204,192,204)+t(285,188,'1 / 0')+edge(192,224,378,224)+t(285,240,'1 / 1');
 }
 pts.forEach(([x,y],i)=>{s+=state(x,y,'ABCD'[i],isMoore?+(i===3):null,i===(isMoore?1:0))});
 const label=isMoore?'Moore 型，初态 B，输出在圈内':'Mealy 型，初态 A，弧上标 X / Z';
 return [svg(570,265,label,s,393)+table(['时钟',1,2,3,4,5,6,7,8],[['输入 X',...words],...['现态 S','次态 S*','输出 Z'].map((v,i)=>[v,...turns.map(a=>a[i])])]),isMoore?'图 6-4、表 6-4。初态 B 在首个有效沿前输出 0。输入 1 时转入 C。第 3 个沿后才进入 D，故按现态读出的第 4 个输出为 1。':'图 6-3、表 6-2。初态 A，弧上标输入 / 输出。第一个输入为 1，输出 1，沿后转入 D。第二个输入为 0，输出 0，沿后回 A。'];
}
add('c56-map','同一串输入 · 沿有向弧逐个读出状态',...tabs(['米立型 Mealy','摩尔型 Moore'],mealyMoore));
function jkBank(){
 let s='';
 for(let i=0;i<3;i++){
  const x=77+i*206;
  s+=rect(x,49,101,104,'white',ink,1)+txt(x+18,67,'J')+txt(x+18,135,'K')+txt(x+77,67,'Q')+txt(x+77,135,'Q')+ring(x+105,135)+clock(x,101)+ring(x-4,101)+t(x+33,101,'CLK',blue,13);
  s+=wire(x+101,67,x+150,67,sea)+t(x+128,53,'Q'+i,sea,14,true)+wire(x+109,135,x+150,135,blue)+t(x+132,120,'Q'+i+'′',blue,14,true);
  s+=d('M'+(x-8)+' 101h-27V262')+dot(x-35,262);
 }
 s+=txt(19,262,'CP')+wire(35,262,454,262);
 s+=d('M38 67H77M59 67V18H267V67H283')+dot(59,67)+t(29,67,'1');
 s+=dot(212,135,blue)+d('M212 135V34H472V67H489',blue);
 s+=dot(415,67,sea)+d('M415 67H451V135H489',sea);
 s+=dot(421,135,blue)+d('M421 135V187H59V135H77',blue)+dot(620,135,blue)+d('M620 135V219H267V135H283',blue);
 s+=t(129,169,'FF0',mute,13)+t(335,169,'FF1',mute,13)+t(541,169,'FF2',mute,13);
 return svg(670,288,'图 6-5。三个 J-K 触发器共用下降沿，J0 和 J1 接 1，J2 接反相 Q0。',s,554);
}
add('c56-analysis','图 6-5 · 先认出共同的下降沿',jkBank(),'从每个 J、K 端逆向追线，圆点表示接通。按原书位序写 $Q_2Q_1Q_0$ 时，右侧 FF2 是最高位。');
function cycles(sets,label){
 const width=650,delta=sets.length>2?84:91;
 let s='';
 sets.forEach((set,j)=>{
  const y=33+delta*j,hue=j?heat:sea;
  const count=set.length,left=count===1?315:78, step=count===1?0:Math.min(105,488/(count-1)),last=left+(count-1)*step;
  for(let i=0;i<count;i++){
    const x=left+i*step;
    s+=rect(x-27,y-17,54,34,j?sand:mint,hue,8)+t(x,y,set[i],hue,15,true);
    if(i<count-1)s+=edge(x+27,y,x+step-27,y,hue);
  }
  if(count===1)s+=arrow('M342 '+y+'c40 0 38 38 0 38h-27v-21',315,y+17,0,-21,hue);
  else s+=arrow('M'+last+' '+(y+17)+'v20H'+left+'v-20',left,y+17,0,-20,hue);
 });
 return svg(width,sets.length*delta,label,s,565);
}
add('c56-cycle','任意编码计数器 · 检查环外三个状态',
 svg(610,232,'图 6-6。000 和 100 都先到 111，下一步进 011。',(()=>{
  let s='';
  for(const [i,x,y] of [[0,56,38],[4,56,166],[7,175,102],[3,300,102],[1,415,45],[2,535,45],[5,535,171],[6,415,171]])
   s+=rect(x-28,y-18,56,36,[0,4,7].includes(i)?sand:mint,[0,4,7].includes(i)?heat:sea)+t(x,y,bit(i,3));
  return s+edge(84,38,147,94,heat)+edge(84,166,147,110,heat)+edge(203,102,272,102,heat)+edge(328,95,387,45)+edge(443,45,507,45)+edge(535,63,535,153)+edge(507,171,443,171)+edge(387,171,324,120);
 })(),497),
 '绿色为 5 个计数状态。环外从 000 或 100 开始最多经过两个下降沿进入有效循环。若从 111 开始，只需一个下降沿。');
function mixed(){
 let s='';
 for(const [y,id] of [[54,'D'],[240,'T']]){
  s+=rect(365,y,92,85,'white',ink,1)+txt(385,y+19,id)+txt(434,y+19,'Q')+txt(434,y+65,'Q')+ring(461,y+65)+clock(365,y+65)+t(399,y+65,'C');
 }
 s+=wire(457,73,507,73)+txt(483,57,'Q0')+wire(465,119,499,119)+txt(487,105,'Q0′')+wire(457,259,508,259)+txt(482,242,'Q1')+wire(465,305,499,305)+txt(489,291,'Q1′');
 s+=gate(191,121,'or')+gate(275,73)+gate(254,259,'or')+gate(161,231)+gate(161,289)+gate(548,151);
 s+=d('M330 73H365M309 259H365M246 121H258V83H275M216 231H234V249H254M216 289H234V269H254');
 s+=txt(22,63,'X')+d('M37 63H275M62 63V299H161M62 221H80')+inv(80,221)+wire(115,221,161,221)+dot(62,63)+dot(62,221);
 s+=d('M508 259V192H107V131H191M107 192V241H161M508 259H530V161H548',sea)+dot(508,259,sea)+dot(107,192,sea);
 s+=d('M499 119V165H134V111H191',blue)+dot(507,73)+d('M507 73V20H147V279H161M499 305V336H131V289H161')+d('M507 73H530V141H548')+wire(603,151,630,151)+txt(644,151,'Z');
 s+=txt(32,358,'CLK')+d('M60 358H347V119H365M347 305H365')+dot(347,305)+t(332,55,'D0',mute)+t(334,242,'T1',mute);
 return svg(664,378,'图 6-7，D、T 激励电路与输出门',s,550);
}
add('c56-mixed','图 6-7 · 同一时钟下的 D 和 T',mixed(),
 '上支路送 D0，下支路送 T1，右边的与门直接读两位现态。下方三输入与门接 X、Q0 和 Q1′。');
function runDetector(){
 let s='';
 for(let i=0;i<4;i++)s+=state(75+i*143,76,'ACBD'[i],+(i===3),i===0);
 for(let i=0;i<3;i++)s+=edge(99+i*143,76,194+i*143,76)+t(146+i*143,62,'1');
 s+=arrow('M57 60C2 2 1 117 51 86',51,86,50,-31)+t(17,62,'0');
 s+=arrow('M522 60C577 2 578 117 528 86',528,86,-50,-31)+t(565,62,'1');
 for(let i=1;i<=3;i++){
  const y=85+i*38,x=75+i*143,v=75+(2-i)*13,j=i===2?100:96;
  s+=arrow('M'+x+' 100V'+y+'H'+v+'V'+j,v,j,0,-1)+t(x-20,y-13,'0');
 }
 return svg(580,218,'图 6-8，输入 1 从 A 到 C 到 B 到 D，输入 0 全部回 A。',s,428);
}
add('c56-ones','从表 6-7 恢复图 6-8',
 table(['现态','$Q_0Q_1$','$X=0$ 的次态','$X=1$ 的次态','$Z$'],[['A','00','A','C',0],['B','01','A','D',0],['C','10','A','B',0],['D','11','A','D',1]])+
 runDetector(),'从 A 出发。圈内标输出，弧上标 X。只要连续收到三个 1，沿后就进入 D。此后每多一个 1 都留在 D。');
add('c56-cover','检查一个现态的三条出边',...tabs(['找出错误','核对修正'],i=>{
 const f=i?['X′Y′','X′Y','X']:['X′','X′Y','XY'];
 let s=state(83,120,'S',null,true);
 for(const [j,y] of [33,120,207].entries()){
  s+=state(276,y,'ABC'[j])+edge(106,120+(j-1)*9,252,y)+badge(183,103+(j-1)*48,f[j],blue,key,65);
 }
 s+=txt(425,35,'Y')+txt(387,67,'0')+txt(475,67,'1')+txt(321,142,'X');
 for(let k=0;k<4;k++){
  const x=387+88*(k%2),y=k<2?111:173,v=(i?['A','B','C','C']:['A','A、B','漏','C'])[k];
  const miss=v.length>1||v==='漏';
  if(k%2===0)s+=t(333,y,k<2?'0':'1');
  s+=rect(x-41,y-29,82,58,miss?sand:mint,miss?heat:sea,4)+txt(x,y,v,miss?heat:sea);
 }
 return [svg(555,244,'检查出边的条件覆盖，卡诺图以 X 为行、Y 为列。',s,446),i?'按此例预定的去向，令 00 去 A、01 去 B，所有 1 开头的输入都去 C。四个输入组合各有一个确定去向。':'只检查 S 的出边，不考虑输出。XY = 01 时满足两个条件，XY = 10 时没有条件成立。修正前须先确定这两格的预期去向。'];
}));
add('c56-serial','串行加法 · 列出进位与和位',
 table(['进位现态','00','01','10','11'],[['0','0 / 0','0 / 1','0 / 1','1 / 0'],['1','0 / 1','1 / 0','1 / 0','1 / 1']]),
 '按附录参考试题九第四题。列头为输入位 $AB$，每格为新进位 / 和位。米立型直接按此表输出。摩尔型还要用状态记下刚得到的和位。');
add('c56-repair','模 6 计数器 · 未用状态的三种去向',...tabs(['成本最小','打断无效循环','风险最小'],i=>{
 let a=cycles([['000','001','011','111','110','100']],'同一有效循环');
 const next=[['101','010'],['111','010'],['000','000']][i];
 let s=t(55,65,'未用态',mute,14);
 for(let j=0;j<2;j++){
  const x=139+j*245;
  s+=rect(x-33,45,66,40,sand,heat)+txt(x,65,['010','101'][j],heat)+edge(x+33,65,x+91,65);
  const ok=!['101','010'].includes(next[j]);
  s+=rect(x+91,45,66,40,ok?mint:sand,ok?sea:heat)+txt(x+124,65,next[j],ok?sea:heat);
 }
 a+=svg(650,103,'环外状态 010 和 101 的次态',s,565);
 return [a,['P139。两个未用态彼此转移，形成另一个闭环，不能自启动。','P139。将 010 的后继改为 111，101 经过 010 也能进入有效环。','P140。先将两个未用态的次态都指定为 000，再求激励方程。'][i]];
}));
function overlap(yes){
 let s='';
 for(let i=0;i<3;i++)s+=state(87+i*202,118,'S'+i,null,i===0);
 s+=edge(111,118,265,118)+t(188,103,'0 / 0')+edge(313,118,467,118)+t(390,103,'1 / 0');
 s+=arrow('M71 100C-6 28 2 179 64 125',64,125,62,-54)+t(29,69,'1 / 0');
 s+=arrow('M275 98C244 57 337 57 303 98',303,98,-53,86)+t(357,80,'0 / 0');
 s+=arrow('M491 94V26H87V94',87,94,0,1)+t(426,13,'1 / 0');
 const x=yes?289:87;
 s+=arrow('M491 142V195H'+x+'V142',x,142,0,-53,sea)+t((x+491)/2,178,'0 / 1',sea,16,true);
 return svg(565,216,'检测 010 的米立型状态图，命中后回到 S'+(+yes),s,440);
}
add('c56-overlap','例 20 · 检测 010，最后一个 0 怎样处理？',...tabs(['允许重叠','不可重叠'],i=>[
 overlap(!i)+table(['输入 X',0,1,0,1,0],[['次态','S1','S2',i?'S0':'S1',i?'S0':'S2','S1'],['输出 Z',0,0,1,0,i?0:1]]),
 i?'绿色弧回 S0，已匹配的末位不再使用。第 4 位为 1，仍在 S0，第 5 位只匹配到首个 0。':'绿色弧回 S1，保留末位 0。输入 01010 时，第 3 位完成第一次检测，第 5 位又完成一次。弧上标 X / Z。'
]));
function shiftReg(){
 let s='';
 for(let k=0;k<4;k++){
  const x=50+k*152;
  s+=rect(x,65,78,90,'white',ink,1)+txt(x+16,85,'D')+txt(x+61,85,'Q')+txt(x+61,135,'Q')+ring(x+82,135)+clock(x,135)+t(x+29,135,'C')+t(x+39,174,'FF'+k,mute,13);
  s+=wire(x+78,85,x+(k===3?121:152),85,sea)+txt(x+107,68,'Q'+k,sea);
  s+=d('M'+x+' 135h-16V203')+dot(x-16,203);
 }
 s+=d('M627 85V22H23V85H50',sea)+dot(627,85,sea)+t(315,39,'Q3 直接反馈到 FF0 的 D 端',sea,14)+t(17,222,'CLK',blue,13)+wire(17,203,490,203);
 return svg(659,240,'图 6-22，四个 D 触发器共用正沿时钟，Q3 反馈到最低位输入。',s,561);
}
function twisted(){
 let s=rect(204,40,150,270,'white',ink,2)+txt(279,22,'74×194')+txt(80,78,'CLOCK')+txt(75,106,'RESET_L')+txt(51,134,'+5 V')+
 d('M117 78H204M117 106H196M83 134H92l5 -6 10 12 10 -12 10 12 10 -12 5 6H204M204 162H151V177M141 177H161M145 180H157M149 183H153')+ring(200,106)+clock(204,78);
 for(const [i,[id,no]] of [['CLK',11],['CLR',1],['S1',10],['S0',9],['LIN',7],['D',6],['C',5],['B',4],['A',3],['RIN',2]].entries()){
  const y=[78,106,134,162,187,209,229,249,269,291][i];
  s+=t(238,y,id,blue,14)+t(188,y-8,no,mute,11);
  if(i>=4)s+=wire(169,y,204,y);
 }
 for(let i=0;i<4;i++){
  const y=116+42*i;
  s+=t(326,y,'Q'+'DCBA'[i],blue)+t(369,y-11,12+i,mute,12)+wire(354,y,502,y,sea)+txt(526,y,'Q'+i,sea);
 }
 s+=dot(417,242,sea)+d('M417 242V279H452',sea)+inv(452,279)+d('M487 279H501V332H123V187H169',sea)+t(469,308,'74×04',mute,14);
 return svg(585,346,'图 6-23。QA 经 74×04 反相后进入 LIN，S1 接高，S0 接低。',s,473);
}
function feedback(twist){
 const used=new Set(),sets=[];
 for(const n of [twist?0:8,...Array.from({length:16},(_,k)=>k)]){
  if(used.has(n))continue;
  let q=n,group=[];
  do{
   group.push(bit(q,4));used.add(q);
   q=((q<<1)&15)|((q>>3)^+twist);
  }while(!used.has(q));
  sets.push(group);
 }
 return [(twist?twisted():shiftReg())+cycles(sets,'全部 16 个状态按循环归组'),
 twist?'图 6-23 的 Q3、Q2、Q1、Q0 依次接 QA、QB、QC、QD。按 Q3Q2Q1Q0 读数，从 0000 开始绿色环有 8 个状态。另一环也有 8 个状态。':'图 6-22。按 Q3Q2Q1Q0 读数，从 1000 开始沿着绿色环转移。其余 12 个状态分在另外五个环里。例如 0000 会一直保持，无法自动回到绿色环。'];
}
add('c56-rings','四级反馈 · 16 个状态分别走向哪里？',...tabs(['环形计数器','扭环计数器'],feedback));
})();

