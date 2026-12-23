/* 题目参考电路。只保存构造函数，打开题目才分配元件。信号端口按题意显式声明。 */
(()=>{
 'use strict';
 const map=Object.create(null);
 function define(id,fn){if(map[id])throw Error('重复题号 '+id);map[id]=fn}
 function make(id){
   if(!map[id])return null;
   const graph={goal:'blank',nodes:[],links:[],probes:[]};
   const inputs=[],outputs=[],sequences=[],byId=new Map(),fixed=[];
   const result={id,graph,inputs,outputs,clk:null,cycles:48,care:null,note:'',sequences};
   const fail=why=>{throw Error(id+' · '+why)};
   const node=(t,opts={})=>{
    const d=Sim.spec(t);if(!d)fail('未知元件 '+t);
    const n={t,id:graph.nodes.length+1,v:0,x:140+320*(graph.nodes.length%9),y:220+200*Math.floor(graph.nodes.length/9),...opts};
    if(n.tag)n.tag=String(n.tag).replaceAll('<','＜').replaceAll('>','＞').slice(0,16);
    if(graph.nodes.length>=96)fail('超过96个元件');
    if(d.inputs.length)n.set=d.defaults.slice();
    graph.nodes.push(n);byId.set(n.id,n);
    return d.outputs.map((_,o)=>({id:n.id,o}))
   };
   function port(sig){
    if(Array.isArray(sig)&&sig.length===1)sig=sig[0];
    if(!byId.has(sig?.id)||!Number.isInteger(sig.o))fail('信号未定义 '+String(sig));
    return sig
   }
   function set(q,i,sig){
    const n=byId.get(port(Array.isArray(q)?q[0]:q).id);
    if(!Number.isInteger(i)||!n.set||i>=n.set.length||i<0)fail(n.t+' 的输入下标 '+i+' 不合法');
    graph.links=graph.links.filter(l=>!(l.b===n.id&&l.i===i));
    if(sig==null){n.set[i]=Sim.spec(n.t).defaults[i];return}
    if([0,1,true,false].includes(sig)){
     if(n.t.startsWith('74')||n.t.endsWith('ff')||n.t==='lut4'){n.set[i]=+sig;return}
     sig=constant(+sig)
    }
    const {id:a,o}=port(sig);
    graph.links.push({a,o,b:n.id,i})
   }
   function constant(v){return fixed[v]??=node(v?'high':'low')[0]}
   function part(t,args=[],options={}){
    const q=node(t,options);
    args.forEach((v,i)=>{if(v!=null)set(q,i,v)});
    return q
   }
   const gate=(t,args)=>{
    if(!args.length)fail('空逻辑门');
    if(args.length===1)return t==='not'||t==='nand'||t==='nor'||t==='xnor'?part('not',args)[0]:args[0];
    if(args.length===2)return part(t,args)[0];
    const mid=Math.ceil(args.length/2),base=({nand:'and',nor:'or',xnor:'xor'})[t]||t;
    return part(t,[gate(base,args.slice(0,mid)),gate(base,args.slice(mid))])[0]
   };
   const b={
    input(name,v=0){
     const p=node('in',{tag:name,v:+v})[0];
     inputs.push({...p,name:String(name)});return p
    },
    clock(){if(!result.clk)result.clk=node('clk')[0].id;return {id:result.clk,o:0}},
    out(name,sig){
     if(sig===0||sig===1)sig=constant(sig);
     const p=port(sig);outputs.push({...p,name:String(name)});return p
    },
    part,set,
    lut(bits,mask){return part('lut4',[...Array(4-bits.length).fill(0),...bits],{mask:mask&65535})[0]},
    note(s){result.note+=(result.note?' ':'')+s},
    cycles(n){result.cycles=n},
    care(fn){result.care=fn},
    sequence(seq){sequences.push(seq)}
   };
   for(const k of ['and','or','not','xor','nand','nor','xnor'])b[k]=(...args)=>gate(k,args);
   map[id](b);
   if(!outputs.length)fail('没有输出');
   if(graph.links.length>512)fail('超过512条导线');
   if(result.clk)graph.probes.push(result.clk+':0');
   for(const {id:n,o} of outputs){const k=n+':'+o;if(!graph.probes.includes(k)&&graph.probes.length<20)graph.probes.push(k)}
   const e=Sim.create(graph);if(e.loop||e.invalid)fail(e.error);
   if(window.Reference.layout)window.Reference.layout(graph,result);
   return result
 }
 window.Reference={make,map};window.define=define
})();


;
/* 组合逻辑参考接线。输入、输出按题面从高到低展示，内部总线始终低位在前，
   以便与芯片真实引脚顺序一致。所有数值都是实际电平。 */
