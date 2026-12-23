(()=>{
'use strict';
const {add,table,svg}=StudyVisuals;
const navy='#344367',violet='#5945cc',green='#057f76',soft='#eeecff',pale='#e4f8f3';
const text=(x,y,v,c=navy,s=15)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'">'+v+'</text>';
const wire=(d,c=navy,w=1.8,dot=false)=>'<path fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+c+'" stroke-width="'+w+'" '+(dot?'stroke-dasharray=".25 2.1"':'')+' d="'+d+'"/>';
const box=(x,y,w,h,c=violet,bg=soft)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+bg+'" stroke="'+c+'" stroke-width="1.8"/>';
const dot=(x,y,r=3,c=navy)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+navy+'" stroke-width="1.5"/>';
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const bits=(k,n=3)=>k.toString(2).padStart(n,'0');
const digits=['1111110','0110000','1101101','1111001','0110011','1011011','0011111','1110000','1111111','1110011'];
const segments=['M10 0H44','M50 6V40','M50 52V86','M10 92H44','M4 52V86','M4 6V40','M10 46H44'];
add('c78-display','表 7-2　地址与显示段码',svg(610,168,'共阴极七段显示的十个数字',list(10,i=>'<g transform="translate('+(6+i*60)+' 18)">'+segments.map((d,j)=>wire(d,+digits[i][j]?green:'#e2e6f2',6)).join('')+text(27,125,i)+'</g>'),465)+table(['输入','abcdefg','输入','abcdefg'],Array.from({length:5},(_,i)=>[bits(i,4),digits[i],bits(i+5,4),digits[i+5]])),'0 点亮 a 至 f，1 只点亮 b、c。每个地址存七位。');
const mem=[3,2,7,3,7,7,0,4],order=[0];
for(let i=0;i<7;i++){let k=order.at(-1);order.push((2*k+mem[k]%2)%8)}
add('c78-loop','74×194 与 ROM 的反馈路径',svg(628,255,'QA、QB、QC 送地址端，ROM 的 D0 回到 RIN',
box(90,47,165,175)+box(359,47,165,175,green,pale)+text(172,69,'74×194',violet,17)+text(440,69,'ROM',green,17)+
list(3,i=>{const y=104+35*i;return text(226,y,['QA','QB','QC'][i])+wire('M255 '+y+'H359')+text(386,y,'A'+i)+text(495,y,'D'+i)+wire('M524 '+y+'H555',green)+text(584,y,'Y'+(i+1),green)})+
text(122,104,'RIN')+wire('M544 104V19H56V104H90',green,2.4)+dot(544,104,3,green)+wire('M83 100L89 104L83 108',green)+
text(123,174,'CLK')+wire('M90 167l10 7 -10 7M35 174H90')+text(174,203,'S1 S0 = 01',violet,13)+text(441,203,'8 × 3',green,14),475)+
table(['现态','Y₃Y₂Y₁','次态','所处阶段'],order.map((k,i)=>[bits(k),bits(mem[k]),bits((2*k+mem[k]%2)%8),i?'循环 '+i:'起动'])),
'从 001 起，Y₁、Y₂、Y₃ 依次为 '+[0,1,2].map(i=>order.slice(1).map(k=>mem[k]>>i&1).join('')).join('、')+'。');
add('c78-sram','图 7-2　两片 SRAM 2114 扩为 1K × 8',
svg(640,292,'十位地址、读写控制和片选并接，两组数据端分别接 D7 至 D4 和 D3 至 D0',
list(3,i=>wire('M97 '+(25+i*31)+'H'+(456+61*i))+text(50,25+i*31,['R/W′','CS_L','A9…A0'][i]))+
list(2,i=>{let x=128+i*289;return box(x,131,197,100,i?green:violet,i?pale:soft)+
list(3,j=>wire('M'+(x+39+61*j)+' '+(25+j*31)+'V'+(j===1?122:131))+(i===0?dot(x+39+61*j,25+j*31):'')+text(x+39+61*j,149,['R/W′','CS','A9…A0'][j],navy,13))+
dot(x+100,126,5,'white')+text(x+99,178,'SRAM 2114',i?green:violet,16)+text(x+99,212,'I/O3 … I/O0')+
wire('M'+(x+99)+' 233v28m-6 -6l6 6 6 -6m-12 -16l6 -6 6 6',i?green:violet,2.4)+text(x+99,278,i?'D3 … D0':'D7 … D4',i?green:violet)}),485)
+table(['CS_L','R/W′','操作','数据方向'],[['1','任意','未选中','高阻 Z'],['0','1','读','芯片 → 总线'],['0','0','写','总线 → 芯片']]),'同一组两片共用片选，I/O3 至 I/O0 按从高到低的顺序连接。');
add('c78-flow','两次转换的信号方向',svg(610,136,'模拟电压由 ADC 转码，数字系统运算后由 DAC 输出模拟量',text(54,68,'模拟输入')+text(555,68,'模拟输出')+list(4,i=>wire('M'+[93,206,370,506][i]+' 68h30l-7 -5m7 5l-7 5',navy))+
box(124,32,82,72)+text(165,68,'ADC',violet,18)+box(236,32,134,72,green,pale)+text(303,68,'数字系统',green,17)+box(400,32,106,72)+text(453,68,'DAC',violet,18)+text(221,15,'数字码',navy,13)+text(385,15,'数字码',navy,13),448),
table(['转换','已知条件','求解'],[['D/A','数字码与每步电压','按位权相加'],['A/D','模拟输入和各门限','查区间再编码']]));
const values=[7];for(let i=1;i<10;i++){const k=values.at(-1);values.push((k<<1&7)|((k^(k>>2))&1))}
add('c78-wave','74×194 驱动三位 DAC',svg(658,320,'置数后随时钟上升沿变化的阶梯电压，七个周期后重复',
wire('M62 20V256H639','#697a98',1.35,true)+text(31,23,'Vout')+text(646,256,'t')+
list(8,i=>text(41,256-28*i,i,navy,13))+
list(10,i=>wire('M'+(62+56*i)+' 36V257','#c1c9df',1.15,true)+text(90+i*56,281,bits(values[i]),violet,14)+text(90+i*56,306,i+1,navy,13))+
wire('M62 60'+values.map(k=>'V'+(256-28*k)+'h56').join(''),green,3)+text(32,281,'码')+text(32,306,'沿')+text(261,21,'一个循环',violet)+wire('M62 31v-9h150m98 0h144v9',violet),510),
'第 1 个上升沿装入 111。第 8 个上升沿又回到 111。两个上升沿之间电压保持不变。');
add('c78-gray','图题 8-3　输入区间、比较结果与格雷码',table(['档号','输入电压 / V','Q₆…Q₀','D₂D₁D₀'],Array.from({length:8},(_,i)=>[i,'['+(i*1.25).toFixed(2)+', '+((i+1)*1.25).toFixed(2)+(i===7?']':')'),bits((1<<i)-1,7),bits(i^(i>>1))])),'门限值归入较高一档，满量程仍取最高档。');
})();
