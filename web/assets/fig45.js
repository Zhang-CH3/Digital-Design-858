(()=>{
'use strict';
const {add,table,svg}=window.StudyVisuals;
const ink='#394969',blue='#6251d6',green='#078777',orange='#b96115';
const lilac='#f2f0ff',mint='#e6f7f3',sand='#fff2e4',grid='#dce2f0';
const txt=(x,y,v,c=ink,b=false)=>'<text x="'+x+'" y="'+y+'" style="fill:'+c+';font-weight:'+(b?700:400)+'">'+v+'</text>';
const box=(x,y,w,h,fill,line='none',r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+line+'" stroke-width="2" rx="'+r+'"/>';
const path=(d,c=ink,width=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
const dot=(x,y,c=ink,fill=c,r=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="2"/>';
const row=(arr,fn)=>arr.map(fn).join('');
const sub=n=>'₀₁₂₃₄₅₆₇₈₉'[n];
const bin=(n,bits=4)=>n.toString(2).padStart(bits,'0');

// 选择只更换图，不移走按钮焦点。
function options(id,title,group,labels,index,illustrate,caption){
 const choices='<div class="sv-choices" role="group" aria-label="'+group+'">'+row(labels,(label,i)=>
  '<button type="button" aria-pressed="'+(i===index)+'">'+label+'</button>')+'</div>';
 add(id,title,choices+illustrate(index),caption(index), (el,math)=>{
  const keys=el.querySelectorAll('.sv-choices button');
  const result=el.querySelector('.sv-result');
  result.setAttribute('aria-live','polite');
  keys.forEach((button,i)=>button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return;
   keys.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   const image=el.querySelector('.sv-diagram'),left=image.scrollLeft;
   image.outerHTML=illustrate(i);
   el.querySelector('.sv-diagram').scrollLeft=left;
   result.innerHTML=caption(i).replace(/\$([^$]+)\$/g,(_,s)=>math(s))
  })
 })
}

// 第 67 页图 4-2，以格雷码顺序排列 AB。
{
 let d=txt(56,17,'AB',ink,true)+txt(24,44,'C',ink,true)+path('M19 12L58 49',ink,1.5);
 d+=box(73,52,320,116,'#fff',grid,0);
 d+=path('M153 52v116M233 52v116M313 52v116M73 110h320',grid,1.5);
 d+=box(239,56,68,108,lilac,blue,16)+box(157,114,145,38,'none',green,15)+box(245,126,144,38,'none',orange,15);
 d+=txt(40,81,0)+txt(40,139,1);
 d+=row(['00','01','11','10'],(ab,i)=>{
  const x=113+80*i;
  return txt(x,29,ab,ink,true)+txt(x,81,i===2?1:0,ink,i===2)+txt(x,139,i?1:0,ink,i>0)
 });
 d+=row(['AB','BC','AC'],(label,i)=>{
  const x=102+i*110,c=[blue,green,orange][i];
  return path('M'+x+' 196h23',c,3)+txt(x+48,196,label,c,true)
 });
 add('4.1','三人表决的卡诺图',
  svg(418,216,'AB 依次为 00、01、11、10，上下两行分别为 C 等于 0 和 1。三个相邻的 1 分别与 111 合并得到 AB、BC 和 AC。',d,317),
  '三圈共享 $ABC=111$，各消去一个变量，得 $F=AB+AC+BC$。')
}

// 第 71 页例 7，只画接入与非门的四个低有效输出。
{
 let d=box(109,11,153,205,lilac,blue)+txt(185,32,'74×138',blue,true);
 d+=row(['C','B','A','G1','G2A','G2B'],(pin,i)=>{
  const y=57+i*26+(i>2?9:0),low=i>=4,value=[1,1,0,1,0,0][i],c=value?green:ink;
  return txt(60,y,value,c,true)+path('M76 '+y+'H'+(low?99:109),c)
    +(low?dot(104,y,blue,'#fff',5):'')+txt(139,y,pin)
 });
 d+=box(350,60,54,110,mint,green,2)+txt(377,115,'&amp;',green,true);
 d+=row([0,3,6,7],(pin,i)=>{
  const y=73+i*28,c=pin===6?orange:ink;
  return txt(237,y,'Y'+pin,c,pin===6)+dot(267,y,blue,'#fff',5)+path('M272 '+y+'H350',c,pin===6?3:2)
    +txt(312,y-11,pin===6?0:1,c,true)
 });
 d+=dot(409,115,green,'#fff',5)+path('M414 115h23',green)+txt(453,115,1,green,true)+txt(453,91,'F',ink,true);
 add('4.2','74×138 选中第 6 路',
  svg(490,228,'CBA 为 110 时，第 6 路输出低电平。第 0、3、6、7 路接入四输入与非门，F 为 1。',d,378),
  "译码器已使能。$CBA=110$ 时，只有 Y6 为低电平，所以 $F=(1\\cdot1\\cdot0\\cdot1)'=1$。")
}

// 第 4 章例 21，固定 X₃ = 0 观察四种选通路径。
{
 const data=[0,0,1,1];
 const show=a=>{
  let d='<path d="M168 11L323 43V171L168 203Z" stroke="'+blue+'" stroke-width="2" fill="'+lilac+'"/>';
  d+=txt(256,47,'MUX',blue,true);
  d+=row(['X₃ = 0','0','X₃′ = 1','1'],(label,i)=>{
   const y=44+i*42,c=i===a?green:ink;
   return (i===a?box(14,y-15,81,30,mint):'')+txt(54,y,label,c,i===a)
    +path('M100 '+y+'H168',c,i===a?3:2)+txt(190,y,'D'+sub(i),c,i===a)
  });
  d+=path('M211 '+(44+a*42)+'L274 107H365',green,3)+dot(211,44+a*42,green)+dot(365,107,green);
  d+=txt(407,107,'F = '+data[a],green,true);
  d+=path('M214 194V218 M282 180V218',blue);
  d+=txt(214,234,'S₁ = '+(a>>1),blue,true)+txt(282,234,'S₀ = '+(a&1),blue,true);
  return svg(452,254,'地址 '+bin(a,2)+' 选中 D'+a+'，输出为 '+data[a]+'。',d,334)
 };
 options('4.3','例 21 · 四选一的选通路径','选择地址 S1 S0',['00','01','10','11'],2,show,
  a=>'固定 $X_3=0$，当 $S_1S_0=X_2X_1='+bin(a,2)+'$ 时，$F=D_'+a+'='+['X_3=0','0',"X_3'=1",'1'][a]+'$。')
}

add('4.4','两片 74×85 比较八位数',
 table(['比较范围','$A$','$B$','本组大小','级联输出'],[
  ['低四位','0101','0011','$5>3$','$A>B$'],
  ['高四位','0110','0110','$6=6$','$A>B$']
 ]),
 '高四位相等，高位片沿用低位片的大于信号。整字为 $0110\\,0101>0110\\,0011$，即 $101>99$。');

// 例 14 的三组输入按题干取值，逐位计算只说明算术过程。
{
 const pairs=[[2,7,0],[5,10,1],[10,11,0]];
 function show(i){
  const [x,y,cin]=pairs[i];
  let carry=cin,d='';
  for(let bit=0;bit<4;bit++){
   const u=424-bit*108,xi=x>>bit&1,yi=y>>bit&1,n=xi+yi+carry;
   d+=txt(u,17,'第 '+bit+' 位',ink,true);
   d+=txt(u-21,43,'X='+xi,blue,true)+txt(u+21,43,'Y='+yi,blue,true);
   d+=path('M'+(u-21)+' 57v18m42 0V57',blue);
   d+=box(u-34,75,68,46,lilac,blue)+txt(u,98,'FA'+sub(bit),blue,true);
   const c=carry?orange:ink;
   d+=path('M'+(u+74)+' 98h-39m6 -5 -6 5 6 5',c)+txt(u+54,83,carry,c,true);
   d+=path('M'+u+' 121v20m-5 -5 5 5 5 -5',green);
   d+=box(u-22,149,44,30,mint)+txt(u,164,n&1,green,true);
   carry=n>>1
  }
  d+=txt(478,63,'CIN')+txt(34,63,'COUT');
  d+=path('M66 98H18m6 -5 -6 5 6 5',carry?orange:ink)+txt(42,83,carry,carry?orange:ink,true)+txt(42,164,'S',green,true);
  return svg(523,188,'逐位计算 '+bin(x)+' 加 '+bin(y)+' 加 '+cin+'，完整结果 '+bin(x+y+cin,5)+'。',d,417)
 }
 options('4.5','例 14 · 从右向左追踪进位','选择加法输入',pairs.map(p=>p.join(' + ')),1,show,i=>{
  const [x,y,cin]=pairs[i],sum=x+y+cin;
  return '$'+bin(x)+'+'+bin(y)+'+'+cin+'='+bin(sum,5)+'$，图 4-14 中 $C3='+(sum>>4)+'$，四位和 $'+bin(sum&15)+'$。'
 })
}

add('4.6','同一片 74×283 实现加法与减法',
 table(['运算','$M$','$A$','$B$','$C_0$','$C_4$','结果 $E$'],[
  ['$5+3$',0,'0101','0011',0,0,'1000'],
  ['$5-3$',1,'0101','1100',1,1,'0010'],
  ['$2-7$',1,'0010','1000',1,0,'1011']
 ]),
 '减法时 $B$ 接减数的反码。最后一行 $0010+1000+1=1011$，$C_4=0$ 表示借位，四位补码 1011 对应 $-5$。');

// 区间用 [左端点，右端点) 表示。每行以同一时标绘制高、低电平。
function timing(label,rows,n,unit,marks,band){
 const y0=46,dy=41,lo=75,span=408,u=span/n,x=t=>lo+t*u,h=y0+dy*rows.length-6;
 const [start,end,note,color,bg]=band;
 let d=box(x(start),y0-13,x(end)-x(start),h-y0+10,bg,'none',4);
 d+=txt((x(start)+x(end))/2,14,note,color,true);
 for(let t=1;t<=n;t++)d+=path('M'+x(t)+' '+(y0-13)+'V'+(h-2),grid,1);
 marks.forEach(t=>{d+=txt(x(t),h+14,t,ink)});
 d+=txt(33,h+14,unit);
 d+=row(rows,(_,i)=>`<path class="wave-left" d="M${lo} ${y0+dy*i}v20"/><path class="wave-zero" d="M${lo} ${y0+dy*i+20}H${x(n)}"/>`);
 rows.forEach(([name,segments,c=ink],i)=>{
  const y=y0+dy*i;
  let p='M'+lo+' '+(y+(segments[0]?.[0]===0?0:20));
  for(const [a,b]of segments){
   if(a)p+='H'+x(a)+'V'+y;
   p+='H'+x(b);
   if(b<n)p+='v20'
  }
  p+='H'+x(n);
  d+=txt(34,y+10,name,c,true)+path(p,c,2.6)
 });
 return svg(508,h+33,label,d,392)
}

add('4.7','例 16 · 三个反相器引起的负脉冲',
 timing('A 在 6Δ 下降，D 在 9Δ 上升。末级或门延迟一格，F 在 7Δ 到 10Δ 之间为低。',[
  ['A',[[1,6]],blue],['B',[[0,2],[7,12]]],['C',[[3,8]]],['D',[[0,4],[9,12]],green],['F',[[0,7],[10,12]],orange]
 ],12,'t / Δ',[0,1,2,3,4,5,6,7,8,9,10,11,12],[7,10,'低电平 3Δ',orange,sand]),
 '每门延迟 $\\Delta$。$A$ 和 $D$ 在 $6\\Delta$ 至 $9\\Delta$ 同为 0，经过或门后，$F$ 的负脉冲出现在 $7\\Delta$ 至 $10\\Delta$。');

add('5.1','D 锁存器的透明与保持',
 timing('C 在 2 至 7 期间为高，Q 跟随 D。C 在 7 时关闭后，Q 保持为 1，直到 10 时重新打开。',[
  ['C',[[2,7],[10,12]],blue],['D',[[3,5],[6,9]]],['Q',[[3,5],[6,10]],green]
 ],12,'时刻',[0,2,3,5,6,7,9,10,12],[7,10,'保持',green,mint]),
 '初态为 0，忽略延迟。时刻 9，$D$ 下降，但 $C=0$，$Q$ 仍为 1。时刻 10，$C$ 回到 1，$Q$ 才跟随 $D$ 变为 0。');

add('5.2','74×74 的异步清零优先于时钟',
 timing('CLK 在 2、6、10 上升。CLR 在 3 到 7 为低，Q 在 3 立即清零，直到 10 才再次置位。',[
  ['CLK',[[2,4],[6,8],[10,12]],blue],['D',[[1,12]]],['CLR',[[0,3],[7,12]],orange],['Q',[[2,3],[10,12]],green]
 ],12,'时刻',[0,1,2,3,4,6,7,8,10,12],[3,7,'异步清零',orange,sand]),
 '初态为 0，$PR=1$，忽略延迟。时刻 3，$CLR$ 变低使 $Q$ 立即清零。时刻 6 的上升沿无效，解除清零后要等到时刻 10 才采到 1。');

add('5.3','同一组输入下的三种触发器',
 table(['上升沿','$D=T=J=K$','D 型 $Q$','T 型 $Q$','J-K 型 $Q$'],[
  [1,1,1,1,1],
  [2,0,0,1,1],
  [3,1,1,0,0],
  [4,1,1,1,1],
  [5,0,0,1,1],
  [6,1,1,0,0]
 ]),
 '初态均为 0。沿用例 5 的输入序列 101101，D 型复制输入，T 型和 J-K 型都输出 110110。');

// 第 117 页例 8，现有 T 触发器的两个互补输出分别送回两只与门。
{
 let d=box(99,39,61,57,lilac,blue,2)+box(99,126,61,57,lilac,blue,2)
  +txt(129,68,'&amp;',blue,true)+txt(129,155,'&amp;',blue,true)
  +box(199,81,54,60,lilac,blue,2)+txt(226,111,'≥1',blue,true);
 d+=txt(25,80,'K',ink,true)+txt(25,142,'J',ink,true);
 d+=path('M44 80H99M44 142H99M160 68H179V97H199M160 154H179V125H199');
 d+=path('M253 111H300',blue)+txt(276,95,'T',blue,true);
 d+=box(300,51,98,120,mint,green,3)+txt(320,111,'T',green,true)
   +txt(375,78,'Q',green,true)+txt(375,144,'Q',green,true)
   +dot(403,144,green,'#fff',5);
 d+=path('M269 153H300l11 -7v14l-11 -7',blue)+txt(244,153,'CLK',blue,true);
 d+=path('M398 78H471M432 78V15H69V55H99',green)+dot(432,78,green);
 d+=path('M408 144H471M432 144V207H69V167H99',orange)+dot(432,144,orange);
 d+=txt(490,78,'Q',green,true)+txt(490,144,'Q′',orange,true);
 add('5.4','例 8 · 用 T 触发器实现 J-K 触发器',
  svg(510,222,'Q 和 K 接上方与门，反相输出和 J 接下方与门。两路与门输出经或门接 T，CLK 接时钟端。',d,390),
  '当 $Q^n=0$ 时只有下支路生效，$T=J$。当 $Q^n=1$ 时只有上支路生效，$T=K$。例如 $JK=11$ 时，两个现态下都翻转。')
}
})();