(()=>{
'use strict';
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const rev=a=>a.slice().reverse();
const bits=(x,n=4)=>list(n,i=>Math.floor(x/2**i)%2);
const number=a=>a.reduce((v,x)=>2*v+x,0);
function pins(b,names,initial=0){
 const labels=names.split(' '),v=rev(bits(initial,labels.length));
 return labels.map((name,i)=>b.input(name,v[i]));
}
function word(b,name,n=4,initial=0,first=0){
 const v=bits(initial,n);
 return rev(list(n,i=>b.input(name+(first+n-1-i),v[n-1-i])));
}
function show(b,name,v,first=0){
 for(let i=v.length-1;i>=0;i--)b.out(name+(i+first),v[i]);
}
const add=(b,x,y,cin=0)=>b.part('74X283',[...x,...y,cin]);
const compare=(b,a,c,lower=[0,0,1])=>b.part('74X85',[...a,...c,...lower]);
function flags(b,[lt,gt,eq]){b.out('LT',lt);b.out('EQ',eq);b.out('GT',gt)}
const choose=(b,data,[a,c,d],en=0)=>b.part('74X151',[en,a,c,d,...data]);
const decode=(b,[a,c,d],g=1,ga=0,gb=0)=>b.part('74X138',[g,ga,gb,a,c,d]);
const dual=(b,data,[a,c],g1=0,g2=0)=>b.part('74X153',[...data,a,c,g1,g2]);
const selectBus=(b,a,c,s)=>b.part('74X157',[...a.flatMap((x,i)=>[x,c[i]]),s,0]);
const combine=(b,out,...indices)=>b.nand(...indices.map(i=>out[i]));
const legalBCD=v=>number(v)<=9;
function priority(b,value){
 const requests=word(b,'I',8,value);
 const y=b.part('74X148',[...requests,0]);
 show(b,'A',y.slice(0,3));
}

define('e4-1',b=>{
 const [A,B,C]=pins(b,'A B C',5);
 const L=b.nand(A,B),J=b.nand(A,C,L),K=b.nand(B,C,L);
 b.out('F',b.nand(b.nand(A,J,L),b.nand(C,J,K),b.nand(B,K,L)));
 b.out('H',b.nand(L,J,K));
 b.note('按图 4-1 的中间节点复现。多输入门拆为二输入门，核对 F、H 两列的稳态逻辑。');
});
define('e4-2',b=>{
 const [A,B,C]=pins(b,'A B C',6);
 b.out('F',b.or(b.and(A,B),b.and(A,C),b.and(B,C)));
 b.note('三票均为高有效。测试一票、两票和三票同意的情形。');
});
define('e4-3',b=>{
 priority(b,0b11110101);
 b.note('默认第一问。I7 优先级最高，I 与 A 都按低有效端的实际电平填写，EI 固定为低。');
});
define('e4-4',b=>{
 const i=word(b,'I',10,8);
 b.care(v=>v.filter(Boolean).length===1);
 const digit=(...a)=>b.or(...a.map(k=>i[k]));
 show(b,'Y',[digit(1,3,5,7,9),digit(2,3,6,7),digit(4,5,6,7),digit(8,9)]);
 b.note('十中取一。只判恰有一条输入为高的十种组合，输出按 Y3～Y0 组成 8421 码。');
});
define('e4-5',b=>{
 const i=word(b,'I',32,2**32-1-2**26-2**3);
 const group=[];
 let en=0;
 for(let g=3;g>=0;g--){
  group[g]=b.part('74X148',[...i.slice(g*8,g*8+8),en],{tag:'组'+g});
  en=group[g][4];
 }
 const merge=k=>b.nand(...group.map(y=>y[k]));
 show(b,'RA',[merge(0),merge(1),merge(2),b.nand(group[3][3],group[1][3]),b.nand(group[3][3],group[2][3])]);
 b.out('RGS',merge(3));
 b.note('32 路请求均低有效，31 号优先级最高。RA4～RA0 为高有效编号，RGS 区分无人请求与 0 号获选。');
});
define('e4-6',b=>{
 const n=word(b,'N',4,11),en=b.input('EN_L');
 const y0=decode(b,n,1,n[3],en),y1=decode(b,n,n[3],en,0);
 show(b,'Y',[...y0,...y1]);
 b.note('共用低有效总使能 EN_L。Y0～Y7 和 Y8～Y15 分别来自低、高两片，选中端为低。');
});
define('e4-7',b=>{
 const [W,X,Y]=pins(b,'W X Y',6);
 const r=decode(b,[Y,X,W]);
 b.out('F',combine(b,r,0,3,6,7));
 b.note('W 为最高位，Y 为最低位。对应题中的低有效译码器和一个四输入与非门。');
});
define('e4-8',b=>{
 const [A,B,C,D]=pins(b,'A B C D',8),[na,nb,nc,nd]=[A,B,C,D].map(x=>b.not(x));
 b.care(legalBCD);
 show(b,'Y',[
  b.and(na,nb,nc,nd),b.and(na,nb,nc,D),b.and(nb,C,nd),b.and(nb,C,D),
  b.and(B,nc,nd),b.and(B,nc,D),b.and(B,C,nd),b.and(B,C,D),b.and(A,nd),b.and(A,D)
 ]);
 b.note('A、B、C、D 的权依次为 8、4、2、1。只检查合法十进制输入，高有效输出。成本另按原题的门输入数比较。');
});
define('e4-9',b=>{
 const s=word(b,'S',3,5),en=b.input('EN_L');
 const d=list(8,i=>word(b,'D'+i+'_',4,2*i));
 show(b,'Y',list(4,j=>choose(b,d.map(x=>x[j]),s,en)[0]));
 b.note('四片并行。D5_3～D5_0 代表第 5 路的四位，其他各路同理。所有位共用地址与低有效使能。');
});
define('e4-10',b=>{
 const a=word(b,'XA',5,21),en=b.input('EN_L'),x=word(b,'X',32,0x55aa55aa);
 const sel=b.part('74X139',[en,a[3],a[4],1,0,0]);
 const rows=list(4,i=>choose(b,x.slice(8*i,8*i+8),a,sel[i])[1]);
 b.out('XOUT',b.nand(...rows));
 b.note('低三位选片内数据，高两位选组。试验 7 与 8 的边界，再检查总使能为高的情况。');
});
define('e4-11',b=>{
 const a=word(b,'XA',4,13),d=list(16,i=>word(b,'D'+i+'_',2,i%4));
 const top=b.not(a[3]);
 show(b,'Y',list(2,j=>{
  const row=d.map(x=>x[j]);
  return b.nand(choose(b,row.slice(0,8),a,a[3])[1],choose(b,row.slice(8),a,top)[1]);
 }));
 b.note('16 路各两位，D13_1、D13_0 为第 13 路的高低位。用四片八选一复现两组分组选通。');
});
define('e4-12',b=>{
 const x=word(b,'X',12,0x8a6),y=word(b,'Y',12,0x8a5);
 let c;
 for(let i=0;i<12;i+=4)c=compare(b,x.slice(i,i+4),y.slice(i,i+4),c);
 flags(b,c);
 b.note('比较无符号十二位数，LT、EQ、GT 分别表示 X 小于、等于、大于 Y。最低位片按单片方式初始化。');
});
define('e4-14',b=>{
 const x=word(b,'X',4,2),y=word(b,'Y',4,7),cin=b.input('CIN');
 const r=add(b,x,y,cin);
 show(b,'S',r.slice(0,4));b.out('C3',r[4]);
 b.note('初值按第一问题干的 0010。沿用图外位号，芯片 S1～S4 对应 S0～S3，C4 对应 C3。');
});
define('e4-15',b=>{
 const a=word(b,'a',4,3),c=word(b,'b',4,5);
 const y=add(b,a,c.map(x=>b.not(x)),1);
 show(b,'S',y.slice(0,4));b.out('bout_L',y[4]);
 b.note('计算 a − b，低四位为模 16 的差。按芯片 C4 的实际电平读取 bout_L，0 表示有借位。');
});

define('e4-18',b=>{
 const [A,B,C,D]=pins(b,'A B C D',9);
 const yes=b.and(A,b.or(B,C,D)),unanimous=b.and(B,C,D);
 b.out('F',b.or(yes,unanimous));
 b.note('A 表示领导，B、C、D 表示三名助手，赞成为 1。助手全体赞成时，分别试两种领导意见。');
});
define('e4-19',b=>{
 const [A,B,C1,C2]=pins(b,'A B C1 C2',12);
 const n=b.nand(b.xor(A,C1),b.xor(B,C1));
 b.out('F',b.xor(b.not(n),C2));
 b.note('按题图保留与非门及其后的反相器。固定控制码 C1C2 后，分别遍历四组 AB。');
});
define('e4-20',b=>{
 const en=b.input('EN_L'),a=word(b,'ASRC',2,1),c=word(b,'BSRC',2,2);
 const r=b.part('74X139',[en,...a,b.not(en),...c]);
 'PQRSTUVW'.split('').forEach((x,i)=>b.out('SEL'+x+'_L',r[i]));
 b.note('只判图 4-22 改正后的八条低有效选通信号。EN_L 在两组间切换，画布不模拟三态总线的电气冲突。');
});
define('e4-21',b=>{
 const [x3,x2,x1]=pins(b,'X3 X2 X1',4),nx3=b.not(x3);
 const m=dual(b,[x3,0,nx3,1,0,0,0,0],[x1,x2],0,1);
 const f=b.nand(b.nand(x3,b.not(x2),b.not(x1)),b.nand(nx3,x2),b.nand(x2,x1));
 b.out('MUX',m[0]);b.out('F',f);
 b.note('MUX 是用 74X153 第一组复现的原图输出，F 是对应的与非逻辑。检查两路在八种输入下是否一致。');
});
define('e4-22',b=>{
 const x=word(b,'X',4,7),y=word(b,'Y',4,3);
 b.care(v=>legalBCD(v.slice(0,4))&&legalBCD(v.slice(4)));
 const s=add(b,[x[1],x[2],x[3],0],[y[0],y[1],y[0],y[1]]);
 const t=add(b,[s[2],s[3],s[4],0],[y[2],y[3],y[2],y[3]]);
 show(b,'Z',[x[0],s[0],s[1],...t.slice(0,4)]);
 b.note('按图 4-24 复现两个 8421 BCD 数位的接线。X、Y 各限 0～9，Z6～Z0 读作七位二进制数。');
});
function threshold(b,[x0,x1,x2,x3]){
 return b.nand(b.not(x3),b.nand(x2,x0),b.nand(x2,x1));
}
define('e4-23',b=>{
 const a=word(b,'A',4,5);
 b.care(legalBCD);b.out('F',threshold(b,a));
 b.note('只判合法 8421 码。三输入与非门在画布上分级实现，题目要求的两级结构按原多输入门计。');
});
define('e4-24',b=>{
 const x=word(b,'X',4,6),[x0,x1,x2,x3]=x;
 b.care(legalBCD);
 const y2=b.nand(b.not(x3),b.nand(x2,b.not(x1),b.not(x0)));
 show(b,'Y',[x0,x1,y2,threshold(b,x)]);
 b.note('采用第一种方案，10～15 视作无关项。图中反相器提供题设允许直接使用的反变量。');
});
define('e4-25',b=>{
 const a=word(b,'A',8,0x35);
 show(b,'Y',decode(b,a,b.and(a[4],a[5]),a[3],b.or(a[6],a[7])));
 b.note('八位地址从 A7 到 A0。每个输出均为低有效片选，启用范围外应全部为高。');
});
function decodedArithmetic(b,subtract){
 const [x,y,c]=pins(b,subtract?'X Y BIN':'X Y CIN',3);
 const r=decode(b,[c,y,x]);
 b.out(subtract?'D':'S',combine(b,r,1,2,4,7));
 b.out(subtract?'BOUT':'COUT',subtract?combine(b,r,1,2,3,7):combine(b,r,3,5,6,7));
 b.note(subtract?'一位全减器。BIN 是低位借入，D 和 BOUT 均高有效。':'一位全加器。CIN 是低位进位，S 和 COUT 均高有效。');
}
define('e4-26',b=>decodedArithmetic(b,true));
define('e4-27',b=>{
 const [A,B,C,D,E]=pins(b,'A B C D E',22);
 const r=decode(b,[E,C,A],D,B);
 b.out('F',combine(b,r,0,1,3,4,6));
 b.note('按 ABCDE 从高到低读五位编号。注意芯片的三位片内地址与题目五位编号的区别。');
});
define('e4-28',b=>{
 const [A,B,C]=pins(b,'A B C',3);
 b.out('F',choose(b,[1,1,0,1,0,0,0,1],[C,B,A])[0]);
 b.note('变量顺序为 ABC，A 权最高。芯片 A 端是地址低位，输出用不带小圆圈的 Y。');
});
define('e4-29',b=>{
 const [W,X,Y,Z]=pins(b,'W X Y Z',9);
 const d=[1,Z,0,Z,Z,0,Z,b.not(Z)];
 const first=choose(b,d,[Y,X,W]),other=dual(b,d,[Y,X],W,b.not(W));
 b.out('F151',first[0]);b.out('F153',b.or(...other));
 b.note('同一函数的两种实现，按 WXYZ 排列输入。F151 与 F153 均需符合题给的最小项集合。');
});
define('e4-30',b=>{
 const x=word(b,'X',4,3,1);
 b.care(v=>number(v)>=3&&number(v)<=12);
 show(b,'Y',add(b,x,bits(13)).slice(0,4),1);
 b.note('按图 4-31 的外部编号，X4、Y4 是最高位。只检查余 3 码 0011～1100，不取末级进位。');
});
define('e4-31',b=>{
 const x=word(b,'X',4,9),y=word(b,'Y',4,3),m=b.input('M',1);
 const r=add(b,x,y.map(k=>b.xor(k,m)),m);
 show(b,'S',r.slice(0,4));b.out('C4',r[4]);
 b.note('M 为 0 时求和，为 1 时求 X − Y。C4 直接读芯片电平，减法时 0 表示产生借位。');
});
define('e4-32',b=>{
 const x=word(b,'X',4,4);
 b.care(v=>number(v)<=4||(number(v)>=8&&number(v)<=12));
 const l=compare(b,x,bits(5))[0];
 show(b,'Y',add(b,x,[l,l,0,0]).slice(0,4));
 b.note('本题 5421 码采用 0000～0100、1000～1100 两段。只判这十个输入，输出为余 3 码。');
});
define('e4-33',b=>{
 const [a0,a1]=word(b,'A',2,3),[b0,b1]=word(b,'B',2,2);
 const prod=add(b,[b.and(a0,b0),b.and(a1,b0),0,0],[0,b.and(a0,b1),b.and(a1,b1),0]);
 show(b,'P',prod.slice(0,4));
 const x=word(b,'X',4,8),y=word(b,'Y',4,7);
 b.care(v=>legalBCD(v.slice(4,8))&&legalBCD(v.slice(8,12)));
 const s=add(b,x,y),lo=s.slice(0,4);
 const k=b.or(s[4],compare(b,lo,bits(9))[1]);
 b.out('C10',k);show(b,'S',add(b,lo,[0,k,k,0]).slice(0,4));
 b.note('两小问独立。P 为两位数 A、B 的乘积，部分积按位权校正。X、Y 各取合法 BCD 码，C10 和 S 表示十进制和的十位与个位。');
});
define('e4-34',b=>{
 const [x0,x1]=word(b,'X',2,3);
 const five=[x0,x1,x0,x1];
 show(b,'Y',add(b,five,[0,x0,x1,0]));
 show(b,'P',five);
 b.note('X 为二位无符号数。Y4～Y0 验证 7X，P3～P0 验证 5X，后者允许直接引线。');
});
define('e4-35',b=>{
 const x=word(b,'X',4,15);
 show(b,'Y',[0,x[0],...add(b,x,[x[1],x[2],x[3],0])]);
 b.note('按 6X 验证七位结果。Y0 是常量端，Y6 来自最高位进位。');
});
define('e4-36',b=>{
 const x=word(b,'X',4,9),y=word(b,'Y',4,6),m=b.input('M');
 const gt=compare(b,x,y)[1];
 show(b,'Z',selectBus(b,x,y,b.xor(gt,m)));
 b.note('比较无符号四位数。M 为 0 取较小值，为 1 取较大值。两数相等时也要检查两种模式。');
});

define('x4-2',b=>{
 const [A,B]=pins(b,'A B',2);
 b.out('F',selectBus(b,[A,0,0,0],[1,0,0,0],B)[0]);
 b.note('用 74X157 的第一路代替图中的二选一器件。按选项把 B 作为选择端，检查 F 是否总与目标或函数相同。');
});
define('x4-3',b=>{
 const [A,B,C,D]=pins(b,'A B C D',4);
 const data=[0,D,0,1,D,b.not(D),1,D];
 b.out('F',choose(b,data,[C,B,A])[0]);
 b.note('搭完整四变量函数，ABC 为地址，D 为剩余变量。先固定 ABC = 010 比较两行，再核对其他地址。');
});
function distribute(b){
 const s=word(b,'S',3,5),d=b.input('D');
 show(b,'Y',decode(b,s,1,d));
 b.note('用 74X138 的低有效使能端送入 D，选中一路跟随 D，其余各路为高。固定 D = 0 后遍历地址。');
}
define('x4-4',distribute);
define('x4-5',distribute);
define('x4-6',b=>{
 priority(b,0b10101011);
 b.note('题设的 2、4、6 号输入已拉低。Y2_L～Y0_L 对应芯片 A2～A0，按低有效端的实际电平读数。');
});
define('x4-7',b=>{
 const [a,c]=pins(b,'ai bi',3);
 b.out('fi',b.xor(b.not(a),c));
 b.note('判一位相等比较的四行真值表。参考图用反相器和异或门。');
});
define('x4-8',b=>{
 const s=word(b,'S',3,2),d=word(b,'D',8,0x54);
 b.out('Y',choose(b,d,s)[0]);
 b.note('用八路选一的实际器件验证题意。地址为 S2～S0，选中的一路数据送同相输出 Y。');
});
define('x4-9',b=>{
 const [W,X,Y,Z]=pins(b,'W X Y Z',8),nz=b.not(Z);
 b.out('F',choose(b,[1,Z,0,Z,nz,0,Z,nz],[Y,X,W])[0]);
 b.note('照图题 4-2 接线，按 WXYZ 排列输入。留意地址 100 对应的接线与例 29 不同。');
});
define('x4-14',b=>{
 const [C,B,A,D]=pins(b,'C B A D',12);
 b.out('F',choose(b,[D,D,1,0,D,D,b.not(D),0],[A,B,C])[0]);
 b.note('按图题 4-3 复现。真值表以 CBAD 排列，前三位选择通道，最后一位是数据变量。');
});
define('x4-15',b=>{
 const [A,B,C,D]=pins(b,'A B C D',9);
 const [lt,gt,eq]=compare(b,[B,A,0,0],[D,C,0,0]);
 b.out('F1',gt);b.out('F2',eq);b.out('F3',lt);
 b.note('按题面把 AB、CD 各看作两位数。用 74X85 的低两位复核真值表，F1、F2、F3 依次表示大于、相等、小于。');
});
define('x4-16',b=>{
 const [a,c,d,e]=pins(b,'A1 B1 A2 B2',13);
 const f=(x,y,z,w)=>b.nand(b.nand(x,y,b.not(z)),b.nand(x,y,b.not(w)));
 b.out('Y1',f(a,c,d,e));b.out('Y2',f(d,e,a,c));
 b.note('BUT 门的两路按组交换输入得到。反相器等效于两输入并接的与非门，多输入门分级验证。');
});
define('x4-17',b=>{
 const c=b.input('C'),a=word(b,'A',2,1),d=word(b,'B',2,1);
 b.out('Y',b.or(c,b.xor(a[1],d[1]),b.xor(a[0],d[0])));
 b.note('复现一次处理两位的迭代单元。参考图用异或等效表示不等项，最小积之和另按题意写出。');
});
define('x4-18',b=>{
 const [A,B,C,D,E]=pins(b,'A B C D E',16);
 const [W,X,Y,Z]=pins(b,'W X Y Z',7);
 const a=decode(b,[Z,Y,X]),m=decode(b,[C,B,A]),c=decode(b,[C,B,A],1,D);
 const d=b.part('74X139',[C,B,A,C,E,D]),e=decode(b,[Y,X,W]),f=b.part('74X139',[W,Z,X,Z,Y,X]);
 b.out('Fa',combine(b,a,2,4,7));
 b.out('Fb',combine(b,m,0,1,2));
 b.out('Fc',combine(b,c,1,2,3,7));
 b.out('Fd',combine(b,d,0,2,3));b.out('Gd',combine(b,d,4,5));
 b.out('Fe',combine(b,e,1,3,5,6));b.out('Ge',combine(b,e,2,3,4,7));
 b.out('Ff',combine(b,f,0,3,5,6));
 b.note('六小问各用一片译码器，同名输入共用开关。输出后缀 a～f 对应小问，d、e 各有两路。仅 b 给出的是最大项之积。');
});
define('x4-19',b=>{
 const [A,B,C,D]=pins(b,'A B C D',6);
 b.care(v=>![8,9,12,15].includes(number(v)));
 b.out('F',combine(b,decode(b,[D,C,B],1,A),1,3,4,6));
 b.note('按 ABCD 的二进制编号，8、9、12、15 是无关项。画布可观察这些状态，但不作为判题依据。');
});
define('x4-20',b=>{
 const r=decode(b,word(b,'X',3,0));
 const low=combine(b,r,0,2,4,6);
 show(b,'Y',[low,low,combine(b,r,1,2,3,5,6,7),combine(b,r,3,5),combine(b,r,4,5,7),combine(b,r,6,7)]);
 b.note('按 X² + 3 验证六位输出。Y1 与 Y0 共用一条逻辑信号，可以从同一节点引出。');
});
define('x4-21',b=>decodedArithmetic(b,false));
define('x4-22',b=>{
 const r=decode(b,word(b,'X',3,6));
 show(b,'Z',[combine(b,r,4,6,7),combine(b,r,5,6,7),combine(b,r,3,4,5,6)]);
 b.note('按三段定义核对 Z2～Z0。分别在区间内外和两个端点检查分段取值。');
});
define('x4-23',b=>{
 const a=word(b,'A',10,0x2b4);
 const g1=b.nor(a[8],a[6],a[3]),g2=b.nand(a[9],a[7],a[5],a[4]);
 show(b,'Y',decode(b,a,g1,g2));
 b.note('十位地址按 A9～A0 读数，Y0～Y7 低有效。测试 2B0H～2B7H 以及两侧紧邻地址。');
});
define('x4-24',b=>{
 const [A,B,s1,s0]=pins(b,'A B S1 S0',9);
 const n=b.not(s0);
 b.out('Y',choose(b,[0,1,s0,0,s0,0,n,n],[s1,B,A])[0]);
 b.note('按表题 4-1。固定模式 S1S0 后遍历 AB，再切到下一模式，检查四个不同函数。');
});
define('x4-25',b=>{
 const x=word(b,'I',4,11),[i0,i1,i2,i3]=x;
 b.care(v=>number(v)<=4||number(v)>=11);
 const n=b.nand(i2,i1);
 show(b,'Y',selectBus(b,x,[i0,b.nand(i1,i1),n,b.nand(n,n)],i3));
 b.note('2421 合法码为 0000～0100 和 1011～1111。除 74X157 外使用三个二输入与非门，可装在一片四与非门芯片中。');
});
define('x4-26',b=>{
 const s=word(b,'S',4,11),d=word(b,'D',16,0xa50f);
 const low=dual(b,d.slice(0,8),s),high=dual(b,d.slice(8),s);
 const last=dual(b,[...low,...high,0,0,0,0],s.slice(2),0,1);
 b.out('Y',last[0]);
 b.note('只用 74X153。末片仅启用第一组，另一组保持禁止。遍历十六个地址验证选择关系。');
});
define('x4-27',b=>{
 const s=word(b,'S',3,7);
 const [a,c,d,e]=list(4,i=>word(b,'ABCD'[i],2,i));
 const bit=list(2,i=>choose(b,[a[i],c[i],a[i],d[i],a[i],e[i],a[i],c[i]],s)[0]);
 const low=b.and(s[0],b.or(b.not(s[1]),s[2])),high=b.and(s[0],b.xor(s[2],s[1]));
 const pair=dual(b,[a[0],c[0],d[0],e[0],a[1],c[1],d[1],e[1]],[low,high]);
 show(b,'U',bit);show(b,'V',pair);
 b.note('用相邻两位代表 18 位总线。U 由两片 74X151 产生，V 由一片 74X153 与码转换器产生。重复九组位片时可共用控制逻辑。');
});
define('x4-28',b=>{
 const s=word(b,'S',3,5),w=list(5,i=>word(b,'ABCDE'[i],4,2*i+1));
 const group=i=>w.slice(1).map(v=>v[i]);
 const pair=i=>dual(b,[...group(i),...group(i+1)],s.slice(1));
 show(b,'T',selectBus(b,w[0],[...pair(0),...pair(2)],s[0]));
 b.note('五路各四位，总计两片 74X153 和一片 74X157。A3～A0 为第一组，T3～T0 为输出。');
});
define('x4-29',b=>{
 const [s0,s1,s2]=word(b,'S',3,3);
 const data=list(4,i=>word(b,'PQRT'[i],2,i));
 const group=i=>rev(data).map(v=>v[i]);
 const c1=b.nand(s2,s1),c0=b.nand(s1,s0);
 b.out('C1',c1);b.out('C0',c0);
 show(b,'Y',dual(b,[...group(0),...group(1)],[c0,c1]));
 b.note('同时验证码转换器输出 C1C0 和两位数据 Y1Y0。T、R、Q、P 的接入次序依图题 4-4。');
});

define('x4-30',b=>{
 const i=word(b,'I',8,0x7e);
 const y=b.part('74X148',[...rev(i),0]);
 show(b,'A',y.slice(0,3));b.out('AVALID',y[4]);
 b.note('外部 I0 优先级最高，输入低有效。直接读高有效编号与 AVALID。无人请求时按本题单片直接接线的实际空闲电平核对。');
});
define('x4-31',b=>{
 const i=word(b,'I',8,0x49);
 const y=b.part('74X148',[...i.map(x=>b.not(x)),0]);
 show(b,'A',y.slice(0,3).map(x=>b.xor(x,y[4])));
 b.out('IDLE',b.not(y[4]));
 b.note('外部 8 路请求与编码均为高有效。I7 优先级最高，空闲时要求地址为 111，并另设 IDLE。');
});
define('x4-32',b=>{
 const i=word(b,'I',10,0x2df);
 const top=b.nand(i[9],i[8]);
 const y=b.part('74X148',[...i.slice(0,8),top]);
 show(b,'B',[b.nand(y[0],i[9]),b.not(y[1]),b.not(y[2]),top]);
 b.out('EO',y[4]);
 b.note('I0～I9 均低有效，9 号优先级最高。按高有效 8421 码读 B3～B0，EO 为低表示空闲。');
});
define('x4-33',b=>{
 const [x0,x1,x2]=word(b,'X',3,5);
 show(b,'Y',[x0,...add(b,[0,x0,x1,x2],[x1,x2,0,0])]);
 b.note('复现图题 4-5。图中 A0 对应芯片 A1，Y0 直通输入，Y5 为进位。');
});
define('x4-34',b=>{
 const x=word(b,'X',4,5);
 b.care(legalBCD);
 const fix=compare(b,x,bits(4))[1];
 show(b,'Y',add(b,x,[0,fix,fix,0]).slice(0,4));
 b.note('仅检查十个合法 8421 码字。输出为 2421 码，按题设采用 0000～0100、1011～1111。');
});
define('x4-35',b=>{
 const x=word(b,'X',4,13);
 const k=compare(b,x,bits(9))[1];
 show(b,'Y',add(b,x,[0,k,k,0]));
 b.note('输入范围为 0～15。Y4 为十位，Y3～Y0 为个位的 8421 码，不能把五位整体当成二进制数。');
});
define('x4-36',b=>{
 const a=word(b,'A',4,9),x=word(b,'B',4,9),y=word(b,'C',4,6);
 const [l1,g1,e1]=compare(b,a,x),[l2,g2,e2]=compare(b,a,y);
 b.out('Fequal',b.and(e1,e2));
 b.out('Famax',b.or(b.and(g1,g2),b.and(g1,e2),b.and(e1,g2)));
 b.out('Famin',b.or(b.and(l1,l2),b.and(l1,e2),b.and(e1,l2)));
 b.note('按原书，并列最大或最小也计入相应输出。三数全相等时只置 Fequal。');
});
define('x4-37',b=>{
 const a=word(b,'A',16,0x12a5),c=word(b,'B',16,0x1296);
 const r=list(4,i=>compare(b,a.slice(4*i,4*i+4),c.slice(4*i,4*i+4)));
 flags(b,compare(b,r.map(v=>v[1]),r.map(v=>v[0])));
 b.note('四组并行送第五片，LT、EQ、GT 分别表示 A 小于、等于、大于 B。只判稳态结果，树形深度另按图核对。');
});
define('x4-38',b=>{
 const a=word(b,'A',5,18),c=word(b,'B',5,19);
 const lt=b.and(b.not(a[0]),c[0]),gt=b.and(a[0],b.not(c[0]));
 flags(b,compare(b,a.slice(1),c.slice(1),[lt,gt,b.nor(lt,gt)]));
 b.note('比较两个无符号五位数。LT、EQ、GT 分别表示 A 小于、等于、大于 B，先试高四位相同的情况。');
});
define('x4-39',b=>{
 const x=word(b,'x',3,3),y=word(b,'y',3,1);
 const c1=b.and(x[0],y[0]);
 const c2=b.or(b.and(x[1],y[1]),b.and(b.or(x[1],y[1]),c1));
 b.out('s2',b.xor(x[2],y[2],c2));
 b.note('最低进位固定为 0。仅判从 0 起编号的第三个和位 s2，等价于 74X283 的 S3。');
});
define('x4-40',b=>{
 const x=word(b,'X',3,3),y=word(b,'Y',3,3);
 b.out('MATCH_L',choose(b,decode(b,x),y)[0]);
 b.note('只用一片译码器和一片八选一。MATCH_L 低有效，两个三位数相等时输出 0。');
});
})();

