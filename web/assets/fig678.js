(()=>{
'use strict';
const {add,table,svg}=window.StudyVisuals;
const blue='#6251d6',green='#078777',orange='#b96115',ink='#394969',
      lilac='#f2f0ff',mint='#e6f7f3',sand='#fff3e5',muted='#667590',rule='#d6dfed';
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const bits=(value,n)=>value.toString(2).padStart(n,'0');
const txt=(x,y,s,c=ink,size=15,bold=false)=>'<text x="'+x+'" y="'+y+'" style="font-size:'+size+'px;fill:'+c+';font-weight:'+(bold?700:500)+'">'+s+'</text>';
const line=(d,c=ink,dash='',w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const box=(x,y,w,h,bg=lilac,c='none',r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+bg+'" stroke="'+c+'" stroke-width="2"/>';
const dot=(x,y,c,r=4,bg=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+bg+'" stroke="'+c+'" stroke-width="2"/>';
const tip=(x,y,a=0,c=ink)=>'<path d="M-8 -4L0 0L-8 4Z" transform="translate('+x+' '+y+') rotate('+a+')" fill="'+c+'"/>';
const arrow=(x1,y1,x2,y2,c=ink)=>line('M'+x1+' '+y1+'L'+x2+' '+y2,c)+tip(x2,y2,Math.atan2(y2-y1,x2-x1)*180/Math.PI,c);
const pill=(x,y,w,h,s,c=blue,bg=lilac,size=16)=>box(x-w/2,y-h/2,w,h,bg)+txt(x,y,s,c,size,true);
const axes=(x,y,end,h)=>`<path class="wave-left" d="M${x} ${y-h}V${y}"/><path class="wave-zero" d="M${x} ${y}H${end}"/>`;
const wave=(x,y,step,seq,c=blue,h=20)=>axes(x,y+h/2,x+step*seq.length,h)+line('M'+x+' '+(y+(seq[0]==='1'?-h:h)/2)+[...seq].map((v,i)=>'V'+(y+(v==='1'?-h:h)/2)+'h'+step).join(''),c,'',2.6);
const guides=(x,y,dx,n,end)=>list(n+1,i=>line('M'+(x+dx*i)+' '+y+'V'+end,rule,'4 5',1.5));

{
 const x=102,d=93;
 let s=guides(x+d,11,d,4,222);
 s+=txt(48,25,'时刻')+txt(48,64,'采样 X')+txt(48,110,'Q₀',blue,16,true)+txt(48,156,'Z = Q₁',green,16,true)+txt(48,204,'Q₁Q₀');
 const words=['00','01','11','10','01'];
 s+=list(5,i=>{
  const a=x+d*(i+.5);
  return txt(a,25,i?'上升沿 '+i:'初态',muted,14)+txt(a,64,'—1101'[i],ink,18,true)+pill(a,204,58,30,words[i],green,mint);
 });
 s+=wave(x,110,d,'01101')+wave(x,156,d,'00110',green);
 add('6.1','两级 D 触发器依次传递 1101',svg(584,235,'D0 接 X，D1 接 Q0，初态 00，四个上升沿后的状态为 01、11、10、01',s,470),
  '令 $D_0=X$、$D_1=Q_0$。第 1 个上升沿后只有 $Q_0$ 变为 1，第 2 个上升沿 $Q_1$ 才读到这个 1。计入初态，输出 $Z=00110$。');
}

add('6.2','合并两个等价的摩尔型状态',
 table(['现态 $S$','$X=0$ 时的次态','$X=1$ 时的次态','输出 $Z$','合并后的组'],
 [['A','A','B',0,'A'],['B','C','D',0,'<b>BC</b>'],['C','B','D',0,'<b>BC</b>'],['D','A','D',1,'D']]),
 'B、C 输出相同，输入 0 时都留在 BC 组，输入 1 时都转到 D。A 在输入 1 时转到 B，与它们可区分。化简后 $M=3$，至少需要 $k=2$ 个触发器。');

{
 const pt=i=>[i<6?58+94*i:528-94*(i-6),i<6?44:133];
 let s='';
 for(let i=0;i<11;i++){
  const [x,y]=pt(i),n=5+i,c=i===0?green:i===10?orange:blue;
  s+=box(x-36,y-30,72,60,i===0?mint:i===10?sand:lilac)+txt(x,y-10,n,c,17,true)+txt(x,y+13,bits(n,4),ink,14);
  if(i<10){
   const [u,v]=pt(i+1),dx=Math.sign(u-x),dy=Math.sign(v-y);
   s+=arrow(x+dx*38,y+dy*32,u-dx*39,v-dy*33,ink);
  }
 }
 s+=line('M114 133H58V77',green)+tip(58,77,-90,green);
 s+=txt(291,190,'计到 15 时 RCO = 1，LD = 0，下一上升沿装入 0101',green,15,true);
 add('6.3','74×163 从 5 数到 15，构成模 11 计数器',svg(586,211,'从预置数 0101 开始递增，计至 1111 后同步重新装入 0101',s,490),
  '并行输入 $DCBA=0101$，令 ENP、ENT、CLR 均为 1，将 RCO 取反接 LD。首尾两个状态都要计入，$M=15-5+1=11$。');
}

{
 const x=90,d=49;
 let s=guides(x+d,13,d,9,166)+txt(42,31,'计数值')+txt(42,78,'CLK')+txt(42,132,'QD',blue,16,true);
 s+=list(10,i=>txt(x+d*(i+.5),31,i+6,i<2?orange:green,16,true));
 s+=wave(x,78,d/2,'10'.repeat(10),ink,22)+wave(x,132,d,'0011111111',blue,30);
 s+=box(x,167,2*d,32,sand,'none',3)+txt(x+d,183,'100 ns',orange,15,true);
 s+=box(x+2*d,167,8*d,32,mint,'none',3)+txt(x+6*d,183,'400 ns',green,15,true);
 add('6.4','20 MHz 十分频后，QD 高电平持续多久？',svg(599,214,'计数值 6、7 时 QD 为低，8 至 15 时 QD 为高，每个输出周期包含十个输入周期',s,495),
  '时钟周期为 $50\\,\\mathrm{ns}$。一个输出周期为 $10\\times50=500\\,\\mathrm{ns}$，所以频率为 $2\\,\\mathrm{MHz}$，占空比为 $8/10=80\\%$。');
}

{
 let s=box(232,9,228,254,sand,'none',6)+guides(118,40,114,3,252);
 s+=txt(61,23,'相对时刻')+list(4,i=>txt(118+114*i,23,i*10+' ns',i===0?ink:orange,14,true));
 s+=txt(59,68,'CP')+axes(82,80,568,24)+line('M82 56H118V80H568',ink);
 ['Q₀','Q₁','Q₂'].forEach((name,i)=>{
  const x=232+i*114,y=113+i*44,c=[blue,green,orange][i],h=i===2?11:-11;
  s+=txt(54,y,name,c,16,true)+axes(82,y+11,568,22)+line('M82 '+(y+h)+'H'+x+'V'+(y-h)+'H568',c,'',2.6)+dot(x,y,c,3);
 });
 s+=txt(54,243,'Q₂Q₁Q₀')+list(4,i=>pill(175+114*i,243,73,30,['011','010','000','100'][i],i===1||i===2?orange:green,i===1||i===2?'white':mint));
 add('6.5','三级异步计数器从 011 变到 100',svg(584,278,'时钟下降后，三个触发器依次在 10、20、30 纳秒翻转，短暂经过 010 和 000',s,476),
  '设三只 T 触发器均在下降沿翻转，$T=1$，每级延迟 $10\\,\\mathrm{ns}$。第 30 ns 才得到稳定的 100，途中 010 和 000 不计入模数。');
}

{
 let s=txt(56,69,'沿前',ink,15,true)+txt(56,164,'沿后',ink,15,true);
 const x=i=>134+i*100;
 ['RIN','QA','QB','QC','QD'].forEach((name,i)=>{
  const c=i===0?green:blue;
  s+=txt(x(i),24,name,c,15,true)+pill(x(i),68,70,40,'10101'[i],c,i===0?mint:lilac,19);
  if(i<4){
   s+=arrow(x(i)+6,90,x(i+1)-7,141,c)+pill(x(i+1),164,70,40,'1010'[i],c,i===0?mint:lilac,19);
  }
 });
 s+=txt(x(0),164,'移入 1',green,14,true);
 add('6.6','74×194 右移一位',svg(592,201,'初态 QA 至 QD 为 0101，右移时由 RIN 补入 1，得到 1010',s,454),
  'CLR 保持高电平，$\\mathrm{S1}\\,\\mathrm{S0}=01$。上升沿后 QA 接收 RIN，QB、QC、QD 分别接收原 QA、QB、QC，原 QD 的 1 移出。');
}

{
 const words=['111','110','100','001','010','101','011'];
 const x=i=>105+i*77;
 let s=txt(41,44,'Q₂Q₁Q₀',ink,14)+txt(41,104,'输出 Q₂',green,14)+txt(41,150,'移入位',muted,14);
 words.forEach((b,i)=>{
  s+=pill(x(i),44,57,37,b,blue,lilac,16)+pill(x(i),104,45,32,b[0],green,mint,17)+txt(x(i),150,words[(i+1)%7][2],ink,16,true);
  if(i<6)s+=arrow(x(i)+30,44,x(i+1)-30,44);
 });
 s+=line('M567 24V8H105V23',blue)+tip(105,23,90,blue);
 add('6.7','三级移位寄存器产生 1110010',svg(612,174,'从 111 出发，经过 110、100、001、010、101、011 后返回 111，依次读最高位',s,530),
  '按 $Q_2Q_1Q_0$ 排列状态，每个有效沿移入下一状态的最低位。依次读 $Q_2$ 得 1110010。七个窗口互不相同，另将未用的 000 指向 001 即可自启动。');
}

{
 const x=i=>119+67*i;
 let s=txt(49,26,'位序')+txt(49,71,'输入 A')+txt(49,192,'输出 Z',green,15,true);
 for(let i=0;i<7;i++){
  s+=txt(x(i),26,i+1,muted,14)+pill(x(i),71,50,34,'1011011'[i],i===3?orange:blue,i===3?sand:lilac,18);
  s+=pill(x(i),192,50,32,'0001001'[i],i===3||i===6?green:muted,i===3||i===6?mint:'#f6f8fc');
 }
 s+=line('M119 98V111H320V98',blue)+txt(219,131,'第一次 1011',blue,14,true);
 s+=line('M320 124V151H521V124',green)+txt(420,131,'第二次 1011',green,14,true);
 s+=line('M320 90V163',orange,'3 4')+tip(320,165,90,orange);
 add('6.8','重叠检测 1011，第四位用了两次',svg(573,222,'输入 1011011，前四位和后四位都是 1011，输出在第 4 位和第 7 位为 1',s,450),
  '图 6-25 按摩尔型检测。假设寄存器初态为 0000，每个有效沿移入一位再读 $Z$。第 4 位的 1 既是前一段的末位，也是后一段的首位，得到 0001001。');
}

{
 let s=box(194,14,225,189,'#fafbff',rule,12)+txt(306,38,'64K × 8 存储器',ink,16,true);
 [['0000H','…'],['1234H','01011010'],['FFFFH','…']].forEach(([a,d],i)=>{
  const y=72+48*i,c=i===1?green:muted;
  s+=box(208,y-17,197,34,i===1?mint:'#eff2f8')+txt(250,y,a,c,15,true)+txt(352,y,d,c,15,true);
 });
 s+=txt(90,62,'A₁₅ ～ A₀',blue,16,true)+txt(90,90,'1234H',blue,16,true);
 s+=arrow(22,120,189,120,blue)+line('M81 128l14 -16',blue)+txt(90,149,'16 根地址线',muted);
 s+=txt(514,62,'D₇ ～ D₀',green,16,true)+txt(514,90,'5AH',green,16,true);
 s+=arrow(424,120,602,120,green)+line('M507 128l14 -16',green)+txt(514,149,'8 根数据线',muted);
 add('7.1','用 16 位地址选出一个 8 位字',svg(620,218,'64K 乘 8 存储器用 16 根地址线选字。示例中地址 1234H 读出 5AH',s,494),
  '$2^{16}=64\\,\\mathrm K$，地址范围为 0000H 到 FFFFH。每字 8 位，共 $512\\,\\mathrm K$ 个一位存储单元。若 1234H 存的是 01011010，读出值就是 5AH。');
}

add('7.2','把连续六个地址写成反射格雷码',
 table(['地址（十六进制）','$B_3B_2B_1B_0$','右移一位补 0','$G_3G_2G_1G_0$'],
 Array.from({length:6},(_,j)=>{
  const a=j+6;
  return [a.toString(16).toUpperCase()+'H',bits(a,4),bits(a>>1,4),'<b>'+bits(a^(a>>1),4)+'</b>'];
 })),
 '把二进制码与其右移一位后的结果逐位异或。例如 8H 处存入 $1000\\oplus0100=1100$，与 7H 处的 0100 只差一位。全部 16 个地址需要 $16\\times4$ 位 ROM。');

{
 const next=[1,3,6,2,0,4,7,5];
 const rows=next.map((q,i)=>{
  const excitation=bits(i^q,3),z=i===4?'1':'0';
  return [bits(i,3),bits(q,3),excitation,z,'<b>'+excitation+z+'</b>'];
 });
 add('7.3','ROM 驱动 T 触发器实现格雷码模 8 计数',
  table(['地址 $Q_2Q_1Q_0$','次态 $Q_2^*Q_1^*Q_0^*$','$T_2T_1T_0$','$Z$','存入 $D_3D_2D_1D_0$'],rows),
  '按表 7-5 的地址顺序填表。现态 100 将回到 000，需翻转最高位，$T_2T_1T_0=100$。此时 $Z=1$，所以地址 4 存 1001。');
}

{
 const arms=[0,1,2,3].map(i=>74+i*60);
 let s=txt(55,133,'A₁₁ A₁₀',blue,15,true)+pill(54,165,47,27,'10',green,mint)+arrow(13,193,100,193,blue);
 s+=box(104,44,88,235,lilac,blue,8)+txt(148,28,'74×139',blue,15,true);
 s+=txt(238,28,'组号',muted,14)+txt(344,28,'D₇ ～ D₄',ink,15,true)+txt(473,28,'D₃ ～ D₀',ink,15,true)+txt(618,28,'地址范围',muted,14);
 arms.forEach((y,i)=>{
  const hot=i===2,c=hot?green:muted;
  s+=txt(148,y,'Y'+i+' = '+(hot?0:1),c,15,true);
  s+=line('M198 '+(y-15)+'H473v12M344 '+(y-15)+'v12',c)+dot(344,y-15,c,2.4);
  s+=dot(196,y-15,c,3.2,'white')+dot(344,y-2,c,3.5,'white')+dot(473,y-2,c,3.5,'white');
  s+=txt(238,y+9,'第 '+i+' 组',c,14,hot);
  for(const x of [344,473]){
   s+=box(x-57,y+2,114,31,hot?mint:'#f3f5fa',hot?green:rule,4)+txt(x,y+18,'1K × 4',c,15,true);
  }
  s+=txt(618,y+12,['0000H～03FFH','0400H～07FFH','0800H～0BFFH','0C00H～0FFFH'][i],c,14,hot);
 });
 s+=txt(345,312,'各片共用 A₉ ～ A₀，译码器低有效输出并接同组两片的片选端',ink,15);
 add('7.4','八片 1K × 4 扩成 4K × 8',svg(697,334,'A11 和 A10 送入二线四线译码器。每个输出选择一组两片，分别提供高四位和低四位',s,608),
  '译码器使能有效。地址 09A6H 的高两位为 10，Y2 拉低，选中第 2 组。片内地址为 $\\mathrm{09A6H}-\\mathrm{0800H}=\\mathrm{01A6H}$，两片同时读出一个字。');
}

{
 const x=i=>80+i*62, y=i=>221-i*25;
 let s=txt(76,17,'输出电压 / V',ink,15,true);
 for(let i=0;i<8;i++){
  s+=line('M58 '+y(i)+'H553',rule,'3 4',1.2)+txt(32,y(i),String(i/2),muted,13);
 }
 s+=arrow(58,221,566,221)+arrow(58,221,58,35);
 for(let i=0;i<8;i++){
  const c=i===5?orange:blue;
  if(i)s+=line('M'+x(i)+' 221V'+y(i),c,'',2.2);
  s+=dot(x(i),y(i),c,4)+txt(x(i),243,bits(i,3),c,14,true);
 }
 s+=pill(315,69,118,30,'101 → 2.5 V',orange,sand,14)+line('M375 79L386 90',orange);
 s+=txt(308,272,'输入码',ink,15,true);
 add('8.1','三位 DAC 的八个输出电平',svg(585,293,'三位正单极性 DAC 的全一码输出 3.5 伏，每个码递增 0.5 伏，101 对应 2.5 伏',s,452),
  '零码输出为 0，$N=3$、$V_{om}=3.5\\,\\mathrm V$。步长为 $3.5/(2^3-1)=0.5\\,\\mathrm V$。输入 101 的十进制值是 5，输出为 $5\\times0.5=2.5\\,\\mathrm V$。');
}

{
 const x=i=>75+116*i,y=i=>193-44*i;
 let s=txt(59,19,'输出码',ink,15,true);
 s+=box(x(2),43,116,180,mint,'none',1);
 for(let i=0;i<=4;i++){
  s+=line('M'+x(i)+' 44V225',rule,'4 4',1.4)+txt(x(i),244,['0','0.25','0.50','0.75','1.00'][i],muted,14);
 }
 s+=arrow(75,225,565,225)+arrow(75,225,75,35);
 for(let i=0;i<4;i++){
  const c=i===2?green:blue;
  s+=txt(42,y(i),bits(i,2),c,16,true)+line('M'+x(i)+' '+y(i)+'h116',c,'',3.2);
  s+=dot(x(i),y(i),c,4)+dot(x(i+1),y(i),c,4,i===3?c:'white');
 }
 const input=75+464*.60;
 s+=line('M'+input+' 224V105',orange,'5 4')+dot(input,105,orange,4.5)+pill(input,66,99,30,'0.60 V',orange,sand,15);
 s+=txt(307,271,'输入电压 / V',ink,15,true);
 add('8.2','两位 ADC 将 0～1 V 等分为四档',svg(584,292,'输入 0.60 伏落在 0.50 伏到 0.75 伏之间，数字输出为 10',s,446),
  '每档宽 $\\Delta=1/2^2=0.25\\,\\mathrm V$。实心点表示计入本档，空心点表示不计入。$0.50\\le V_i<0.75\\,\\mathrm V$ 对应第 2 档，输出 10。');
}

{
 let s=txt(88,16,'VCC = 10 V',ink,15,true)+line('M89 31V319');
 const row=i=>68+i*72;
 const thresholds=['8.75 V','6.25 V','3.75 V','1.25 V'];
 for(let i=0;i<5;i++){
  const y=[47,104,176,248,305][i];
  s+=box(81,y-11,16,22,'white',ink,1)+txt(42,y,i===0||i===4?'500 Ω':'1 kΩ',muted,14);
 }
 s+=line('M73 321h32M78 327h22M84 333h10');
 s+=txt(192,16,'分压阈值',muted,14)+txt(304,16,'比较器',muted,14)+txt(425,16,'锁存结果',muted,14)+txt(586,16,'输出编码',muted,14);
 for(let i=0;i<4;i++){
  const y=row(i),v=i===0?1:0,c=v?green:blue;
  s+=line('M89 '+y+'H268')+dot(89,y,ink,3)+txt(168,y-13,thresholds[i],ink,14,true);
  s+=line('M222 '+(y+24)+'H268',orange)+txt(194,y+24,'8 V',orange,14,true);
  s+='<path d="M268 '+(y-14)+'v52l64 -26Z" fill="'+(v?mint:lilac)+'" stroke="'+c+'" stroke-width="2"/>';
  s+=txt(279,y,'+',c,14,true)+txt(279,y+24,'−',c,15,true)+txt(304,y+12,'A'+(4-i),c,13,true);
  s+=arrow(334,y+12,380,y+12,c)+pill(426,y+12,87,35,'Q'+(3-i)+' = '+v,c,v?mint:lilac,15);
  s+=arrow(473,y+12,532,y+12,c);
 }
 s+=box(536,49,109,278,lilac,blue,9)+txt(590,134,'编码器',blue,16,true)+txt(590,180,'D₂ D₁ D₀',ink,16)+txt(590,216,'0   1   1',green,20,true);
 add('8.3','图 8-3 的输入电压为 8 V 时',svg(666,352,'四个比较器的反相端都接 8 伏，只有 A4 的同相电压更高，锁存 1000，输出 011',s,572),
  '总电阻为 $4\\,\\mathrm{k}\\Omega$，分压电流为 $2.5\\,\\mathrm{mA}$。只有 A4 的同相端高于 8 V，锁存 $Q_3Q_2Q_1Q_0=1000$。代入编码方程得 011。');
}

{
 let s=txt(313,23,'一轮扫描 1 ms',ink,16,true);
 s+=line('M32 48V39H592V48',muted);
 for(let i=0;i<4;i++){
  const x=32+140*i;
  s+=box(x,60,140,45,i===0?lilac:'#f4f6fb',i===0?blue:rule,3)+txt(x+70,82,'第 '+(i+1)+' 路',i?ink:blue,15,true);
  s+=txt(x,125,String(250*i),muted,14);
 }
 s+=txt(590,125,'1000 μs',muted,13);
 s+=line('M32 137V187M172 137L592 187',muted,'3 5',1.4);
 s+=box(32,191,56,39,sand,orange,3)+box(88,191,504,39,mint,green,3)+txt(60,211,'25',orange,15,true)+txt(340,211,'转换最多 225 μs',green,16,true);
 s+=txt(108,252,'切换与建立 25 μs',orange,14,true)+txt(381,252,'第 1 路的 250 μs 时间分配',muted,14);
 add('8.4','四路轮流采样，每路能用多久？',svg(624,276,'扫描四路共用一毫秒。每路 250 微秒，扣除切换与建立 25 微秒后，转换最多可用 225 微秒',s,492),
  '四路等时分配，每路采样率为 $1\\,\\mathrm{kHz}$。若量程为 0～2 V，要求分辨 1 mV，还需满足 $2^n\\ge 2000$，所以至少选 11 位 ADC。');
}
})();
