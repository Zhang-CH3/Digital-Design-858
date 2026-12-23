(()=>{
'use strict';
const {add,svg,table}=window.StudyVisuals, R=String.raw;
const ink='#344365',blue='#624ace',green='#017769',amber='#ad5513',grey='#61718e',smoke='#d3dcee',lilac='#f0edff',mint='#e5f7f3';
const txt=(x,y,s,c=ink,size=15,w=500)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="'+w+'">'+s+'</text>';
const path=(d,c=ink,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>';
const dot=(x,y,r=3,c=ink,edge='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="2"/>';
const rect=(x,y,w,h,fill,edge='none',r=6,sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+sw+'" rx="'+r+'"/>';
const range=n=>Array.from({length:n},(_,i)=>i);
const bin=(n,l=4)=>n.toString(2).padStart(l,'0');
const bit=n=>n?'<b class="sv-high">1</b>':'0';
const note=s=>'<div class="sv-result">'+s+'</div>';
const pair=(...xs)=>'<div style="display:flex;flex-wrap:wrap;justify-content:center">'+xs.map(x=>'<div style="max-width:100%">'+x+'</div>').join('')+'</div>';
const rich=(s,math)=>s.replace(/\$([^$]+)\$/g,(_,f)=>math(f));
function choices(id,title,labels,render){
 const buttons=labels.map((s,i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-pick="'+i+'">'+s+'</button>').join('');
 const body='<div class="sv-choices" role="group" aria-label="'+title+'">'+buttons+'</div><div data-stage aria-live="polite">'+render(0)+'</div>';
 add(id,title,body,'',(el,math)=>{
  const stage=el.querySelector('[data-stage]'), keys=el.querySelectorAll('[data-pick]');
  keys.forEach((key,i)=>key.onclick=()=>{
   keys.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===key)));
   stage.innerHTML=rich(render(i),math);
   stage.querySelectorAll('table').forEach(t=>t.setAttribute('aria-labelledby',el.getAttribute('aria-labelledby')));
  });
 });
}

// 整数由低到高留余数，小数由高到低取整数。
{
 let left=txt(117,15,'除 2 取余',blue,16,700),right=txt(117,15,'乘 2 取整',green,16,700);
 [45,22,11,5,2,1].forEach((n,i)=>{
  const x=47+i*13,y=49+i*34;
  left+=txt(x-22,y,2)+path('M'+(x-7)+' '+(y-10)+'v24h51',grey,1.4)+txt(x+18,y,n);
  left+=rect(166,y-12,29,24,lilac)+txt(180,y,n%2,blue,16,700);
 });
 left+=txt(143,253,0)+path('M210 232V40m-5 7l5-7 5 7',blue)+txt(180,253,'余数',blue,13);
 ['.625','.250','.500'].forEach((s,i)=>{
  const y=47+i*66;
  right+=txt(121,y,'0'+s)+txt(95,y+20,'×')+txt(146,y+20,'2')+path('M81 '+(y+32)+'h80',grey,1.4);
  right+=rect(170,y+37,27,25,mint)+txt(183,y+50,[1,0,1][i],green,16,700);
 });
 right+=path('M212 84V237m-5-7l5 7 5-7',green);
 ['1.250','0.500','1.000'].forEach((s,i)=>{right+=txt(121,97+i*66,s,green,15,700)});
 right+=txt(183,253,'整数',green,13);
 add('c12Radix','45.625 的两部分分别计算',pair(svg(235,267,'45 除以 2，余数由下往上读成 101101',left,206),svg(235,267,'0.625 乘以 2，取出的整数由上往下读成 101',right,206)),
 R`整数从下往上读，小数从上往下读。$(45.625)_{10}=(101101.101)_2$。反算 $32+8+4+1+\tfrac12+\tfrac18=45.625$。`);
 add('c12Group','从小数点起向两侧分组',table(['进制','整数','小数','结果'],[
 [8,'101　101','101','$(55.5)_8$'],[16,'<b class="sv-high">00</b>10　1101','101<b class="sv-high">0</b>','$(2D.A)_{16}$']
 ]),'绿色的 0 补在整数最左端、小数最右端。沿小数点对齐，原来各位的权保持不变。');
}

// 逐列计算进位或借位，最高列之外单列输出。
function arithmetic(x,y,base,sub,signed=false){
 const n=x.length, next=Array(n+1).fill(0), z=[],start=115,dx=30,end=start+dx*(n-1);
 for(let i=n-1;i>=0;--i){
  const t=parseInt(x[i],base)+(sub?-1:1)*(parseInt(y[i],base)+next[i+1]);
  next[i]=+(t<0||t>=base);
  z[i]=((t+base)%base).toString(base).toUpperCase();
 }
 let body=rect(start-13,4,n*dx,25,lilac)+rect(71,4,26,25,'#fff0dd');
 body+=txt(39,17,sub?'B':'C',blue)+txt(42,80,sub?'−':'+',ink,20)+path('M55 101H'+(end+15));
 body+=txt(85,17,next[0],amber,16,700)+path('M99 34V140',grey,1,'stroke-dasharray="2 4"');
 if(!signed&&!sub&&next[0])body+=txt(85,123,'1',amber,18,700);
 range(n).forEach(i=>{
  const k=start+dx*i;
  body+=txt(k,17,next[i+1],blue,15,700)+txt(k,49,x[i],ink,18)+txt(k,80,y[i],ink,18)+txt(k,123,z[i],green,18,700);
 });
 if(signed){
  const over=next[0]!==next[1];
  const val=parseInt(z.join(''),base)-(z[0]==='1'?base**n:0);
  body+=txt((end+30)/2,163,'CIN = '+next[1]+'    COUT = '+next[0]+'    '+(over?'溢出':'值为 '+val),over?amber:green,14,600);
 }
 return svg(end+30,signed?184:150,x+(sub?' 减 ':' 加 ')+y+'，本位结果 '+z.join(''),body,Math.max(189,end));
}
{
 const ex=[['1011','0111',2,false,'最低位 $1+1=2$，写 0 进 1。最高位再进 1，得到 $(10010)_2$，十进制是 18。'],
 ['1000','0011',2,true,'最低位写 1 借 1，第二列写 0 借 1，第三列写 1 借 1，第四列扣除借位后为 0。'],
 ['2F','1B',16,false,'$F+B$ 等于十进制的 26，写 $A$ 进 1。高位 $2+1+1=4$，结果是 $(4A)_{16}$。'],
 ['F3','2E',16,true,'低位 $3-14=-11$，借 1 当 16，写 5。高位 $15-2-1=12$，即 $C$。结果为 $(C5)_{16}$。']];
 choices('c12Unsigned','二进制和十六进制竖式',ex.map(([x,y,_,sub])=>x+(sub?' − ':' + ')+y),i=>arithmetic(...ex[i].slice(0,4))+note(ex[i][4]));
 const cases=[['−11 + 6','110101','000110','11 的补码为 001011，逐位取反加 1 得 110101。和为 111011，按负权展开得 $-32+27=-5$。'],
 ['13 − 7','001101','111001','减数 000111 取反加 1 得 111001。舍去最高位的进位，保留 000110。两个进位相同，结果有效。'],
 ['−15 − 24','110001','101000','24 的补码 011000 取反加 1 得 101000。截得的 011001 是正数。两个负数相加却得正数，发生溢出。']];
 choices('c12Signed','把减法统一化为补码加法',cases.map(t=>t[0]),i=>arithmetic(cases[i][1],cases[i][2],2,false,true)+note(cases[i][3]));
 add('c12OneBit','三位输入的八种组合',table(['$X$','$Y$','$CIN$ 或 $BIN$','$S$','$COUT$','$D$','$BOUT$'],range(8).map(n=>{
  const [x,y,b]=bin(n,3).split('').map(Number),sum=x+y+b,diff=x-y-b;
  return [x,y,b,bit(sum%2),bit(sum>=2),bit(diff&1),bit(diff<0)];
 })), '全加器与全减器的本位相同，进位与借位要分别求。');
 add('c12BcdTable','常用的二十进制码',table(['十进制','8421 码','2421 码','余 3 码'],range(10).map(n=>[n,bin(n),bin(n>4?n+6:n),bin(n+3)])),
 '十进制从 9 到 10，8421 码从 1001 变为 0001 0000。余 3 码的 0 为 0011。');
}

// 进位写在相应的高组。十位本来存在时，只叠加个位的进位，不重复加偏置。
function decimal(x,y,excess=false,sub=false){
 const n=String(x).length, off=excess?3:0, rows=[], operand=z=>String(z).padStart(n,'0').split('').map(Number);
 const a=operand(x),b=operand(y);
 let incoming=0;
 for(let i=n-1;i>=0;--i){
  const p=a[i]+off, q=b[i]+off;
  const total=p+(sub?-1:1)*(q+incoming);
  const carry=+(sub?total<0:total>(excess?15:9));
  const adjust=excess?(carry?3:-3):(sub?-6:6)*carry;
  const local=total<0?total+16:total;
  const digit=(local+adjust)%16;
  rows.unshift([bin(p),bin(q),incoming,bin(local,4),adjust===0?'—':(adjust>0?'+ ':'− ')+bin(Math.abs(adjust)),bin(digit),digit-off]);
  incoming=carry;
 }
 const heading=['百位','十位','个位'].slice(-n);
 if(incoming){
  heading.unshift(n===2?'百位':'十位');
  rows.unshift(['','','',rows[0][3].length===5?'0001':'',excess?'+ 0011':'',bin(1+off),1]);
  if(rows[1][3].length===5)rows[1][3]=rows[1][3].slice(1);
 }
 const W=100+rows.length*86;
 let body=rect(2,198,W-6,35,mint);
 ['数位',x,(sub?'− ':'+ ')+y,sub?'低位借入':'低位进入',sub?'初差':'初和','修正','结果','十进制'].forEach((s,i)=>{
  body+=txt(46,[16,44,72,98,136,166,216,248][i],s,ink,i===0?14:15,600);
 });
 body+=path('M8 116H'+(W-8)+'M8 186H'+(W-8),grey,1.4);
 rows.forEach((r,j)=>{
  const cx=136+j*86;
  body+=txt(cx,16,heading[j],grey,14);
  r.forEach((s,i)=>{body+=txt(cx,[44,72,98,136,166,216,248][i],s,[ink,ink,blue,ink,amber,green,green][i],i===2?14:16,i>=5?700:500)});
 });
 return svg(W,268,x+(sub?' 减 ':' 加 ')+y+' 的'+(excess?'余 3':'8421')+'码竖式',body,Math.min(290,W))+
 note('解码复核　'+x+(sub?' − ':' + ')+y+' = '+rows.map(r=>r[6]).join('')+'。');
}
{
 const sets=[[24,13,'各组均小于 10，直接写出结果。'],[27,15,'个位初和 1100，加 0110 得 1 0010。向十位送 1，十位初和为 0100。'],[68,57,'个位初和为 1111，十位初和为 1100。各组加 0110 都产生进位，百位写 0001。'],[89,78,'个位初和 1 0001，已向十位进 1，低四位再加 0110。十位初和 1 0000，修正后写 0110，百位写 0001。'],[54,39,'个位 4 减 9 需借位，借 16 后初差 1011，减 0110 得 0101。十位扣掉借位后得 1。',true]];
 choices('c12Bcd','8421 码竖式 · 逐组修正',sets.map(([x,y,_,sub])=>x+(sub?' − ':' + ')+y),i=>{
  const [x,y,s,sub]=sets[i];
  return decimal(x,y,false,sub)+note(s);
 });
 const one=[[2,3,'初和 1011 是合法的余 3 码，但译出是 8，还要减 0011，得到 5 的码字 1000。'],[3,6,'初和 1111 超出合法范围。无二进制进位，仍减 0011，得到 9 的码字 1100。'],[8,9,'初和为 1 0111，新十位和个位都加 0011，合起来就是加 33 修正。']];
 choices('c12Excess','余 3 码的三种初和',['2 + 3','3 + 6','8 + 9'],i=>decimal(one[i][0],one[i][1],true)+note(one[i][2]));
 const two=[[24,13,'个位与十位的初和都没有进位，分别减 0011。'],[27,15,'个位初和 1 0010，向十位进 1。十位 0101 加 0100 再加 1 得 1010，无进位，减 0011。'],[68,57,'个位和十位都产生进位，各组低四位加 0011。新百位的 1 也加 0011，得到 0100。']];
 choices('c12Excess2','余 3 码竖式 · 已有十位与新百位',two.map(t=>t[0]+' + '+t[1]),i=>decimal(two[i][0],two[i][1],true)+note(two[i][2]));
 add('c12Self','4221 自补码的一种取法',table(['数码','4221','逐位取反','数码'],[0,1,2,3,6].map((n,i)=>[i,bin(n),bin(15-n),9-i])),'例如 4 取 0110，两个 2 相加正好为 4。反相得 1001，按位权读成 4 + 1 = 5。');
 const inputs=range(4).map(i=>[i>>1,i%2]);
 add('c12Xor','异或真值表',table(['$A$','$B$',R`$A\oplus B$`],inputs.map(([a,b])=>[a,b,bit(a^b)])));
 let body='',b='10110110',g=bin(parseInt(b,2)^(parseInt(b,2)>>1),8);
 ['自然码 B','右移一位','格雷码 G','自然码 B'].forEach((s,i)=>{body+=txt(55,[25,66,122,203][i],s,ink,14,600)});
 body+=path('M109 92H407',grey,1.4)+txt(95,66,'⊕',blue,17);
 range(b.length).forEach(i=>{
  const x=128+i*37;
  body+=rect(x-15,11,30,28,lilac)+txt(x,25,b[i],blue,17,700)+txt(x,66,i?b[i-1]:0,i?ink:amber,17);
  body+=rect(x-15,108,30,28,mint)+txt(x,122,g[i],green,17,700);
  if(i<7)body+=path('M'+(x+10)+' 40l17 13m-7 0h7v-6',grey,1.3);
  if(i){
   body+=path('M'+x+' 139v13m0 20v11m-4-4l4 4 4-4',green,1.6);
   body+=txt(x,162,'⊕',ink,18)+path('M'+(x-27)+' 187l18-20m-6 1l6-1v6',blue,1.6);
  } else body+=path('M'+x+' 139v44m-4-4l4 4 4-4',green,1.6);
  body+=rect(x-15,189,30,28,lilac)+txt(x,203,b[i],blue,17,700);
 });
 add('c12Gray','先移位异或，再下拉还原',svg(420,227,'10110110 右移后逐位异或得 '+g+'，最高位直接下拉，依次恢复其余各位',body,328),
 '正向逐列算 $10110110\\oplus01011011='+g+'$。逆向先下拉最左的 1，用这个 1 和格雷码第二位的 1 异或得 0，再用 0 和第三位的 1 异或得 1。');
}

// 与门、或门和反相器采用原书逻辑图的轮廓，非运算另画反相小圆。
function gate(x,y,kind){
 const isNot=kind==='not',isAnd=kind.includes('and'),isXor=kind.includes('xor')||kind==='xnor';
 const inv=['not','nand','nor','xnor'].includes(kind);
 const shape=isNot?'M0-17V17L34 0Z':isAnd?'M0-17H15A17 17 0 0 1 15 17H0Z':'M0-17Q13 0 0 17Q24 19 36 0Q24-19 0-17Z';
 const tip=isNot?34:isAnd?32:36;
 return '<g transform="translate('+x+' '+y+')">'+path(shape)+
 (isXor?path('M-6-17Q7 0-6 17'):'')+(inv?dot(tip+4,0,4,'#fff',ink):'')+
 path('M'+(tip+(inv?8:0))+' 0H53')+'</g>';
}
const inputs=range(4).map(i=>[i>>1,i%2]);
{
 choices('c12Switch','开关状态与灯的亮灭',['00','01','10','11'],i=>{
  const [a,b]=inputs[i],on=!!(a&&b),color=on?green:grey;
  let body=path('M30 89V54H76 M121 54H180 M225 54H284V72 M284 108V133H30V105',color);
  body+=path('M15 89H45M22 105H38',ink,2.5)+txt(13,79,'+')+txt(13,114,'−');
  [a,b].forEach((n,k)=>{
   const x=76+104*k;
   body+=path('M'+x+' 54l45 '+(n?0:-20),n?green:ink,3)+dot(x,54,4.5,'white',ink)+dot(x+45,54,4.5,'white',ink);
   body+=txt(x+22,16,(k?'B':'A')+' = '+n,ink,15,600)+txt(x+22,80,n?'闭合':'断开',n?green:grey,14);
  });
  body+=dot(284,90,18,on?'#ffeb97':'#fff',on?amber:ink)+path('M272 78l24 24M296 78l-24 24',on?amber:ink)+txt(219,106,'F = '+(a&b),on?green:grey,15,700);
  return svg(322,148,'开关 A 为 '+a+'，B 为 '+b+'，灯'+(on?'亮':'灭'),body,255);
 });
 add('c12Not','非运算',table(['$A$',"$A'$"],[[0,bit(1)],[1,0]]));
 add('c12Truth','两输入逻辑运算真值表',table(['$A$','$B$','与','或','异或','与非','或非','同或'],
 inputs.map(([a,b])=>[a,b,...[a&b,a|b,a^b,1-(a&b),1-(a|b),1-(a^b)].map(bit)])),'对照互为反函数的两列，可以逐行检查结果。');
 let body='';
 ['and','or','not','nand','nor','xor','xnor'].forEach((kind,i)=>{
  const y=30+i*58;
  body+=txt(33,y,['与','或','非','与非','或非','异或','同或'][i],ink,15,600);
  if(kind==='not')body+=txt(79,y,'A',blue)+path('M91 '+y+'H131');
  else {
   const end=kind.includes('and')?131:136;
   body+=txt(79,y-10,'A',blue)+txt(79,y+10,'B',blue)+path('M91 '+(y-10)+'H'+end+'M91 '+(y+10)+'H'+end);
  }
  body+=gate(131,y,kind)+txt(250,y,['AB','A + B','A′','(AB)′','(A + B)′','A ⊕ B','A ⊙ B'][i],green,16,600);
  if(i<6)body+=path('M8 '+(y+29)+'H305',smoke,1);
 });
 add('c12Gates','七种逻辑符号',svg(314,410,'与、或、非、与非、或非、异或和同或的门符号与函数式',body,253),'或门输入侧增加一条弧线表示异或。输出端的小圆圈表示取反。');
}
{
 const formulas=(head,rows)=>table(head,rows.map(([label,...xs])=>[label,...xs.map(x=>'$'+x+'$')]));
 add('c12Rules','逻辑代数的基本公式',formulas(['名称','一式','对偶式'],[
 ['自等律','A+0=A','A\\cdot1=A'],['吸收律','A+1=1','A\\cdot0=0'],['重叠律','A+A=A','AA=A'],
 ['互补律',"A+A'=1","AA'=0"],['还原律',"(A')'=A","(A')'=A"],
 ['交换律','A+B=B+A','AB=BA'],['结合律','(A+B)+C=A+(B+C)','(AB)C=A(BC)'],
 ['分配律','A(B+C)=AB+AC','A+BC=(A+B)(A+C)'],['反演律',"(A+B)'=A'B'","(AB)'=A'+B'"]
 ]),'注意第二个分配律。逻辑代数中的或对与同样可以分配。');
 add('c12Proof','逐行比较等式两边',table(['$X$','$Y$',"$X+Y'$","$(X+Y')Y$",'$XY$'],inputs.map(([x,y])=>[x,y,bit(x|1-y),bit((x|1-y)&y),bit(x&y)])));
 add('c12XorLaw','异或、同或与常量',formulas(['条件','异或','同或'],[
 ['与 0 运算','A\\oplus0=A',"A\\odot0=A'"],['与 1 运算',"A\\oplus1=A'",'A\\odot1=A'],
 ['相同变量','A\\oplus A=0','A\\odot A=1'],['互补变量',"A\\oplus A'=1","A\\odot A'=0"],
 ['交换次序','A\\oplus B=B\\oplus A','A\\odot B=B\\odot A'],
 ['反相一个输入',"A'\\oplus B=A\\odot B","A'\\odot B=A\\oplus B"]
 ]),'与对异或的分配式为 $A(B\\oplus C)=AB\\oplus AC$。分 $A=0,1$ 两种情况即可验证。');
 const proof=[
 ['第一步　从什么值开始？','异或从 0 开始，因为 $0\\oplus A=A$。同或从 1 开始，因为 $1\\odot A=A$。'],
 ['第二步　多接一个常量会怎样？','连续异或时，添 1 翻转，添 0 保持。因此有奇数个 1 时结果为 1。连续同或恰好在添 0 时翻转，从 1 出发，有偶数个 0 时结果为 1。'],
 ['第三步　两种结果何时相同？','设有 $p$ 个 1 和 $q$ 个 0。若总项数 $p+q$ 为奇数，二者奇偶相反，$p$ 为奇数恰好等价于 $q$ 为偶数。若总项数为偶数，$p,q$ 同奇偶，两种运算结果互补。']
 ];
 add('c12Parity','从两项推到任意多项',proof.map(([title,s])=>'<details style="padding:12px 18px;border-bottom:1px solid #e9edf7;line-height:1.8"><summary style="font-weight:600;color:#5744b6;cursor:pointer">'+title+'</summary>'+s+'</details>').join(''),
 '例如 1、1、1、0 中有三个 1、一个 0。连续异或得 1，连续同或得 0。');
 add('c12Dual','代入、反演与对偶',table(['规则','交换与或及 0、1','变量'],[['代入','保持原式','同名变量同时替换'],['反演','交换','原、反变量互换'],['对偶','交换','保留原有反号']])+formulas(['运算','表达式'],[
 ['原式', "F=(A+B')'+CD"],['对偶', "F^D=(AB')'(C+D)"],['反演', "F'=(A'B)'(C'+D')"]
 ]),'最内层的加号换成与，括号外的撇号仍然保留。反演时还要交换原变量与反变量。');
}

// 同一函数的逻辑图、理想波形与真值表。
{
 let body=txt(16,30,'A',blue)+txt(16,154,'B',blue);
 body+=path('M28 30H90M28 154H90M40 30V134H172M67 154V50H172')+dot(40,30)+dot(67,154);
 body+=gate(90,30,'not')+gate(90,154,'not')+path('M143 30H172M143 154H172');
 body+=gate(172,40,'and')+gate(172,144,'and')+txt(225,23,'P',green)+txt(225,161,'Q',green);
 body+=path('M225 40H246V82H278M225 144H246V102H278')+gate(273,92,'or')+txt(340,92,'F',green);
 add('c12Graph','用与、或、非实现异或',svg(358,185,'A 反相后与 B 相与，B 反相后与 A 相与，两路再相或',body,289),'实点是分支。两条线相交但没有实点时，信号各走各的路径。');
 const states=inputs.map(([a,b])=>[a,b,(1-a)&b,a&(1-b),a^b]),names=['A','B','P','Q','F'];
 body='';
 range(4).forEach(i=>{body+=txt(88+i*82,14,bin(i,2),grey,14)+path('M'+(47+i*82)+' 30V265',smoke,1,'stroke-dasharray="3 4"')});
 body+=path('M47 26V267M47 264H390',grey,1.3,'stroke-dasharray=".4 2.5"')+txt(394,264,'t');
 names.forEach((name,j)=>{
  const y=60+48*j,c=j===4?green:j<2?ink:blue;
  let d='';
  states.forEach((state,i)=>{d+=(i?'V':'M47 ')+(y-24*state[j])+'h82'});
  body+=txt(21,y-10,name,c,16,600)+path(d,c,2.6);
 });
 add('c12Time','忽略门延迟，按四个区间读取',svg(408,277,'A、B 输入依次为 00、01、10、11，异或输出依次为 0、1、1、0',body,300)+table(names,states.map(r=>r.map(bit))));
 add('c12Minterm','最小项和最大项的性质',table(['条件','最小项','最大项'],[
 ['同一编号 $i$',"$m_i=M_i'$","$M_i=m_i'$"],['$i\\ne j$','$m_i m_j=0$','$M_i+M_j=1$'],['遍历全部编号','$\\sum m_i=1$','$\\prod M_i=0$']
 ]),'每一行恰好有一个最小项取 1，恰好有一个最大项取 0。');
 add('c12Forms','同一函数的八种表达式',table(['形式','函数式','变换依据'],[
 ['与或',"$AB+A'C$",'圈 1 的最简和'],
 ['与非—与非',"$[(AB)'(A'C)']'$",'两次取反，再展开内层'],
 ['或与非',"$[(A'+B')(A+C')]'$",'将内层与非改为或'],
 ['或非—或', "$(A'+B')'+(A+C')'$",'分配最外层的反号'],
 ['与或非', "$(AB'+A'C')'$",'展开或与非的内层并消项'],
 ['与非—与', "$(AB')'(A'C')'$",'分配最外层的反号'],
 ['或与', "$(A'+B)(A+C)$",'将内层与非改为或'],
 ['或非—或非', "$[(A'+B)'+(A+C)']'$",'两次取反，再展开内层']
 ]),'从最简与或式可直接得到与非—与非式、或与非式和或非—或式。从最简或与式可直接得到或非—或非式、与或非式和与非—与式。');
}

// 按原书的列、行次序填格。圈的样式仅控制边界，格值始终按最小项编号生成。
function map(n,ones,groups=[],options={}){
 const {ds=[],lit=[],offset=0,trace=[],title='',axes=n===2?['A','B']:n===3?['AB','C']:['AB','CD']}=options;
 const cols=n===2?2:4, rows=n===4?4:2,gray=[0,1,3,2],X=69,Y=title?73:50,w=64,h=52,W=X+w*cols+13;
 let body=title?txt(W/2,13,title,ink,15,700):'';
 body+=path('M'+(X-52)+' '+(Y-34)+'L'+X+' '+Y,grey,1.5)+txt(X-14,Y-25,axes[0],ink,14)+txt(X-46,Y-8,axes[1],ink,14);
 range(cols).forEach(i=>{
  body+=txt(X+w*i+w/2,Y-16,bin(gray[i],cols===2?1:2),ink,14,600);
 });
 range(rows).forEach(j=>{
  body+=txt(X-21,Y+h*j+h/2,bin(gray[j],rows===2?1:2),ink,14,600);
  range(cols).forEach(i=>{
   const x=X+w*i,y=Y+h*j,k=offset+gray[i]*rows+gray[j],on=ones.includes(k),other=ds.includes(k);
   const focus=lit.includes(k),flag=trace.includes(k);
   body+=rect(x,y,w,h,flag?'#ffefd6':focus?lilac:on?mint:other?'#fff5e7':'white','#bac7e0',0);
   body+=txt(x+15,y+14,k,flag?amber:grey,11,flag?700:500)+txt(x+35,y+29,other?'d':on?'1':'0',other?amber:on?green:ink,18,on?700:500);
   if(focus)body+=dot(x+51,y+13,3.2,blue);
  });
 });
 groups.forEach(([i,j,c,r,color=blue,pad=4])=>{
  body+=rect(X+i*w+pad,Y+j*h+pad,c*w-2*pad,r*h-2*pad,'none',color,15,2.4);
 });
 if(options.wrap){
  // 跨左右、上下边界的圈在图框外断开，保留向内的圆角。
  const wide=options.wrap==='side';
  for(const right of [false,true]){
   const x=right?X+cols*w:X,sgn=right?-1:1;
   if(wide)body+=path('M'+(x-6*sgn)+' '+(Y+4)+'h'+(sgn*(w-24))+'q'+(sgn*24)+' 0 '+(sgn*24)+' 22v52q0 22 '+(-sgn*24)+' 22h'+(-sgn*(w-24)),blue,2.4);
   else for(const bottom of [false,true]){
    const y=bottom?Y+rows*h:Y,ds=bottom?-1:1;
    body+=path('M'+(x+sgn*(w-5))+' '+(y-ds*6)+'v'+(ds*(h-17))+'q0 '+(ds*18)+' '+(-sgn*18)+' '+(ds*18)+'h'+(-sgn*(w-17)),blue,2.4);
   }
  }
 }
 return svg(W,Y+h*rows+13,(title||n+' 变量卡诺图')+'，为 1 的格有 '+ones.join('、')+(ds.length?'，无关项有 '+ds.join('、'):''),body,n===2?204:259);
}
add('c12Small','两变量卡诺图',map(2,[1,2]),'格内左上角为行号，中间的大字为函数值。');
{
 const F=[1,3,6,7],L=[0,1,2,1,blue],R=[2,0,1,2,green],middle=[1,1,2,1,amber,8];
 const steps=[
  [[[0,1,1,1,blue]],[],'一格对应 $m_1=A\' B\' C$。它是蕴含项，向右还可以扩大。'],
  [[L],[],'圈住 1、3，两格的 $B$ 不同，留下 $A\' C$。圈内再加一行或再扩大一倍都会包含 0。'],
  [[L,R,middle],[],'左下紫圈为 $A\' C$，竖直绿圈为 $AB$，橙圈为 $BC$。三圈相加就是完全和。'],
  [[L,R,middle],[1,6],'标点的 1 号格和 6 号格各自仅被一个主蕴含项覆盖。3 和 7 号格都可由两个主蕴含项覆盖。'],
  [[L,R],[1,6],'留下两个质主蕴含项就已覆盖全部 1。最简和为 $A\' C+AB$。'],
  [[[0,0,2,1,blue],[3,0,1,2,green]],[],'左上两个 0 对应 $A+C$，最右两个 0 对应 $A\'+B$。最简或与式为 $(A+C)(A\'+B)$。']
 ];
 choices('c12Prime','同一张图怎样选圈',['蕴含项','扩大','全部主蕴含项','奇异 1','最简和','圈 0'],i=>{
  const [groups,lit,s]=steps[i];
  return map(3,F,groups,{lit})+note(s);
 });
 choices('c12Wrap','四变量的边界与五变量的两层',['左右相邻','四角相邻','跨图合并'],i=>{
  if(i===0)return map(4,[0,1,8,9],[],{wrap:'side'})+note("两侧四格拼成二乘二的矩形，$A,D$ 均变化，$B,C$ 为 0，故为 $B'C'$。");
  if(i===1)return map(4,[0,2,8,10],[],{wrap:'corners'})+note("四角相邻，$A,C$ 均变化，$B,D$ 为 0，合成 $B'D'$。");
  return pair(...[0,1].map(v=>map(4,[0,2,8,10].map(k=>k+16*v),[],{title:'V = '+v,axes:['WX','YZ'],wrap:'corners',offset:v*16})))+note("变量顺序为 $V,W,X,Y,Z$。两图的四角分别是 $V'X'Z'$ 和 $VX'Z'$，八格合并成 $X'Z'$。");
 });
 choices('c12Dont','无关项 d 取 0 或 1',['先不使用','用于扩圈'],i=>{
  return map(3,[1,3,7],i?[[0,1,4,1,blue]]:[L,middle],{ds:[5]})+note(i?"令 $d=1$，下方一整行只要一个圈，得 $F=C$。":"暂按 $d=0$ 处理，1、3 和 3、7 分别成圈，得 $F=A'C+BC$。");
 });
 add('c12DualMap','追踪 1 号格在对偶图中的位置',pair(map(3,F,[],{title:'原函数 F',trace:[1]}),map(3,[2,3,5,7],[],{title:'对偶函数 Fᴰ',trace:[6]})),
 '橙色格的输入从 001 变为 110，函数值从 1 变为 0。四个原来的 1 依次给出对偶图的 6、4、1、0 号零格。');
 choices('c12MapXor','公共区域怎样处理',['AB','BC','相与','相或','异或'],i=>{
  const sets=[[6,7],[3,7],[7],[3,6,7],[3,6]],captions=['6、7 号格为 1。','3、7 号格为 1。','只有 7 号格同时为 1，得 $ABC$。','两图的 1 都保留，重合的 7 号格只计一次。',"7 号格要去掉。3、6 两格留下，得 $A'BC+ABC'$。"];
  return map(3,sets[i],[],{trace:[7]})+note(captions[i]);
 });
}
{
 let body=txt(15,84,'A',blue)+txt(15,115,'B',blue)+txt(15,146,'C',blue);
 body+=path('M28 84H60V105H118 M28 115H118 M28 146H60V125H118');
 body+=path('M49 84V25H239 M83 115V35H239 M83 115V195H239 M49 146V205H239');
 body+=dot(49,84)+dot(83,115)+dot(49,146)+gate(118,115,'nand');
 body+=path('M171 115H208V45H239 M208 115V185H239',green,2.3)+dot(208,115,3.5,green)+txt(186,97,'P',green,15,700);
 body+=gate(239,35,'nand')+gate(239,195,'nand')+path('M292 35H323V105H345 M292 195H323V125H345');
 body+=gate(345,115,'nand')+txt(413,115,'F',green,16,700);
 add('c12Block','用一个公共信号阻塞重叠区域',svg(432,231,'三个输入与非得到 P，分别和 AB、BC 相与非，两路结果再与非得到 F',body,336),
 '当 $ABC=111$ 时，绿色支路 $P=0$，上下两个与非门均输出 1，最后一级输出 0。');
}
})();