;
/* 触发器和同步状态机。触发器数组按注释或名称的书写顺序排列。
 * 图中有分支、反相端和派生时钟时直接接线，判题只读取声明的观察端。 */
(()=>{
'use strict';
const bits=s=>Array.from(s,Number);
const one=(b,s)=>b.sequence(bits(s).map(v=>[v]));
const pairs=(b,s)=>b.sequence(s.split(' ').map(bits));
const out=(b,names,signals)=>names.split(' ').forEach((name,i)=>b.out(name,signals[i]));
function bank(b,names,init=0,type='dff'){
 const clk=b.clock(),labels=names.split(' ');
 return labels.map((tag,k)=>b.part(type,type==='jkff'?[,,clk]:[,clk],
   {tag,init:init>>(labels.length-1-k)&1,edge:'rise'}));
}
const wire=(b,q,...v)=>v.forEach((s,i)=>b.set(q,i,s));
const ds=(b,regs,...v)=>regs.forEach((r,i)=>b.set(r,0,v[i]));
const observe=(b,names,regs)=>out(b,names,regs.map(q=>q[0]));

// 第 5 章
define('e5-5',b=>{
 const t=b.input('T'),[q]=bank(b,'Q');
 wire(b,q,b.xor(t,q[0]));
 b.out('Q',q[0]);one(b,'101101');
 b.note('图 5-17 的两项与或逻辑合并为异或门。初态 Q = 0，按图 5-19 在六个上升沿依次输入 101101。');
});
define('e5-6',b=>{
 const j=b.input('J'),k=b.input('K');
 const q=b.part('jkff',[j,k,b.clock()],{init:0,edge:'rise'});
 b.out('Q',q[0]);pairs(b,'00 10 01 00 11 10');
 b.note('用等效 J-K 触发器复核图 5-22。初态 Q = 0，六个上升沿依次采样 JK = 00、10、01、00、11、10。');
});
define('e5-7',b=>{
 const t=b.input('T');
 const q=b.part('jkff',[t,t,b.clock()],{init:0,edge:'rise'});
 b.out('Q',q[0]);one(b,'001100110101');
 b.note('按图 5-24 接成上升沿触发的 T 触发器，初态 Q = 0。每个上升沿前先设 T，再比较沿前、沿后的 Q。');
});
define('e5-8',b=>{
 const j=b.input('J'),k=b.input('K'),[q]=bank(b,'Q',0,'tff');
 wire(b,q,b.or(b.and(j,q[1]),b.and(k,q[0])));
 b.out('Q',q[0]);pairs(b,'00 01 10 10 00 11 11 01');
 b.note('以 T 触发器实现 J-K 的四种动作。初态 Q = 0，在上升沿更新，判题取同相输出 Q。');
});
define('e5-11',b=>{
 const d=b.input('D'),clk=b.clock();
 const qb=b.part('dff',[d,clk],{tag:'Qb',init:0,edge:'rise'});
 const qc=b.part('dff',[d,clk],{tag:'Qc',init:0,edge:'fall'});
 out(b,'Qb Qc',[qb[0],qc[0]]);one(b,'101100');
 b.note('只检验图 5-31 的 Qb、Qc，初态均为 0。逐沿推进，在 CLK 为高时改变 D，分别观察 Qb 在上升沿、Qc 在下降沿采到的值。电平锁存器 Qa 另按题图分析。');
});
define('e5-14',b=>{
 const p=b.input('P'),g=b.input('G'),[d]=bank(b,'Q_D');
 wire(b,d,b.or(b.and(p,b.not(g)),b.and(p,d[1]),b.and(b.not(p),g,d[0])));
 const jk=b.part('jkff',[p,b.xnor(p,g),b.clock()],{tag:'Q_JK',init:0,edge:'rise'});
 out(b,'Q_D Q_JK',[d[0],jk[0]]);pairs(b,'00 01 10 10 01 00 11 11');
 b.note('同时练习第（2）（3）问。两种实现共用 P、G 和上升沿，初态均为 0。分别观察 D 方案的 Q_D 和 J-K 方案的 Q_JK。');
});
define('e5-16',b=>{
 const ff=(tag,jk,clk)=>b.part('jkff',[jk,jk,clk],{tag,init:0,edge:'fall'});
 const q1=ff('Q1',1,b.clock()),q2=ff('Q2',1,q1[1]),q3=ff('Q3',q2[0],q1[0]);
 observe(b,'Q1 Q2 Q3',[q1,q2,q3]);b.cycles(24);
 b.note('图 5-39 的三级 J-K 均为下降沿触发。由 000 启动，按 Q1、Q2、Q3 读每个外部时钟下降沿后稳定下来的状态。');
});
define('x5-2',b=>{
 const j=b.input('J'),k=b.input('K');
 const q=b.part('jkff',[j,k,b.clock()],{init:0,edge:'rise'});
 b.out('Q',q[0]);pairs(b,'00 10 00 01 11 11');
 b.note('用 J、K 两个开关逐项试验。初态 Q = 0，先用 10 置位或 01 复位，再测试同一组输入能否保持两种现态。判题覆盖四种 JK 组合。');
});
define('x5-3',b=>{
 const t=b.input('T'),[q]=bank(b,'Q');
 wire(b,q,b.xnor(t,q[1]));
 b.out('Q',q[0]);one(b,'00101101');
 b.note('按图题 5-1 从 QN 反馈，SET、CLR 保持无效。初态 Q = 0，观察 T 变化时上升沿前后的 Q。');
});
define('x5-4',b=>{
 const a=b.input('A'),[q]=bank(b,'Q');
 wire(b,q,b.xor(a,q[0]));
 b.out('Z',q[0]);one(b,'100110');
 b.note('按图题 5-2 的 Z 引出点取样。初态 Q = 0。先切换 A，观察 D，再给一个上升沿，比较沿前的 D 与沿后的 Z。');
});
define('x5-9',b=>{
 const d=b.input('D'),[q]=bank(b,'Q',0,'tff');
 wire(b,q,b.xor(d,q[0]));
 b.out('Q',q[0]);one(b,'01100110');
 b.note('按图答 5-4 将使能端固定为有效，用普通 T 触发器等效。初态 Q = 0，在每个上升沿比较 Q 与沿前的 D。');
});
define('x5-10',b=>{
 const x=b.input('X'),y=b.input('Y'),[d]=bank(b,'Q_D');
 const any=b.or(x,y),both=b.and(x,y);
 wire(b,d,b.or(b.and(b.not(both),d[0]),b.and(any,d[1])));
 const jk=b.part('jkff',[any,both,b.clock()],{tag:'Q_JK',init:0,edge:'rise'});
 out(b,'Q_D Q_JK',[d[0],jk[0]]);pairs(b,'00 01 00 10 01 11 11 11 10');
 b.note('同步检查第（2）（3）问。两路初态均为 0，共用 X、Y 和上升沿，按 Q_D、Q_JK 分别观察两种实现。');
});
define('x5-11',b=>{
 const l=b.input('L'),p=b.input('P');
 const q=b.part('jkff',[b.xor(l,p),b.or(l,p),b.clock()],{init:0,edge:'rise'});
 b.out('Q',q[0]);pairs(b,'00 01 00 10 10 11 11 01');
 b.note('图题 5-5 初态取 Q = 0。上升沿前设好 L、P，分别测试保持、翻转和清零。');
});

// 第 6 章习题。只有给定的图题或练习约定要求时才固定某一个起始相位。
for(const [id,twist] of [['x6-1',false],['x6-15',true]])define(id,b=>{
 const names='Q3 Q2 Q1 Q0',q=bank(b,names,twist?0:8);
 ds(b,q,q[3][twist?1:0],q[0][0],q[1][0],q[2][0]);
 observe(b,names,q);b.cycles(32);
 b.note(twist?'取四级扭环，Q3Q2Q1Q0 从 0000 起步。每个上升沿右移一位，对照四位的全部状态统计未用状态。':
  '取四级环形计数器。初态 Q3Q2Q1Q0 = 1000，按这个顺序读数，每个上升沿右移一位。改用其他初态可另行观察非主循环。');
});
define('x6-8',b=>{
 const q=bank(b,'Q4 Q3 Q2 Q1 Q0',16);
 const f=b.nor(q[0][0],q[1][0],q[2][0],q[3][0]);
 ds(b,q,q[1][0],q[2][0],q[3][0],q[4][0],f);
 b.out('Y',q[0][0]);b.cycles(35);
 b.note('由五位窗口构造一种最短实现，Q4 至 Q0 初态为 10000。取 Q4 为 Y，首位在第一次上升沿前读，每个上升沿向 Q4 方向移一位。');
});
define('x6-11',b=>{
 const q=b.part('74X163',[0,0,0,0,1,1,1,1,b.clock()],{init:0});
 out(b,'Q3 Q2 Q1 Q0',[q[3],q[2],q[1],q[0]]);b.cycles(2012);
 b.note('以 74X163 实现模 16 加计数。初态为 0000，Q3 至 Q0 依次取 QD、QC、QB、QA。自动判题会送入 2012 个时钟脉冲。手动推演时可略去完整的计数循环，只送入剩余的脉冲。');
});
define('x6-14',b=>{
 const q=b.part('74X194',[0,0,0,0,0,0,0,1,1,b.clock()],{init:1});
 b.set(q,4,b.xor(q[3],q[2]));
 out(b,'QA QB QC QD',q);b.cycles(45);
 b.note('取四级右移寄存器，选最后两级 QC 和 QD 作抽头。按 QA 至 QD 读数，初态为 1000。其他抽头可能同样达到最大长度，但输出序列未必相同。');
});
define('x6-22',b=>{
 const a=b.input('A'),clk=b.clock();
 const q1=b.part('dff',[a,clk],{tag:'Q1',init:0}),q2=b.part('jkff',[q1[0],,clk],{tag:'Q2',init:0});
 b.set(q2,1,q2[1]);
 b.out('Y',q2[0]);one(b,'01011');
 b.note('图题 6-3 取初态 Q1Q2 = 00。五个上升沿依次采到 A = 01011，观察 Y 第一次置 1 的时刻和后续保持情况。');
});
define('x6-24',b=>{
 const x=b.input('X'),[q1]=bank(b,'Q1');
 const q2=b.part('jkff',[q1[0],1,b.clock()],{tag:'Q2',init:0});
 const d1=b.and(x,q2[1]);wire(b,q1,d1);
 b.out('Z',b.or(b.and(b.not(x),q1[0]),d1));one(b,'110010001');
 b.note('依题解取 K2 = 1，输出的上支路接 X 的反相。初态 Q1Q2 = 00，按 110010001 切换 X，每次在给上升沿前读 Z。');
});
define('x6-25',b=>{
 const [q1,q2,q3]=bank(b,'Q1 Q2 Q3',0,'jkff');
 const k1=b.xor(q2[0],q3[0]);
 wire(b,q1,b.not(k1),k1);
 wire(b,q2,b.and(q1[0],q3[1]),b.and(q1[0],q3[0]));
 wire(b,q3,b.and(q2[0],q1[1]),q2[1]);
 const y=b.part('74X151',[0,q1[0],q2[0],q3[0],1,1,0,1,1,0,0,1]);
 b.out('Z',y[0]);b.cycles(35);
 b.note('初态 Q3Q2Q1 = 000，依图题 6-5 从选择器同相端取 Z，第一位在给脉冲前读。可另选三个 Q 端对照状态图。');
});
define('x6-26',b=>{
 const names='Q2 Q1 Q0',q=bank(b,names),[a,c,d]=q;
 ds(b,q,b.xor(b.xor(c[0],d[0]),b.nor(c[0],a[0])),a[0],c[0]);
 observe(b,names,q);b.cycles(32);
 b.note('按图题 6-6 接两条反馈支路。由 000 出发，以 Q2Q1Q0 记录现态，逐个上升沿对照转移表。');
});
for(const id of [27,28,29])define('x6-'+id,b=>{
 const x=b.input('X'),q=bank(b,id===29?'Q1 P':'Q1 Q2',id===29?1:0);
 const [a,c]=q;
 if(id===29){
  ds(b,q,b.nand(a[0],c[0]),b.nand(x,c[0]));
  b.out('Z',b.nand(a[1],c[1]));
  b.note('按图答 6-4 使用三个与非门。第二级用 P 存原状态位 Q2 的反码，逻辑初态 Q1Q2 = 00 对应物理初态 Q1P = 01。只比较对外输出 Z。');
 }else{
  const combine=id===27?b.or:b.and,other=id===27?b.and:b.or;
  ds(b,q,combine(a[1],c[0]),other(c[1],x));
  b.out('Z',combine(a[0],c[1]));
  b.note((id===27?'按图题 6-7 接线。':'按图题 6-7 只互换与、或门，保留同相和反相支路。')+
   '初态 Q1Q2 = 00，在上升沿前后对照 Z。可另选 Q1、Q2 观察状态转移。');
 }
 one(b,'00100110111010');
});
define('x6-30',b=>{
 const x=b.input('X'),y=b.input('Y'),names='Q1 Q2 Q3',q=bank(b,names),[a,c,d]=q;
 const d2=b.nand(b.nand(a[0],y),d[0]),d3=b.nor(b.nor(c[1],y),a[0]);
 ds(b,q,x,d2,d3);
 observe(b,names,q);pairs(b,'00 01 11 10 01 01 10 10 11 00');
 b.note('按图题 6-8 接两级与非逻辑和两级或非逻辑，初态 Q1Q2Q3 = 000。读数顺序与表答 6-10 一致，先设 XY 再给上升沿。');
});
define('x6-31',b=>{
 const en=b.input('EN',1),[hi,lo]=bank(b,'Q1 Q0',0,'jkff');
 const carry=b.and(en,lo[0]);
 wire(b,lo,en,en);wire(b,hi,carry,carry);
 out(b,'Q1 Q0 MAX',[hi[0],lo[0],b.and(carry,hi[0])]);one(b,'11111111110011');
 b.note('由 Q1Q0 = 00 出发，先令 EN = 1，送入十个时钟脉冲，再把 EN 切到 0。MAX 为组合输出，在切换 EN 后立即取样。');
});
for(const id of [32,33])define('x6-'+id,b=>{
 const x=b.input('X'),nx=b.not(x),q=bank(b,'Q1 Q2'),[a,c]=q;
 if(id===32){
  ds(b,q,c[1],nx);
  b.out('Z',b.or(b.and(a[0],c[1]),b.and(nx,a[1])));
  b.note('表题 6-4 的 A、B、C、D 依次编码为 00、11、10、01。由 A 启动，先设 X 并读取当前 Z，再给上升沿。');
 }else{
  const p=b.and(a[1],c[0]);
  ds(b,q,b.or(b.and(x,c[1]),b.and(nx,p)),b.or(nx,p,b.and(a[0],c[1])));
  b.out('Z',b.and(a[0],c[0]));
  b.note('表题 6-5 的 A、B、C、D 依次编码为 00、01、11、10。由 A 启动，观察 Z 是否只由当前状态决定。');
 }
 one(b,'0010111010011000');
});
define('x6-34',b=>{
 const names='Q2 Q1 Q0',q=bank(b,names),[a,c,d]=q;
 ds(b,q,b.and(c[0],d[1]),b.and(a[1],c[1]),b.or(a[0],b.and(c[1],d[0])));
 observe(b,names,q);b.cycles(25);
 b.note('判题由 Q2Q1Q0 = 000 起步，按 0、2、4、1、3 循环。可另从 5、6、7 起步观察未用状态能否回到主循环。');
});
define('x6-35',b=>{
 const a=b.input('Q0'),c=b.input('Q1',1),d=b.input('Q2');
 const y=b.part('74X151',[0,a,c,d,0,1,1,0,1,0,0,0]);
 b.out('Z',y[0]);
 b.care(v=>!(v[1]&&v[2]));
 b.note('练习图题 6-10（b）的选择器部分。用三个开关按 Q2Q1Q0 手动重放地址 2、0、1、4、3、5，依次读 Z。地址 6、7 不参与判题，无需接时钟。');
});
define('x6-36',b=>{
 const names='Q2 Q1 Q0',q=bank(b,names),[a,c,d]=q;
 ds(b,q,b.xor(a[0],b.and(c[0],d[0])),b.xor(c[0],d[0]),d[1]);
 observe(b,names,q);b.cycles(32);
 b.note('初态 Q2Q1Q0 = 000。三个 D 触发器共用上升沿，观察加一时从低位向高位的进位条件。');
});
define('x6-37',b=>{
 const names='Q2 Q1 Q0',q=bank(b,names,0,'jkff'),[a,c,d]=q;
 const borrow=b.and(c[1],d[1]);
 wire(b,d,1,1);wire(b,c,d[1],d[1]);wire(b,a,borrow,borrow);
 observe(b,names,q);b.cycles(32);
 b.note('三只 J-K 共用上升沿，初态 Q2Q1Q0 = 000。先核对 000 减一，再检查 100 向低位借位的时刻。');
});
define('x6-38',b=>{
 const w=b.input('w'),nw=b.not(w),names='Q2 Q1 Q0',q=bank(b,names),[a,c,d]=q;
 const up=b.and(w,c[0]),down=b.and(nw,c[1],d[1]);
 ds(b,q,b.xor(a[0],b.or(up,down)),b.xor(c[0],b.or(w,d[1])),b.xor(d[0],nw));
 observe(b,names,q);one(b,'000000001111011110');
 b.note('将表答 6-14 实现为三只同步 D 触发器。由 000 启动，w = 1 加二，w = 0 减一，均按模 8 回绕。');
});
define('x6-39',b=>{
 const x=b.input('X'),names='Q2 Q1 Q0',q=bank(b,names);
 const addr=[x,...q.map(r=>r[0])];
 // 表答 6-15。地址 X Q2 Q1 Q0，从 0 到 15 分别存放两种模式的次态码。
 const next=[1,2,3,4,5,0,0,0,6,0,1,2,3,4,5,0];
 const bit=k=>b.lut(addr,next.reduce((mask,v,i)=>mask|((v>>k&1)<<i),0));
 ds(b,q,bit(2),bit(1),bit(0));
 observe(b,names,q);b.out('Z',b.lut(addr,(1<<5)|(1<<8)));
 one(b,'0000001111111100000010');
 b.note('按表答 6-15 用四输入反馈函数实现各最小项之和，地址顺序为 X、Q2、Q1、Q0。初态 000，越过计数端点前 Z 为 1。无效态在下一上升沿回到 000，Z 为 0。');
});
define('x6-40',b=>{
 const x2=b.input('X2'),x1=b.input('X1'),[q2,q1]=bank(b,'Q2 Q1',0,'tff');
 const a=b.not(x2),c=b.not(x1),p=b.xor(q2[0],q1[0]);
 const clear=b.and(a,c),up=b.and(a,x1),down=b.and(x2,c),gray=b.and(x2,x1);
 wire(b,q2,b.or(b.and(clear,q2[0]),b.and(up,q1[0]),b.and(down,q1[1]),b.and(gray,p)));
 wire(b,q1,b.or(b.and(clear,q1[0]),up,down,b.and(gray,b.not(p))));
 observe(b,'Q2 Q1',[q2,q1]);pairs(b,'00 01 01 01 01 10 10 10 10 11 11 11 11 01 00');
 b.note('初态 Q2Q1 = 00。X2X1 为 00 时同步回零，01、10 分别为二进制加、减，11 为格雷码加计数。按上升沿比较两位。');
});
define('x6-41',b=>{
 const names='Q3 Q2 Q1 Q0',q=bank(b,names,10,'jkff'),[q3,q2,q1,q0]=q;
 const borrow=b.and(q1[1],q0[1]);
 wire(b,q3,b.and(q2[1],borrow),borrow);
 wire(b,q2,b.and(q3[0],borrow),borrow);
 wire(b,q1,q0[1],q0[1]);wire(b,q0,b.or(q1[0],q2[0],q3[0]),1);
 observe(b,names,q);b.cycles(44);
 b.note('按题解从 Q3Q2Q1Q0 = 1010 开始，四只 J-K 共用上升沿。观察倒数至 0000 后，下一上升沿如何返回 1010。');
});
define('x6-42',b=>{
 const q=bank(b,'Q2 Q1 Q0',4),[a,c,d]=q;
 ds(b,q,c[0],d[0],b.or(b.and(a[1],c[1]),b.and(a[0],d[1])));
 b.out('Y',a[0]);b.cycles(36);
 b.note('按题解取初态 Q2Q1Q0 = 100。首位 Y 在第一次上升沿前读取，以后每个上升沿后取一位，核对周期序列 100110。');
});
define('x6-46',b=>{
 const q=bank(b,'Q2 Q1 Q0',1),[a,c,d]=q;
 ds(b,q,c[0],d[0],b.or(b.and(a[1],c[1]),b.and(c[1],d[0])));
 b.out('Z',b.and(a[0],b.clock()));b.cycles(30);
 b.note('用题解的理想上升沿方案，初态 Q2Q1Q0 = 001。每五个时钟周期中只让第 2、第 3 个脉冲的高电平通过。逐沿观察 Z。忽略门延迟引起的窄脉冲。');
});
define('x6-47',b=>{
 const x=b.input('X'),nx=b.not(x),q=bank(b,'Y1 Y2'),[a,c]=q;
 ds(b,q,a[1],b.xor(nx,a[0],c[0]));
 const z=b.or(b.and(nx,a[0],c[1]),b.and(x,a[1],c[0]));
 out(b,'Y1 Y2 Z',[a[0],c[0],z]);one(b,'000011110');
 b.note('图题 6-12 的 Y1Y2 初态为 00，九个上升沿依次采到 X = 000011110。按图同时比较两路状态波形和组合输出 Z。');
});
define('x6-48',b=>{
 const f=b.part('dff',[0,b.clock()],{tag:'二分频',init:0,edge:'rise'});
 wire(b,f,f[1]);
 const q=b.part('74X194',[0,0,0,0,0,0,1,0,1,f[0]],{init:0});
 b.set(q,5,b.nor(q[3],q[2],q[1]));
 out(b,'Z1 Z2 Z3 Z4',[q[3],q[2],q[1],q[0]]);b.cycles(40);
 b.note('按图答 6-9 从全零起步。二分频级的首次上升沿使移位级移入第一位。Z1 至 Z4 分别取 QD、QC、QB、QA，各路高电平宽两个输入周期。');
});
define('x6-49',b=>{
 const names='Q1 Q2 Q3',q=bank(b,names),[a,c,d]=q;
 ds(b,q,b.or(d[1],b.and(a[0],c[1])),a[0],c[0]);
 observe(b,names,q);b.cycles(36);
 b.note('按图题 6-14 的相位从 Q1Q2Q3 = 000 起步，依次观察三路等频输出。参考反馈另含自启动项，可改用 010 或 101 验证。');
});
})();

