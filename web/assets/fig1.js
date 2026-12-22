(()=>{
'use strict';
const {add,table,svg}=window.StudyVisuals;
const ink='#394969',blue='#6251d6',green='#078777',orange='#b96115';
const paleBlue='#f2f0ff',paleGreen='#e6f7f3';
const txt=(x,y,s,c=ink,bold=false)=>'<text x="'+x+'" y="'+y+'" style="fill:'+c+';font-weight:'+(bold?700:400)+'">'+s+'</text>';
const rect=(x,y,w,h,fill,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';

// 由二进制小数点向左右两侧定位。
{
 const data=[[2,1,4,4],[1,0,2,0],[0,1,1,1],['−1',0,'1/2',0],['−2',1,'1/4','1/4']];
 let body=rect(54,6,144,155,paleBlue)+rect(212,6,96,155,paleGreen);
 body+='<path d="M205 10V39 M205 72V157" fill="none" stroke="'+orange+'" stroke-width="2" stroke-dasharray="3 4"/>';
 body+='<circle cx="205" cy="65" r="3.5" fill="'+orange+'"/>';
 body+=['位号 i','数码','位权','乘积'].map((label,i)=>txt(25,[25,57,94,140][i],label)).join('');
 data.forEach(([i,bit,weight,term],idx)=>{
  const x=[78,126,174,236,284][idx],color=idx<3?blue:green;
  body+=txt(x,25,i)+rect(x-19,42,38,30,'#fff')+txt(x,57,bit,color,true)+txt(x,94,weight);
  body+='<path d="M'+(x-19)+' 115h38" fill="none" stroke="'+color+'" stroke-width="2" opacity=".48"/>';
  body+=txt(x,140,term,bit?color:ink,true);
 });
 add('1.1','按位展开二进制数 101.01',
  svg(314,167,'小数点左边的三个位权分别是 4、2、1，右边是二分之一、四分之一。数码为 1 的三列对总值有贡献。',body,250),
  '把各位数码和相应位权的乘积相加，得到 $(101.01)_2=4+1+\\tfrac14=(5.25)_{10}$。');
}

add('1.2','从低位到高位计算 1000 − 0011',
 table(['位号','$X-Y-BIN$','差 $D$','$BOUT$'],[
  ['0','$0-1-0=-1$','1','1'],
  ['1','$0-1-1=-2$','0','1'],
  ['2','$0-0-1=-1$','1','1'],
  ['3','$1-0-1=0$','0','0']
 ]),
 '本位差为负时加 2，把借位传给高一位，从表底向上读 $D$ 列得到 $(0101)_2$，即 $8-3=5$。');

add('1.3','五位二进制能表示哪些数',
 table(['真值','原码','反码','补码'],[
  ['$+5$','00101','00101','00101'],
  ['$-5$','10101','11010','11011'],
  ['$+0$','00000','00000','00000'],
  ['$-0$','10000','11111','00000'],
  ['$-16$','不能表示','不能表示','10000']
 ]),
 '补码只有一种零，故 $10000_{\\text{补}}$ 可表示 $-2^4=-16$，而 $11011_{\\text{补}}=-16+8+2+1=-5$。');

// 进位沿水平方向从右到左，各位和沿竖直方向读出。
{
 let body=rect(46,6,56,175,paleBlue);
 const xs=[74,138,202,266],operands=['0+0','1+0','0+1','1+1'];
 xs.forEach((x,i)=>{
  const c=i===0?blue:ink;
  body+=txt(x,23,i===0?'符号位':'第 '+(3-i)+' 位',c,true);
  body+=rect(x-21,64,42,40,'#fff',c)+txt(x,84,operands[i],c,true);
  body+='<path d="M'+x+' 105v22 m-5 -5 5 5 5 -5" stroke="'+c+'" stroke-width="2" fill="none"/>';
  body+=rect(x-24,136,48,32,i===0?'#fff':paleGreen)+txt(x,152,i===0?'1':'0',i===0?blue:green,true);
 });
 body+=txt(29,46,'COUT',orange,true)+txt(106,46,'CIN',green,true);
 [[53,5,0],[117,95,1],[181,159,1],[245,223,1],[315,287,0]].forEach(([from,to,value],i)=>{
  const c=i===0?orange:green;
  body+='<path d="M'+from+' 83H'+to+'m6 -5 -6 5 6 5" fill="none" stroke="'+c+'" stroke-width="2"/>';
  body+=txt((from+to)/2,69,value,c,true);
 });
 body+=txt(29,152,'和',ink,true);
 add('1.4','四位补码相加，跟踪 5 加 3 的进位',
  svg(320,188,'0101 加 0011。进位由右向左依次是 0、1、1、1、0。符号位的进位输入为 1、输出为 0，四位和为 1000。',body,250),
  '符号位的 $CIN=1$、$COUT=0$，两者不同，说明 $5+3=8$ 已溢出，不能把四位结果 1000 当成有效的和。');
}

add('1.5','从 7 数到 11，对照三种编码',
 table(['十进制','8421 BCD','自然码','格雷码'],[
  ['7','0000 0111','0111','0100'],
  ['8','0000 1000','1000','1100'],
  ['9','0000 1001','1001','1101'],
  ['10','0001 0000','1010','1111'],
  ['11','0001 0001','1011','1110']
 ]),
 '从 7 到 8，自然码的四位都改变了，格雷码只改变最高位，十进制的十位仍用 0000 表示。');
})();
