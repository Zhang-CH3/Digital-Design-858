/* 曾洁、李会勇《数字逻辑设计学习指导与题解》图 4-4 至 4-15、4-22、4-38，图答 4-4 至 4-7。
 * 级联与禁止状态对照
 * https://www.ti.com/lit/ds/symlink/sn74hc148.pdf (表 8-1)
 * https://assets.nexperia.com/documents/data-sheet/74HC_HCT85.pdf (表 3)
 * https://assets.nexperia.com/documents/data-sheet/74HC_HCT151.pdf
 * https://assets.nexperia.com/documents/data-sheet/74HC_HCT153.pdf
 * https://assets.nexperia.com/documents/data-sheet/74HC_HCT157.pdf
 */
(()=>{
'use strict';
// 元件内部始终用实际电平表示端口。数组按原图端名从上到下排列，二进制数从低位开始。
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const names=(base,n,start=0)=>list(n,i=>base+(i+start));
const bits=(x,n=4)=>list(n,i=>(x>>i)&1);
const fmt=x=>x==null?'?':String(x);
const word=z=>z.slice().reverse().map(fmt).join('');
const num=z=>z.some(x=>x==null)?null:z.reduceRight((a,b)=>2*a+b,0);
const decimal=z=>fmt(num(z));
const neg=x=>x==null?null:x^1;
const and=(...v)=>v.includes(0)?0:v.some(x=>x==null)?null:1;
const mux=(s,a,b)=>s==null?(a===b?a:null):s===1?b:a;
const choose=(s,x,y)=>x.map((v,i)=>mux(s,v,y[i]));
function select(data,addr){
  let current=data;
  for(const s of addr){
    const prior=current;
    current=list(prior.length/2,i=>mux(s,prior[2*i],prior[2*i+1]));
  }
  return current[0];
}
function decode(en,address){
  return list(1<<address.length,k=>neg(and(en,...address.map((v,i)=>k&(1<<i)?v:neg(v)))));
}
function describeDecoder(y,prefix){
  const n=y.indexOf(0);
  return n>=0?prefix+n+' = 0':y.every(x=>x===1)?'全部输出为 1':'选通状态未定';
}
function example(title,values,note){return {title,values,note}}
const all={
 '74X148':{
  title:'8-3 线优先编码器', page:68,
  inputs:[...names('I',8),'EI'], outputs:['A0','A1','A2','GS','EO'],
  low:[...names('I',8),'EI','A0','A1','A2','GS','EO'],
  about:'多路请求同时到达时，只编码优先级最高的一路。输出为该路编号逐位取反后的三位码。',
  pins:[
   ['I0～I7','0 表示有请求。I7 优先级最高，I0 最低。'],
   ['EI','低电平使能。EI = 1 时五个输出全为 1。'],
   ['A2、A1、A0','按高位到低位读码。选中 I3 时，011 取反得到 100。'],
   ['GS','本片使能且存在请求时为 0。用于区分 I0 获选和无人请求。'],
   ['EO','仅在本片使能且没有请求时为 0。接下一级的 EI 即可传递使能。']
  ],
  tips:'图 4-4 的框外线号与框内端名顺序相反。这里按芯片框内的端名和题干优先次序接线。图 4-5 可查看多片级联。',
  examples:[
   example('例 3 · 多路抢占',[1,0,1,0,1,1,1,1,0],'I3 和 I1 同时请求。再把 I7 置 0，观察 A2A1A0 是否立即改为 000。'),
   example('例 5 · 逐片使能',[1,1,1,1,1,1,1,1,0],'高优先级片空闲时 EO = 0，允许下一片工作。拉低任一请求后，观察 EO 和 GS 交换电平。'),
   example('零号请求识别',[0,1,1,1,1,1,1,1,0],'仅 I0 请求时编码为 111。将 I0 改为 1，检查哪两个状态端发生改变。')
  ],
  calc(v){
   let res=[1,1,1,1,0];
   for(let i=0;i<8;i++)res=choose(v[i],[...bits(7-i,3),0,1],res);
   return choose(v[8],res,[1,1,1,1,1]);
  },
  summary(v,y){
   const a=y.slice(0,3), k=num(a);
   const state=v[8]===1?'本片禁止':y[4]===0?'无请求，允许下一级工作':
    y[3]===0?(k===null?'有请求，优先级未定':'I'+(7-k)+' 获选'):'请求状态未定';
   return state+'　A2A1A0 = '+word(a);
  }
 },
 '74X138':{
  title:'3-8 线译码器', page:71,
  inputs:['G1','G2A','G2B','A','B','C'], outputs:names('Y',8),
  low:['G2A','G2B',...names('Y',8)],
  about:'把三位地址译成八根低有效选线。使能时只有地址对应的一路为 0，其余为 1。',
  pins:[
   ['G1、G2A、G2B','依次为 1、0、0 才使能。禁止时 Y0 到 Y7 全为 1。'],
   ['C、B、A','地址为 4C + 2B + A。图 4-7 中 W、X、Y 依次接 C、B、A。'],
   ['Y0～Y7','选中端输出 0。使能时 Yi 等于最小项 mi 的反函数。']
  ],
  tips:'多根低有效译码线求最小项之和时，接与非门。扩展地址位数时，先用新增的高位决定哪片使能。',
  examples:[
   example('例 7 · 最小项译码',[1,0,0,0,1,1],'将 Y0、Y3 和 Y6、Y7 分别接两个与门，再把两个结果送入与非门，得到 Σm(0,3,6,7)。把 CBA 从 110 改成 111，再改成 101，判断函数何时为 0。'),
   example('例 6 · 低八路片选',[1,0,0,1,0,1],'本片负责 0～7。G2A 接新增的最高位，另一片 G1 接同一位并令另两使能端为 0。切换最高位时只有一片被选通。'),
   example('分配一路数据',[1,0,0,0,1,0],'固定 CBA = 010，以 G2A 输入数据。切换 G2A 时，只有 Y2 跟随它变化。')
  ],
  calc(v){return decode(and(v[0],neg(v[1]),neg(v[2])),v.slice(3,6))},
  summary(v,y){return 'CBA = '+word(v.slice(3,6))+'　'+describeDecoder(y,'Y')}
 },
 '74X139':{
  title:'双 2-4 线译码器', page:82,
  inputs:['1G','1A','1B','2G','2A','2B'], outputs:[...names('1Y',4),...names('2Y',4)],
  low:['1G','2G',...names('1Y',4),...names('2Y',4)],
  about:'同一片内有两套独立的二线至四线译码器。前缀 1、2 表示所在组，地址和使能可分别控制。',
  pins:[
   ['1G、2G','各组低有效使能。置 1 时仅本组的四个输出全为 1。'],
   ['1B、1A 和 2B、2A','每组的 B 为高位，A 为低位。二位地址决定该组哪一路输出 0。'],
   ['1Y0～1Y3、2Y0～2Y3','每组独立译码。两组均使能时，各有一路输出为 0。']
  ],
  tips:'当两组输出控制同一总线上的三态门时，要保证两组互斥选通。图 4-22 的两组使能相反，适用于稳态分析。',
  examples:[
   example('例 20 · 总线选通',[0,1,0,1,0,1],'第一组选择 1Y1，第二组被禁止。先把 1G 置 1，再把 2G 置 0，查看控制权如何交给第二组。'),
   example('双路独立译码',[0,0,1,0,1,1],'两组分别选 2 和 3。切换 1A，只应改变第一组输出。'),
   example('例 10 · 四片选一',[0,1,1,1,0,0],'按图 4-10，将 1Y0～1Y3 分别接四片 74X151 的 EN。1B、1A 接五位地址中的最高两位，选通一组八路数据。')
  ],
  calc(v){return [...decode(neg(v[0]),v.slice(1,3)),...decode(neg(v[3]),v.slice(4,6))]},
  summary(v,y){return '第一组 '+describeDecoder(y.slice(0,4),'1Y')+'　第二组 '+describeDecoder(y.slice(4,8),'2Y')}
 },
 '74X151':{
  title:'八选一数据选择器', page:74,
  inputs:['EN','A','B','C',...names('D',8)], outputs:['Y','Y′'],low:['EN','Y′'],
  about:'八路数据共用一个输出通道，另提供互补输出。改变地址即可选通不同的数据端。',
  pins:[
   ['EN','0 时工作。EN = 1 时，Y 固定为 0，Y′ 固定为 1。'],
   ['C、B、A','从高位到低位，对应书中的 S2、S1、S0。'],
   ['D0～D7','被选通的输入编号为 4C + 2B + A。'],
   ['Y、Y′','Y 是同相输出。书中另一个带小圆圈的 Y 在此记作 Y′，输出反相数据。']
  ],
  tips:'例 9 的四片 74X151 并联时，所有芯片共用使能和地址。每片只处理同一位号的数据，四个同相输出组成一个四位字。',
  examples:[
   example('例 9 · 数据选通',[0,1,0,1,0,1,1,0,0,1,0,1],'CBA = 101 时选 D5。先切换 D4，再切换 D5，观察哪一次会使 Y 反转。'),
   example('三变量多数表决',[0,0,1,1,0,0,0,1,0,1,1,1],'D3、D5、D6、D7 为 1，其余为 0。把 C、B、A 当作三张选票，至少两票赞成时 Y 才为 1。'),
   example('三变量判奇',[0,0,1,0,0,1,1,0,1,0,0,1],'把 D1、D2、D4、D7 固定为 1。切换地址位，CBA 中有奇数个 1 时 Y = 1。')
  ],
  calc(v){
   const y=and(neg(v[0]),select(v.slice(4,12),v.slice(1,4)));
   return [y,neg(y)];
  },
  summary(v,y){
   const n=decimal(v.slice(1,4));
   return (v[0]===1?'禁止选择':v[0]===0?'选通 D'+n:'使能未定')+'　Y = '+fmt(y[0])+'，Y′ = '+fmt(y[1]);
  }
 },
 '74X153':{
  title:'双四选一数据选择器', page:101,
  inputs:[...names('1C',4),...names('2C',4),'A','B','1G','2G'], outputs:['1Y','2Y'],low:['1G','2G'],
  about:'两组四选一共用地址 A、B，各有独立使能端。可一次选出两位数据，或同时实现两个逻辑函数。',
  pins:[
   ['1C0～1C3、2C0～2C3','前缀区分两组。每组选择编号为 2B + A 的那一路。'],
   ['B、A','两组共用的地址。B 是高位，A 是低位。'],
   ['1G、2G','分别控制两组，0 有效。某组被禁止时，该组输出固定为 0。'],
   ['1Y、2Y','输出各组被选中的数据，均为同相输出。']
  ],
  tips:'图答 4-5 用三片扩展到十六选一。前两片共四组，地址用低两位。第三片以高两位为地址，从前级四个输出中选出一路。',
  examples:[
   example('两位并行选择',[0,1,0,1,0,0,1,1,1,0,0,0],'令 1Y 为最低位，2Y 为最高位。依次试 BA = 00、01、10、11，观察两位输出如何复现地址。'),
   example('半加器',[0,1,1,0,0,0,0,1,1,1,0,0],'将两组数据分别设成异或和与的真值。改变 A、B，1Y 给出和，2Y 给出进位。'),
   example('两组交替选通',[1,0,1,0,0,1,0,1,0,1,0,1],'保持 BA = 10。分别试 1G、2G 为 01 和 10，观察或门输出如何从 1 变为 0。')
  ],
  calc(v){
   const addr=v.slice(8,10);
   return [0,1].map(i=>and(neg(v[10+i]),select(v.slice(4*i,4*i+4),addr)));
  },
  summary(v,y){
   const n=decimal(v.slice(8,10));
   return y.map((z,j)=>(j+1)+'Y'+(v[10+j]===1?' 禁止':v[10+j]===0?' 取 '+(j+1)+'C'+n:' 使能未定')+'，输出 '+fmt(z)).join('　');
  }
 },
 '74X157':{
  title:'四路二选一数据选择器', page:92,
  inputs:['1A','1B','2A','2B','3A','3B','4A','4B','S','G'],outputs:['1Y','2Y','3Y','4Y'],low:['G'],
  about:'四个二选一通道共用一个选择端和一个使能端。可在两个四位字之间整体切换。',
  pins:[
   ['1A～4A、1B～4B','每个通道有 A、B 两个数据源。这里 1A、1B 是最低位。'],
   ['S','0 选 A 组，1 选 B 组。四个通道同时切换。'],
   ['G','0 时使能。1 时四个输出全部为 0。'],
   ['1Y～4Y','同相输出。按 4Y、3Y、2Y、1Y 的顺序读取四位字。']
  ],
  tips:'图 4-38 把两组输入同时送给 74X85 和 74X157。将比较结果 A>B 与控制位 M 异或后接 S。M 为 0 取小值，为 1 取大值。',
  examples:[
   example('例 36 · 取较小值',[1,0,0,1,0,1,1,0,1,0],'A 组为 9，B 组为 6。此时 S = 1，输出 6。把 S 改为 0，可改取较大值 9。'),
   example('总线切换与封锁',[0,1,1,1,0,0,1,0,0,0],'先把 S 从 0 改为 1，观察输出从 1010 切换到 0011。再把 G 设为 1，四位输出都归零。'),
   example('习题十三 · 码制转换',[1,1,1,0,0,1,1,0,1,0],'按图答 4-4 预设 2421 码 1011 的两组数据。S 接原码最高位，取 1 时输出对应的 8421 码 0101。')
  ],
  calc(v){return list(4,i=>and(neg(v[9]),mux(v[8],v[2*i],v[2*i+1])))},
  summary(v,y){
   const a=list(4,i=>v[2*i]),b=list(4,i=>v[2*i+1]);
   const mode=v[9]===1?'禁止':v[9]===0?(v[8]==null?'选择未定':v[8]?'选 B':'选 A'):'使能未定';
   return 'A = '+word(a)+'，B = '+word(b)+'　'+mode+'，输出 '+word(y);
  }
 },
 '74X85':{
  title:'四位数值比较器', page:77,
  inputs:[...names('A',4),...names('B',4),'A<BIN','A>BIN','A=BIN'],
  outputs:['A<B','A>B','A=B'],low:[],
  about:'从最高位开始比较两个无符号四位字。遇到第一对不同位即可决定大小。四位全相同时才使用低位组的比较结果。',
  pins:[
   ['A0～A3、B0～B3','A3、B3 为最高位。A0、B0 为最低位。'],
   ['A<BIN、A>BIN、A=BIN','级联输入，分别接低位片同名比较结果。单片或最低位片依次接 0、0、1。'],
   ['A<B、A>B、A=B','三个高有效输出。正常级联时只有一个为 1，从最高位片读取最终结果。']
  ],
  tips:'图 4-12 从左到右依次比较最低四位、中间四位和最高四位。只有本组相等时，低位片的结论才会传到本片输出。',
  examples:[
   example('单片比较',[...bits(9),...bits(6),0,0,1],'A = 9，B = 6。清除 A3，A 变为 1。观察 A>B 和 A<B 如何交换电平。'),
   example('例 12 · 传递低位结果',[...bits(5),...bits(5),1,0,0],'本组相等，低位片报告 A<B。将 A3 改为 1，高位片即可独立决定 A>B。'),
   example('相等检测',[...bits(12),...bits(12),0,0,1],'A、B 都为 1100，A=B 输出为 1。翻转任意一个数据位，相等指示即熄灭。')
  ],
  calc(v){
   // 同位相等时，按器件功能表处理全部八种级联输入，含非标准组合。
   let r=[and(neg(v[9]),neg(v[10])),and(neg(v[8]),neg(v[10])),v[10]];
   for(let i=0;i<4;i++){
    const a=v[i],b=v[i+4];
    r=choose(a,choose(b,r,[1,0,0]),choose(b,[0,1,0],r));
   }
   return r;
  },
  summary(v,y){
   const a=num(v.slice(0,4)),b=num(v.slice(4,8)),valid=v.slice(8,11);
   const text=y.some(x=>x==null)?'比较结果未定':y[0]+y[1]+y[2]!==1?'没有唯一比较结果':['A < B','A > B','A = B'][y.indexOf(1)];
   const warning=valid.every(x=>x!=null)&&valid[0]+valid[1]+valid[2]!==1?'，请核对级联输入':'';
   return '本片 A = '+fmt(a)+'，B = '+fmt(b)+'　'+text+warning;
  }
 },
 '74X283':{
  title:'四位二进制先行进位加法器', page:78,
  inputs:[...names('A',4,1),...names('B',4,1),'C0'],outputs:[...names('S',4,1),'C4'],low:[],
  about:'计算 A + B + C0。S4 到 S1 给出低四位，C4 给出最高位进位。本模型只显示稳态结果。',
  pins:[
   ['A1～A4、B1～B4','两组四位输入。图 4-14 中 X0 接 A1，X3 接 A4，Y 组同理。'],
   ['C0','最低位进位输入。多片相加时接低位片的 C4。'],
   ['S1～S4','从最低位到最高位的四个和位。图 4-14 中 S1 对应外部 S0。'],
   ['C4','最高位进位，对应图 4-14 的外部 C3。不能据此单独判断补码溢出。']
  ],
  tips:'图 4-15 将减数逐位取反再送入 B 组，并设 C0 = 1。此时低四位为模 16 的差，C4 = 0 表示无符号减法产生借位。',
  examples:[
   example('例 14（2）· 进位',[...bits(5),...bits(10),1],'0101 + 1010 + 1 的五位结果为 10000。把 C0 改为 0，查看 C4 和四个和位如何变化。'),
   example('例 14（1）· 核对题干',[...bits(2),...bits(7),0],'按题干的 0010 得到 1001。若把 A3 改为 1，则输入变为书中解答所用的 0110，结果为 1101。'),
   example('例 14（3）· 读取五位和',[...bits(10),...bits(11),0],'两数之和为 21。按 C4、S4、S3、S2、S1 的次序读 10101。'),
   example('例 15 · 减法与借位',[...bits(3),...bits(15-5),1],'求 3 − 5。B 组接 0101 的反码 1010。观察 S4～S1 = 1110 且 C4 = 0。将 A4 置 1，可改算 11 − 5。')
  ],
  calc(v){
   const y=[];
   let c=v[8];
   for(let i=0;i<4;i++){
    const x=v[i],b=v[i+4];
    y.push(x==null||b==null||c==null?null:x^b^c);
    c=x===b?x:x===c?x:b===c?b:null;
   }
   y.push(c);
   return y;
  },
  summary(v,y){return decimal(v.slice(0,4))+' + '+decimal(v.slice(4,8))+' + '+fmt(v[8])+' = '+decimal(y)+'　C4 = '+fmt(y[4])+'，S4～S1 = '+word(y.slice(0,4))}
 }
};
for(const chip of Object.values(all)){
 chip.defaults=chip.examples[0].values.slice();
 const explain=chip.summary;
 chip.summary=(v,y)=>explain(v,y??chip.calc(v));
}
window.COMBO=all;
})();