;
/* 第 6 章。器件的 Q 和并行输入数组均以 QA、A 开头，观察端按高位在前排列。 */
(()=>{
'use strict';
const C='74X163',A='74X161',R='74X194';
const bits=(v,w=4)=>Array.from({length:w},(_,i)=>v>>i&1);
const low4=q=>q.slice(0,4);
const byte=(lo,hi)=>[...low4(lo),...low4(hi)];
const single=pattern=>Array.from(pattern,ch=>[Number(ch)]);
const repeat=(n,...row)=>Array.from({length:n},()=>row.slice());
function show(b,signals,start=0){
 for(let k=signals.length-1;k>=0;k--)b.out('Q'+(k+start),signals[k]);
}
function count(b,clk,{type=C,init=0,data=bits(init),en=1,ent=en,load=1,clear=1,tag}={}){
 return b.part(type,[...data,en,ent,load,clear,clk],tag?{init,tag}:{init});
}
function shift(b,clk,{data=[0,0,0,0],rin=0,lin=0,s1=0,s0=1,clear=1,init=0,tag}={}){
 return b.part(R,[...data,rin,lin,s1,s0,clear,clk],tag?{init,tag}:{init});
}
const select=(b,q,table)=>b.part('74X151',[0,q[0],q[1],q[2],...table])[0];
const jk=(b,clk,n,edge='rise')=>b.part('jkff',[1,1,clk],{edge,init:0,tag:'FF'+n});
const dff=(b,clk,n)=>b.part('dff',[0,clk],{edge:'rise',init:0,tag:'FF'+n});
function parallel(b,value){
 return bits(value,8).map((v,k)=>b.input('D'+k,v));
}
function cascade(b,clk,loData,hiData,init,load=1,clear=1,en=1){
 const lo=count(b,clk,{tag:'低位',init:init&15,data:loData,en,load,clear});
 const hi=count(b,clk,{tag:'高位',init:init>>4,data:hiData,en:lo[4],load,clear});
 return [lo,hi];
}

define('e6-1',b=>{
 const clk=b.clock(),f0=jk(b,clk,0,'fall'),f1=jk(b,clk,1,'fall'),f2=jk(b,clk,2,'fall');
 b.set(f0,1,f1[1]);b.set(f1,1,f2[1]);b.set(f2,0,f0[1]);b.set(f2,1,f1[0]);
 show(b,[f0[0],f1[0],f2[0]]);
 b.note('按图 6-5 从 000 启动。三个 JK 在同一下降沿采样，按 Q2、Q1、Q0 读数，起始的过渡状态也参与核对。');
 b.cycles(24);
});
define('e6-2',b=>{
 const clk=b.clock(),x=b.input('X'),d=dff(b,clk,0),t=b.part('tff',[0,clk],{tag:'FF1',init:0});
 b.set(d,0,b.and(x,b.or(d[1],t[0])));
 b.set(t,0,b.or(b.and(b.not(x),t[0]),b.and(x,d[0],t[1])));
 b.out('Q0',d[0]);b.out('Q1',t[0]);b.out('Z',b.and(d[0],t[0]));
 b.note('按图 6-7 取 Q0 为 D 触发器输出，Q1 为 T 触发器输出。从 00 开始，在每个上升沿后按 Q0、Q1、Z 的顺序读数。');
 b.sequence(single('01011011101111000111'));b.cycles(36);
});
define('e6-3',b=>{
 const clk=b.clock(),q0=dff(b,clk,0),q1=dff(b,clk,1),q2=dff(b,clk,2);
 b.set(q2,0,q1[0]);b.set(q1,0,b.or(q0[0],b.and(q2[1],q1[0])));b.set(q0,0,q2[1]);
 show(b,[q0[0],q1[0],q2[0]]);b.out('CO',b.and(q2[0],q1[1],q0[1]));
 b.note('采用题定编码，从 000 开始。每个上升沿后核对三位状态和进位 CO。仅在末态时 CO 为 1。');
 b.cycles(24);
});
for(const [id,type] of [['e6-4',C],['e6-5',A]])define(id,b=>{
 const q=count(b,b.clock(),{type});b.set(q,7,b.nand(q[3],q[1]));show(b,low4(q));
 b.note(type===C?'用 74X163 的同步清零端，从 0000 开始。每个上升沿后读 QD 至 QA，注意清零请求和实际清零相隔的时间。':'按图 6-11 从 0000 开始。74X161 异步清零，判题只核对每次传播结束后的稳定值。');
 b.cycles(34);
});
define('e6-6',b=>{
 const q=count(b,b.clock(),{init:3});b.set(q,6,b.nand(q[3],q[2]));show(b,low4(q));
 b.note('初态和并行装入值都取 0011。按 QD 至 QA 读数，包含 3 和 12 这两个端点。');
 b.cycles(31);
});
function reloadOnCarry(b,type,init){
 const q=count(b,b.clock(),{type,init});b.set(q,6,b.not(q[4]));return q;
}
define('e6-7',b=>{
 const q=reloadOnCarry(b,C,5);show(b,low4(q));
 b.note('核对图 6-13 的同步置数方案，初态为 0101，按 5 至 15 的相位计数。其他起点的模 11 方案可在自由画布另行试验。');
 b.cycles(34);
});
define('e6-8',b=>{
 const lo=count(b,b.clock(),{tag:'低位'}),hi=count(b,b.not(lo[4]),{tag:'高位'});
 show(b,byte(lo,hi));
 b.note('按图 6-14 保留反相器，初态全零。高位片使用派生时钟。做完后可将 RCO 直接接至高位 CLK，比较外部时钟第 15、16 个上升沿后的状态。');
 b.cycles(260);
});
define('e6-9',b=>{
 const clk=b.clock(),load=b.input('LOAD_L',1),reset=b.input('RESET_L',1),en=b.input('CNTEN',1);
 const data=parallel(b,0),[lo,hi]=cascade(b,clk,low4(data),data.slice(4),0,load,reset,en);
 show(b,byte(lo,hi));b.out('RCO4',lo[4]);b.out('RCO8',hi[4]);
 b.note('按图 6-15 同步级联。初态全零，LOAD_L 和 RESET_L 低有效。D0 是最低位。核对八位计数值及两片进位，试验保持、置数和清零。');
 const v=(ld,clr,go,n=0)=>[ld,clr,go,...bits(n,8)];
 b.sequence([...repeat(257,...v(1,1,1)),v(0,1,0,254),v(1,1,1),v(1,1,0),v(1,1,1),v(0,0,1,35),v(0,1,1,165),v(1,0,1)]);
 b.cycles(280);
});
define('e6-10',b=>{
 const q=reloadOnCarry(b,C,6);b.out('OUT',q[3]);
 b.note('按图 6-16 取初态 0110，输出接 QD。每十个输入时钟周期为一组，数清 QD 高、低电平各占几个周期。仿真按比例慢放。');
 b.cycles(32);
});
define('e6-11',b=>{
 const q=count(b,b.clock());b.out('Z',select(b,q,[1,0,1,0,1,0,1,1]));
 b.note('计数器从 0000 开始。复位后先读第一位，随后在每个上升沿后按低三位地址核对 Z。');
 b.cycles(32);
});
define('e6-12',b=>{
 const clk=b.clock(),s1=b.input('S1'),s0=b.input('S0',1),rin=b.input('RIN'),lin=b.input('LIN'),clear=b.input('CLR',1);
 const data=parallel(b,0),common={s1,s0,clear};
 const lo=shift(b,clk,{...common,rin,data:low4(data),tag:'低位'});
 const hi=shift(b,clk,{...common,lin,rin:lo[3],data:data.slice(4),tag:'高位'});
 b.set(lo,5,hi[0]);show(b,byte(lo,hi));
 b.note('两片均从零开始，第一片的 QA 为 Q0。S1S0 取 01 时由 Q0 向 Q7 移动，10 时反向。核对串行输入、保持、八位并行装入及低有效异步清零。');
 const v=(mode,r=0,l=0,cl=1,n=0)=>[mode>>1,mode&1,r,l,cl,...bits(n,8)];
 b.sequence([v(1,1),...repeat(7,...v(1)),v(0,1,1),...repeat(7,...v(2)),v(2,0,1),v(3,0,0,1,165),v(1),v(2),v(0,0,0,0),v(3,0,0,1,90),v(3,0,0,0,255)]);
 b.cycles(48);
});
function feedbackSequence(b,table){
 const q=shift(b,b.clock(),{init:7});b.set(q,4,select(b,q,table));b.out('Z',q[2]);b.cycles(32);
}
define('e6-15',b=>{
 feedbackSequence(b,[1,0,1,1,1,1,0,0]);
 b.note('初态按 QA 至 QD 设为 1110。只用前三位参与反馈，先读 QC 的初值，再记录上升沿后的各位。');
});
define('e6-16',b=>{
 const clk=b.clock(),x=b.input('X'),q0=jk(b,clk,0),q1=jk(b,clk,1),toggle=b.xor(x,q0[0]);
 b.set(q1,0,toggle);b.set(q1,1,toggle);
 show(b,[q0[0],q1[0]]);b.out('Z',b.and(q0[0],q1[0]));
 b.note('由 00 启动。按图 6-31，前七个上升沿 X 为 0，随后六个上升沿为 1。核对 Q1、Q0 和 Z。');
 b.sequence(single('0000000111111'));b.cycles(32);
});
define('e6-18',b=>{
 const x=b.clock(),q1=jk(b,x,1,'fall'),q2=jk(b,q1[0],2,'fall'),q3=jk(b,x,3,'fall');
 b.set(q1,0,q3[1]);b.set(q3,0,b.and(q1[0],q2[0]));
 show(b,[q1[0],q2[0],q3[0]],1);b.out('Z',b.and(q1[1],q2[1],q3[0]));
 b.note('图 6-35 的 X 对应外部时钟。三级均为下降沿触发，第二级的时钟取 Q1。从 000 开始，在外部时钟每个下降沿后查看稳定的 Q3、Q2、Q1 与 Z。');
 b.cycles(24);
});
define('e6-19',b=>{
 const clk=b.clock(),d=b.input('D'),q=b.part('tff',[0,clk],{init:0});
 b.set(q,0,b.xor(d,q[0]));b.out('Q',q[0]);
 b.note('用 T 触发器模拟上升沿采样的 D 触发器，初态为零。先设置 D，再给一个上升沿。也可连续两次输入相同的 D。');
 b.sequence(single('01001110001011'));b.cycles(24);
});
define('e6-27',b=>{
 const clk=b.clock(),go=b.input('GO'),q=count(b,clk);
 b.set(q,4,b.or(b.not(q[4]),go));show(b,low4(q));
 b.note('从零开始，GO 默认关闭。到达末态后再送入几个时钟脉冲，确认保持末态后打开 GO。也要验证在中途切换 GO 不会改变计数。');
 b.sequence(single('0'.repeat(19)+'1'.repeat(17)+'0'.repeat(16)+'1'));b.cycles(64);
});
define('e6-28',b=>{
 const [lo,hi]=cascade(b,b.clock(),bits(0),bits(0),0);
 const clear=b.nand(hi[2],hi[1],lo[3],lo[2],lo[0]);
 b.set(lo,7,clear);b.set(hi,7,clear);show(b,byte(lo,hi));
 b.note('采用图 6-42 的同步清零方案。两片 74X163 共用时钟，按八位自然二进制从 0 数至 109。其他编码及换用 74X161 的讨论不在本次判题内。');
 b.cycles(224);
});
define('e6-29',b=>{
 const clk=b.clock(),load=b.input('load',1),q=shift(b,clk,{data:bits(10),s1:load});
 b.set(q,4,b.xor(q[2],q[3]));show(b,q.slice(1),1);b.out('Q0/Z',q[0]);
 b.note('初态为全零。第一个上升沿令 load = 1，装入后置 0。从装入的 1010 起按 QD、QC、QB、QA 记录 Q3Q2Q1Q0。QA 同时是最低位 Q0 和输出 Z，判题共用 Q0/Z 这一个端口。');
 b.sequence(single('1'+'0'.repeat(31)+'1'+'0'.repeat(7)));b.cycles(48);
});
define('e6-30',b=>{
 const q=count(b,b.clock(),{data:bits(11)});b.set(q,6,q[3]);
 b.out('Z',select(b,q,[1,0,0,1,0,0,1,0]));
 b.note('练习第（1）问的计数器与选择器方案。初态 0000 对应首位。每六个时钟周期核对一轮 Z，未访问的数据端可自行设定。');
 b.cycles(30);
});
define('e6-33',b=>{
 const clk=b.clock(),q0=jk(b,clk,0),q1=jk(b,clk,1),q2=jk(b,q1[1],2);
 b.set(q0,0,b.nand(q2[0],q1[0]));b.set(q1,0,q0[0]);b.set(q1,1,b.nand(q0[1],q2[1]));
 show(b,[q0[0],q1[0],q2[0]]);
 b.note('三只 JK 用上升沿触发。从 000 起，前两级共用外部时钟，最高位取派生时钟。每次在外部时钟上升沿后，等 Q2、Q1、Q0 稳定再读数。');
 b.cycles(29);
});

define('x6-50',b=>{
 const q=count(b,b.clock(),{data:bits(9)});
 b.set(q,6,b.nand(q[1],q[2]));b.set(q,7,b.nand(q[2],q[3]));
 show(b,low4(q));
 b.note('按题设从 0000 开始。记录前 15 个上升沿后的状态，依次读 QD、QC、QB、QA，不计初态。');
 b.cycles(24);
});
define('x6-52',b=>{
 const clk=b.clock(),a=b.input('A'),q=count(b,clk,{type:A});
 const p=b.or(b.and(q[0],b.not(a)),b.and(q[1],a));
 b.set(q,7,b.nand(q[3],p));show(b,low4(q));
 b.note('开关 A 是图题 6-16 的外部控制。两种模式都可从零试起，每个上升沿后核对稳定的计数值。异步清零的瞬态不算作独立状态。');
 b.sequence(single('0'.repeat(18)+'1'.repeat(19)+'0'.repeat(10)));b.cycles(56);
});
define('x6-53',b=>{
 const clk=b.clock(),m=b.input('M'),q=count(b,clk,{data:[0,b.not(m),m,0],init:9});
 b.set(q,6,b.nand(q[3],q[0]));show(b,low4(q));
 b.note('两种模式都从共同末态 1001 开始。先设置 M，第一个上升沿装入相应起点。中途切换 M 时，观察下一次置数。');
 b.sequence(single('0'.repeat(16)+'1'.repeat(12)+'000011110000'));b.cycles(48);
});
define('x6-54',b=>{
 const q=count(b,b.clock(),{init:3});b.set(q,6,b.nand(q[3],q[2],q[0]));
 show(b,low4(q));
 b.note('初态为 0011，按 QD 至 QA 核对从 3 至 13 的完整循环。比较计数值为 12 和 13 时的低有效置数信号。');
 b.cycles(36);
});
define('x6-55',b=>{
 const [lo,hi]=cascade(b,b.clock(),bits(15),bits(7),127),load=b.not(hi[4]);
 b.set(lo,6,load);b.set(hi,6,load);show(b,byte(lo,hi));
 b.note('按题解选用 127 至 255 的计数区间，复位初态为 01111111。八个输出按高位片在前排列，检查跨片进位和两片同时置数。');
 b.cycles(260);
});
define('x6-56',b=>{
 const lo=count(b,b.clock(),{type:A,tag:'个位'}),reset=b.nand(lo[3],lo[1]);
 b.set(lo,7,reset);
 const hi=count(b,reset,{type:A,tag:'十位'});b.set(hi,7,b.nand(hi[2],hi[1]));
 show(b,byte(lo,hi));
 b.note('从 00 开始。Q7 至 Q4 表示十位，Q3 至 Q0 表示个位，按两组 8421 BCD 码读数。个位清零脉冲结束时十位加一，判题只读稳定状态。');
 b.cycles(124);
});
function ripple(b,n){
 let clk=b.clock();
 const out=[];
 for(let k=0;k<n;k++){
  const q=dff(b,clk,k);b.set(q,0,q[1]);out.push(q[0]);clk=q[1];
 }
 show(b,out);
}
define('x6-57',b=>{
 ripple(b,2);
 b.note('判题取第一种方案。用两只上升沿 D 触发器代表一片 74X74 的两个单元，从 00 起做异步二进制加计数。第二种同步扭环方案的状态顺序不同。');
 b.cycles(18);
});
define('x6-58',b=>{
 const clk=b.clock(),sel=b.input('SEL'),q=count(b,clk,{data:[1,sel,1,1]});
 b.set(q,6,q[3]);b.out('UCLK',q[1]);
 b.note('MCLK 对应画布时钟，初态为 0000。先设置 SEL，再按 MCLK 周期测量 UCLK 的分频比和占空比。切换选择后观察下一次置数。');
 b.sequence(single('0'.repeat(12)+'1'.repeat(10)+'0'.repeat(12)));b.cycles(40);
});
define('x6-59',b=>{
 const clk=b.clock(),m=b.input('M'),q=count(b,clk,{type:A,init:15,data:[0,0,m,b.not(m)]});
 b.set(q,6,b.not(q[4]));show(b,low4(q));
 b.note('用预置法，从共同末态 1111 开始。第一个上升沿按 M 装入起点。读完整的四位计数码，比较两次装入之间的间隔。');
 b.sequence(single('0'.repeat(16)+'1'.repeat(24)+'0'.repeat(8)));b.cycles(56);
});
define('x6-60',b=>{
 ripple(b,4);
 b.note('判题取第（1）问。四只上升沿 D 触发器从 0000 开始异步加计数。将派生时钟改接同相输出可另练第（3）问。');
 b.cycles(34);
});
define('x6-61',b=>{
 const q=count(b,b.clock(),{data:[0,1,0,0]});
 b.set(q,0,q[1]);b.set(q,2,q[1]);b.set(q,3,q[3]);b.set(q,6,q[0]);b.out('OUT',q[3]);
 b.note('采用校正后的等宽方波方案。初态为 0000，以复位时的低电平作为第一位，核对六个时钟周期中高、低电平各占几个周期。');
 b.cycles(32);
});
define('x6-62',b=>{
 const q=count(b,b.clock(),{type:A}),y=b.part('74X138',[1,0,0,q[0],q[1],q[2]]);
 y.forEach((v,k)=>b.out('Y'+k,v));
 b.note('从计数值 0 开始，复位时 Y0 为低。沿 Y0 至 Y7 依次查看各路的低电平宽度与重复周期。');
 b.cycles(34);
});
define('x6-63',b=>{
 const q=reloadOnCarry(b,C,11),y=b.part('74X153',[0,1,q[0],0,0,1,b.not(q[0]),1,q[1],q[2],0,0]);
 b.out('Y1',y[0]);b.out('Y2',y[1]);
 b.note('按题干使用 74X163。初态为 1011，两路序列均从复位时开始读首位，每五个时钟周期为一轮。');
 b.cycles(26);
});
define('x6-64',b=>{
 const clk=b.clock(),s=b.input('S'),sn=b.nand(s,s),q=count(b,clk,{type:A,data:[s,sn,0,1]});
 b.set(q,6,q[3]);b.out('Z',select(b,q,[0,1,1,s,sn,1,0,1]));
 b.note('复位至两种序列共同的末态 0000。先设置 S，第一上升沿装入起点，沿后读取序列首位。改变选择时可先复位以对齐相位。');
 b.sequence(single('0'.repeat(14)+'1'.repeat(16)+'0'.repeat(7)));b.cycles(48);
});
define('x6-65',b=>{
 const clk=b.clock(),m=b.input('M'),q=shift(b,clk,{init:1});
 b.set(q,4,b.xor(q[3],m));show(b,q);
 b.note('按 QA 至 QD 设置初态。手动测周期时，M = 0 选 1000，M = 1 选 0000。M 只改变反馈，切换后需手动复位。自动判题共用 1000，即 Q3Q2Q1Q0 = 0001，恰好是扭环从全零出发经第一个上升沿到达的状态。');
 b.sequence(single('0'.repeat(8)+'1'.repeat(16)+'0'.repeat(8)));b.cycles(48);
});
define('x6-67',b=>{
 const clk=b.clock(),q=Array.from({length:4},(_,k)=>dff(b,clk,k));
 b.set(q[0],0,q[3][1]);
 for(let k=1;k<4;k++)b.set(q[k],0,q[k-1][0]);
 show(b,q.map(f=>f[0]));
 b.out('Y0',b.and(q[3][1],q[0][1]));
 for(let k=1;k<4;k++)b.out('Y'+k,b.and(q[k][1],q[k-1][0]));
 b.out('Y4',b.and(q[3][0],q[0][0]));
 for(let k=1;k<4;k++)b.out('Y'+(k+4),b.and(q[k][0],q[k-1][1]));
 b.note('初态 0000 对应 Y0 有效，沿主循环顺序将八路译码输出编号为 Y0 至 Y7，高电平有效。核对四位状态和八路译码，不要求自校正。');
 b.cycles(34);
});
define('x6-68',b=>{
 feedbackSequence(b,[1,0,1,1,0,1,0,0]);
 b.note('练习第（2）问。使用 74X194 和 74X151，初态按 QA 至 QD 为 1110。取 QC 为 Z，复位时读首位。');
});
define('x6-69',b=>{
 const q=reloadOnCarry(b,A,5);
 b.out('Z',select(b,[q[1],q[2],q[3]],[0,0,1,1,b.not(q[0]),0,q[0],0]));
 b.note('练习第（1）问的计数器方案。初态按 QD 至 QA 为 0101，复位时读首位。每十一个时钟周期核对一轮选择器同相输出。');
 b.cycles(36);
});
define('x6-70',b=>{
 const q=shift(b,b.clock(),{init:5});
 const z1=b.or(b.and(b.not(q[2]),b.not(q[0])),b.and(b.not(q[1]),q[2]));
 b.set(q,4,z1);b.out('Z1',z1);b.out('Z2',select(b,q,[0,0,1,0,0,1,0,0]));
 b.note('初态按 QA 至 QD 设为 1010，前三位参与反馈。复位时同时读出两路首位，按题给顺序对应 Z1、Z2。');
 b.cycles(32);
});
})();

