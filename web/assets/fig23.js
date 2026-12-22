(()=>{
 'use strict';
 const {add,table,svg}=window.StudyVisuals;
 const purple='#6251d6',green='#078777',ink='#394969',orange='#b96115',gray='#8391aa';
 const txt=(x,y,v,fill=ink,sz=15,extra='')=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${fill}" ${extra}>${v}</text>`;
 const ln=(d,c=ink,w=2,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
 const dot=(x,y,c=ink,r=3.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,fill,edge='none',r=8,sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${edge}" stroke-width="${sw}" rx="${r}"/>`;
 const chip=(x,y,v,c=purple,bg='#f2f0ff')=>box(x-27,y-15,54,30,bg,c,7,1)+txt(x,y,v,c,15,'font-weight="bold"');
 const inputs=[[0,0],[0,1],[1,0],[1,1]];
 const bit=v=>v?'<b class="sv-high">1</b>':'0';
 const choices=(labels,name)=>`<div class="sv-choices" role="group" aria-label="${name}">${labels.map((label,i)=>`<button type="button" data-select="${i}" aria-pressed="${i===0}">${label}</button>`).join('')}</div><div class="sv-output"></div>`;
 function choose(render){
  return (el,math)=>{
   const out=el.querySelector('.sv-output'),note=el.querySelector('.sv-result');
   const buttons=[...el.querySelectorAll('[data-select]')];
   note.setAttribute('aria-live','polite');
   function select(i){
    buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)));
    const [diagram,cap]=render(i,math);
    out.innerHTML=diagram;note.innerHTML=cap
   }
   buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0)
  }
 }
 add('2.1','两输入逻辑运算真值表',
  table(['$A$','$B$','$AB$','$A+B$',String.raw`$A\oplus B$`,String.raw`$A\odot B$`],
  inputs.map(([a,b])=>[a,b,bit(a&b),bit(a|b),bit(a^b),bit(1^(a^b))])),
  '同一行内，异或与同或的输出互为反值。例如 $A=0$、$B=1$ 时，异或为 1，同或为 0。');
 add('2.2','同一个式子的反函数与对偶式',
  table(['形式','表达式','$AB=01$'],[
   ['原式','$F=A+B$','1'],['反函数',"$F'=(A+B)'=A'B'$",'0'],['对偶式','$F^D=AB$','0']]),
  "改取 $AB=00$ 时，$F'=1$，$F^D=0$。对偶式与反函数在这个输入下取值不同。");
 add('2.3','合并互补项，再用吸收律',
  table(['步骤','表达式','依据'],[
   ['原式',"$AB+AB'+AC$",'三个乘积项'],['配对',"$A(B+B')+AC$",'提取公因子'],['合并',"$A+AC$","$B+B'=1$"],['吸收','$A$','$A+AC=A$']]),
  '只要 $A=1$，前两项中必有一项为 1。$AC$ 提供的取值已被覆盖。');
 add('2.4','两变量的最小项与最大项',
  table(['$i$','$AB$','值为 1 的项 $m_i$','值为 0 的项 $M_i$'],[
   [0,'00',"$A'B'$","$A+B$"],[1,'01',"$A'B$","$A+B'$"],[2,'10',"$AB'$","$A'+B$"],[3,'11',"$AB$","$A'+B'$"]]),
  "例如 $AB=10$ 时，$m_2=AB'=1$，$M_2=A'+B=0$。");
 // 行、列均按 00、01、11、10 排列，小编号用普通二进制换算。
 const code=['00','01','11','10'],order=[0,1,3,2];
 function grid(rows,cells,areas){
  const num=rows===4,h=num?320:206;
  let art=ln('M19 10L79 56',gray,1.4)+txt(60,18,num?'CD':'BC')+txt(28,48,num?'AB':'A');
  for(let j=0;j<4;j++)art+=txt(120+j*80,37,code[j],ink,17);
  for(let i=0;i<rows;i++){
   art+=txt(53,85+i*58,num?code[i]:i,ink,17);
   for(let j=0;j<4;j++){
    const x=80+j*80,y=56+i*58,n=4*order[i]+order[j],v=cells[n]??0;
    art+=box(x,y,80,58,'#fff','#c8cfe2',0,1)+txt(x+65,y+13,n,'#7987a1',12)
   }
  }
  for(const [x,y,w,l,c,pad=4] of areas){
   const a=80+x*80+pad,b=56+y*58+pad;
   art+=box(a,b,w*80-pad*2,l*58-pad*2,c+'10',c,14,2.8)
  }
  for(let i=0;i<rows;i++)for(let j=0;j<4;j++){
   const v=cells[4*order[i]+order[j]]??0;
   art+=txt(120+j*80,87+i*58,v,v===1?'#272953':v===0?'#828ca1':orange,21,v?'font-weight="bold"':'')
  }
  return svg(438,h,num?'四变量卡诺图，数字为函数值，右上角为最小项编号':'三变量卡诺图，叉号代表无关项',art,270)
 }
 const mark=(c,s)=>`<span class="sv-key" style="color:${c}">${s}</span>`;
 const bits=ids=>Object.fromEntries(ids.map(i=>[i,1]));
 add('2.5','四变量卡诺图 · 圈 1 化简',choices(['重叠分组','左右相邻','四角相邻'],'卡诺图分组方式'),'卡诺图化简',
  choose((i,m)=>{
   if(i===0)return [grid(4,bits([0,1,2,3,5,7]),[[0,0,4,1,purple],[1,0,2,2,green,8]]),
    mark(purple,'紫圈')+' 0、1、2、3 保留 '+m("A'B'")+'。'+mark(green,'绿圈')+' 1、3、5、7 保留 '+m("A'D")+'。格 1、3 可以重复使用。<br>'+m("F=A'B'+A'D")];
   if(i===1)return [grid(4,bits([0,2,4,6]),[[0,0,1,2,purple],[3,0,1,2,purple]]),
    mark(purple,'同一个圈')+' 跨过左右边界，包含 0、2、4、6。'+m('B,C')+' 各有两种取值，'+m('A=D=0')+' 保持不变。<br>'+m("F=A'D'")];
   return [grid(4,bits([0,2,8,10]),[[0,0,1,1,purple],[3,0,1,1,purple],[0,3,1,1,purple],[3,3,1,1,purple]]),
    mark(purple,'同一个圈')+' 跨过上下、左右边界，四角的 0、2、8、10 合成一个四格圈。'+m('A,C')+' 变化，'+m('B=D=0')+'。<br>'+m("F=B'D'")]
  }));
 add('2.6','无关项能把两格圈扩大到四格圈',choices(['利用无关项','按 0 处理'],'无关项取法'),'无关项示例',choose((i,m)=>{
  const cells={...bits([0,2,4]),6:i?0:'×'};
  if(!i)return [grid(2,cells,[[0,0,1,2,purple],[3,0,1,2,purple]]),
   '把第 6 格的无关项当作 1。首尾两列相邻，圈住 0、2、4、6 后只剩 '+m("F=C'")+'。'];
  return [grid(2,cells,[[0,0,1,2,green],[0,0,1,1,purple,8],[3,0,1,1,purple,8]]),
   mark(green,'绿圈')+' 0、4 和'+mark(purple,'紫圈')+' 0、2 分别保留两项。'+m("F=B'C'+A'C'")+'。']
 }));
 add('3.1','同一组电平，两种逻辑约定',
  table(['输入电平','输出电平','正逻辑 $AB→Z$','负逻辑 $AB→Z$'],[
   ['L L','L','00 → 0','11 → 1'],['L H','L','01 → 0','10 → 1'],['H L','L','10 → 0','01 → 1'],['H H','H','11 → 1','00 → 0']]),
  '只有两端都为高电平时输出才高。按正逻辑读作与门 $Z=AB$，按负逻辑读作或门 $Z=A+B$。');

 // 简化 MOS 符号，栅极与沟道之间保留间隙。PMOS 栅极带小圆。
 function transistor(x,y,side,p,label,c){
  const dx=side;
  const pGate=p?`<circle cx="${x+dx*23}" cy="${y}" r="5" fill="white" stroke="${c}" stroke-width="2"/>`:'';
  return ln(`M${x} ${y-42}v24h${11*dx}v36h${-11*dx}v24`,c,2.6)+
   ln(`M${x+dx*17} ${y-19}v38 M${x+dx*(p?28:17)} ${y}H${x+dx*50}`,c)+pGate+
   txt(x+63*dx,y,label,ink,17,'font-weight="bold"')
 }
 const mosButtons='ABCD'.split('').map((l,j)=>`<button type="button" data-mos="${j}">${l}</button>`).join('');
 add('3.2','CMOS 复合门 · 上拉与下拉网络',
  `<div class="sv-choices mos-choices" role="group" aria-label="CMOS 栅极输入">${mosButtons}</div><div class="sv-output"></div>`,
  '改变栅极电平可切换导通支路。',(el,math)=>{
   const input=[1,0,0,1];
   const buttons=[...el.querySelectorAll('[data-mos]')];
   const result=el.querySelector('.sv-result');result.setAttribute('aria-live','polite');
   function draw(){
    const [a,b,c,d]=input,ab=a&&b,cd=c&&d,z=+( !(ab||cd) );
    const off='#a5afc2',up=z?purple:off,down=z?off:green;
    const p=input.map(v=>z&&!v?up:off),n=[ab?green:off,cd?green:off];
    buttons.forEach((btn,i)=>{
     btn.textContent='ABCD'[i]+' = '+input[i];btn.setAttribute('aria-pressed',String(!!input[i]))
    });
    let art=txt(220,15,'VDD',ink,16,'font-weight="bold"')+
      ln('M220 29V45M156 45H284M156 129H284M156 213H284M220 213V231',up,2.6)
      +transistor(156,87,-1,true,'A',p[0])+transistor(284,87,1,true,'B',p[1])
      +transistor(156,171,-1,true,'C',p[2])+transistor(284,171,1,true,'D',p[3])
      +ln('M220 231V249M156 249H284M156 417H284M220 417V433M204 433H236M210 439H230M216 445H224',down,2.6)
      +transistor(156,291,-1,false,'A',n[0])+transistor(156,375,-1,false,'B',n[0])
      +transistor(284,291,1,false,'C',n[1])+transistor(284,375,1,false,'D',n[1])
      +txt(66,118,'PMOS',up,16,'font-weight="bold"')+txt(66,140,'上拉',up)
      +txt(66,322,'NMOS',down,16,'font-weight="bold"')+txt(66,343,'下拉',down)
      +ln('M220 231H364',z?up:down,2.8)+dot(220,231,z?up:down)+chip(391,231,'Z = '+z,z?up:down,z?'#f2f0ff':'#e6f7f3');
    for(const y of [45,213,249,417])art+=dot(220,y,y<231?up:down);
    el.querySelector('.sv-output').innerHTML=svg(440,460,'CMOS 与或非门，PMOS 上拉网络先并后串，NMOS 下拉网络先串后并',art,244);
    const active=z?['AB','CD'].map((s,j)=>s.split('').filter((_,i)=>!input[i+2*j]).join('、')).join(' 和 '):[ab?'A、B':'',cd?'C、D':''].filter(Boolean).join(' 和 ');
    result.innerHTML=mark(z?purple:green,z?'上拉导通':'下拉导通')+'　'+active+' 对应的 '+(z?'PMOS 管接通电源':'NMOS 管接通地线')+'。<br>'+math("Z=(AB+CD)'=("+Number(ab)+'+'+Number(cd)+")'="+z)
   }
   buttons.forEach((btn,i)=>btn.onclick=()=>{input[i]^=1;draw()});draw()
  });
 add('3.3','CMOS 传输门 · 互补控制',
  choices(['接通','断开'],'传输门控制'),'传输门电平',
  choose((i,math)=>{
   const col=i?gray:green;
   const art=ln('M50 124H116V91H166V80H234V91H284V124H350M116 124V157H166V168H234V157H284V124',col,2.7)
    +ln('M166 73H234M200 38V62M166 175H234M200 175V208',ink)
    +`<circle cx="200" cy="67" r="5" stroke="${ink}" fill="white" stroke-width="2"/>`
    +txt(200,21,'EN_L = '+i,ink,16)+txt(200,226,'EN = '+(1-i),ink,16)
    +txt(31,124,'A',ink,19)+txt(369,124,'B',ink,19)+dot(116,124,col)+dot(284,124,col)
    +txt(200,103,'PMOS',col,14)+txt(200,146,'NMOS',col,14);
   return [svg(400,248,'并联的 PMOS 和 NMOS 构成双向传输门',art,238),i?'两个管均截止，A 与 B 断开。悬空端的电平由外部电路决定。':'两个管均导通，A 与 B 双向连通。例如 A 接高电平，B 接高阻输入时，B 为高电平。']
  }));
 add('3.4','74HC 驱动 74HCT · 电平余量',
  table(['状态','前级输出极限','后级输入门限','噪声容限'],[
    ['高电平','4.4 V','2.0 V','2.4 V'],['低电平','0.1 V','0.8 V','0.7 V']]),
  '高态 $V_{NH}=4.4-2.0=2.4$ V，低态 $V_{NL}=0.8-0.1=0.7$ V。低态能容许的扰动更小。');
 add('3.5','74AHC 驱动 74HC · 直流扇出',
  table(['状态','输出电流限值','每路输入电流','可接路数'],[
   ['高电平','−50 μA','1 μA','50'],['低电平','50 μA','−1 μA','50']]),
  '按电流比的绝对值计算，两种电平下均能驱动 50 路。反向用 74HC 驱动 74AHC 时，输出电流限值的绝对值变为 20 μA，扇出降为 20。');
 {
  const x=t=>78+t*15;
  const times=[0,4,8,11,16,20,24,28];
  let art=txt(40,54,'输入',ink,16)+txt(40,164,'输出',ink,16);
  times.forEach(t=>{
   art+=(t?ln(`M${x(t)} 18V220`,'#dfe5f3',1.2,'stroke-dasharray="4 4"'):'')+txt(x(t),238,t,gray,14)
  });
  art+=ln('M78 220H506',gray,1.3)+txt(292,263,'时间 / ns',ink,14)
    +'<path class="wave-left" d="M78 28V80"/><path class="wave-zero" d="M78 80H498"/><path class="wave-left" d="M78 138V190"/><path class="wave-zero" d="M78 190H498"/>';
  for(const [start,end,name] of [[4,11,'pHL'],[16,20,'pLH']]){
   const a=x(start),b=x(end);
   art+=ln(`M${a} 80V127M${b} 118V138`,orange,1.45,'stroke-dasharray="3 3"')
     +ln(`M${a} 116H${b}M${a+5} 112l-5 4 5 4M${b-5} 112l5 4 -5 4`,orange,1.7)
     +txt((a+b)/2,99,`t<tspan dy="4" font-size="12">${name}</tspan><tspan dy="-4"> = ${end-start}</tspan>`,orange,15)
  }
  art+=ln(`M78 80H${x(4)}V28H${x(16)}V80H498`,purple,3.2)
    +ln(`M78 138H${x(11)}V190H${x(20)}V138H498`,green,3.2);
  add('3.6','反相器 · 输入边沿与输出延迟',svg(532,282,'反相器延迟波形，输入在 4 ns 上升、16 ns 下降，输出在 11 ns 下降、20 ns 上升',art,392),
   '输入在 4 ns 上升，输出在 11 ns 下降，$t_{pHL}=11-4=7$ ns。输入在 16 ns 下降，输出在 20 ns 上升，$t_{pLH}=20-16=4$ ns。')
 }
})();