;
/* 自动排布参考接线。分开走线通道和器件列，时钟在图下侧，反馈和跨列线在上侧。 */
(()=>{
 'use strict';
 const fixed=new Set(['clk','high','low','in','out']);
 const block=t=>t.endsWith('ff')||t.startsWith('74')||t==='lut4';
 const width=t=>block(t)?t.endsWith('ff')?158:226:fixed.has(t)?108:120;
 function height(t){
   const s=Sim.spec(t);
   return block(t)?Math.max(s.inputs.length,s.outputs.length)*30+44:fixed.has(t)?66:78
 }
 const key=p=>p.id+':'+p.o;
 const bind=r=>({inputs:r.inputs.map(key),outputs:r.outputs.map(key)});
 function layout(g,r){
  const clock=g.nodes.find(n=>n.t==='clk'),a=g.nodes.filter(n=>n!==clock);
  const idx=Object.fromEntries(g.nodes.map(n=>[n.id,n]));
  const deps=new Map(a.map(n=>[n.id,[]])),depth=new Map(),path=new Set();
  for(const l of g.links)if(l.a!==clock?.id)deps.get(l.b).push(l.a);
  function rank(id){
   if(depth.has(id))return depth.get(id);
   if(path.has(id))return -1;
   path.add(id);
   const d=Math.max(fixed.has(idx[id].t)?0:1,...deps.get(id).map(k=>1+rank(k)));
   path.delete(id);depth.set(id,d);return d
  }
  for(const n of a)if(Sim.spec(n.t).initial)rank(n.id);
  for(const n of a)rank(n.id);
  const max=Math.max(1,...depth.values());
  for(const n of a)if(n.t==='out')depth.set(n.id,max+1);
  function pack(limit,levels){
    const layers=[];
    for(const n of a){
      const k=depth.get(n.id),j=k?1+Math.floor((k-1)*Math.min(1,levels/max)):0;
      (layers[j]??=[]).push(n)
    }
    const cols=[];
    for(const group of layers){
      if(!group)continue;
      const target=Math.max(limit,Math.min(1890,group.reduce((h,n)=>h+height(n.t)+33,0)));
      let col;
      for(const n of group){
        const h=height(n.t)+33;
        if(!col||col.h+h>target){col={ns:[],w:0,h:0};cols.push(col)}
        col.h+=h;col.w=Math.max(col.w,width(n.t));col.ns.push(n)
      }
    }
    return cols
  }
  let cols;
  for(let k=max;k>=1;k--){
   cols=pack(456,k);
   if(cols.reduce((w,col)=>w+col.w+78,0)<3120)break
  }
  const which=new Map(),ports=cols.map(()=>new Set()),targets=cols.map(()=>new Set()),cross=new Map();
  for(const [i,col] of cols.entries())for(const n of col.ns)which.set(n.id,i);
  for(const l of g.links){
    const i=which.get(l.a),j=which.get(l.b),k=key({id:l.a,o:l.o});
    if(l.a===clock?.id){targets[j].add(k);continue}
    ports[i].add(k);
    if(i+1!==j){
     targets[j].add(k);
     if(!cross.has(k))cross.set(k,cross.size)
    }
  }
  const top=30+Math.min(365,cross.size*10),span=Math.max(396-(top-30)-(clock?74:0),...cols.map(c=>c.h));
  const base=cols.reduce((n,c)=>n+c.w,0);
  const gaps=cols.map((_,i)=>Math.max(86,32+9*(ports[i].size+(targets[i+1]?.size||0))));
  const factor=Math.min(1,(3030-base)/Math.max(1,gaps.reduce((a,b)=>a+b,0)));
  const gap=i=>Math.max(52,Math.round(gaps[i]*factor));
  const origin=clock&&g.links.some(l=>l.a===clock.id&&which.get(l.b)===0)?196:48;
  const extra=Math.max(0,(958-origin-base-cols.slice(0,-1).reduce((x,_,i)=>x+gap(i),0))/(cols.length+1));
  let left=origin+extra;
  for(const [i,col] of cols.entries()){
   col.x=Math.round(left);
   const space=Math.min(36,Math.floor((span-col.h)/Math.max(1,col.ns.length-1)));
   let y=top+Math.floor((span-col.h-(col.ns.length-1)*space)/2);
   for(const n of col.ns){
    n.x=col.x+col.w/2;n.y=Math.round(y+(height(n.t)+33)/2);
    y+=height(n.t)+33+space
   }
   left+=col.w+gap(i)+extra
  }
  if(clock){clock.x=84;clock.y=top+span+51}
  for(const l of g.links){
    const i=which.get(l.a),j=which.get(l.b),k=key({id:l.a,o:l.o});
    const p=cols[i],q=cols[j],room=col=>col<0?33:Math.max(32,gap(col)-29);
    const to=Math.round(q.x-14-room(j-1)*[...targets[j]].indexOf(k)/(targets[j].size+(ports[j-1]?.size||0)||1));
    if(l.a===clock?.id){l.bus=clock.y;l.bend=to;continue}
    const start=p.x+p.w+14;
    const from=Math.round(start+room(i)*[...ports[i]].indexOf(k)/(ports[i].size+(targets[i+1]?.size||0)||1));
    if(i+1===j)l.bend=from;
    else{
     l.track=Math.round(13+cross.get(k)*Math.min(10,365/cross.size));l.branch=from;l.bend=to
    }
  }
  g.binding=bind(r);
 }
 function terminals(r){
  const g={goal:'blank',nodes:[],links:[],probes:[]};
  const result={inputs:[],outputs:[]};
  function add(t,p,v=0){
   const id=g.nodes.length+1;
   g.nodes.push({id,t,v,x:0,y:0,...(p?{tag:p.name.replace(/[<>]/g,m=>m==='<'?'＜':'＞').slice(0,16)}:{})});
   return {id,o:0}
  }
  for(const p of r.inputs)result.inputs.push(add('in',p,r.graph.nodes.find(n=>n.id===p.id).v));
  if(r.clk)g.probes.push(key(add('clk')));
  for(const p of r.outputs){
    const q=add('out',p);result.outputs.push(q);if(g.probes.length<20)g.probes.push(key(q))
  }
  layout(g,result);
  const shift=Math.max(0,850-Math.max(...result.outputs.map(p=>g.nodes[p.id-1].x)));
  for(const n of g.nodes)if(n.t==='out')n.x+=shift;
  return g
 }
 Object.assign(Reference,{bind,layout,terminals});
})();
