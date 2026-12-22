/* 触发器与中规模时序器件。端口名遵循曾洁、李会勇第 5、6 章。
   电平为 0、1、null。寄存器内部总是按 [QA,QB,QC,QD] 存储。
   引脚号按 16 脚封装，参照原书图 6-10、6-11、6-18 和 TI 数据手册
   https://www.ti.com/lit/ds/symlink/sn74ls163a.pdf
   https://www.ti.com/lit/ds/symlink/sn74ls194a.pdf */
(()=>{
'use strict';
const inv = a => a == null ? null : 1-a;
const and = (...a) => a.includes(0) ? 0 : a.every(v=>v===1) ? 1 : null;
const xor = (a,b) => a==null || b==null ? null : a^b;
// 控制端未知时仍保留各条可能路径给出的相同位。
const choose = (c,lo,hi) => c===0 ? lo : c===1 ? hi : lo===hi ? lo : null;
const mux = (c,lo,hi) => lo.map((b,i)=>choose(c,b,hi[i]));
const bits = (n=0) => [0,1,2,3].map(i=>(n>>i)&1);
const copy = q => q.slice();
const clear = (clr,q) => mux(clr,[0,0,0,0],q);
const preset = (title,values,init,note) => ({title,values,init,note});
function flip(title,data,defaults,about,pins,tips,examples,step){
  return {
    title, inputs:[...data,'CLK'], outputs:['Q','QN'], low:[], defaults:[...defaults,0],
    clock:data.length, edge:true, page:114, about,
    pins:[...pins,['CLK','有效沿采样，可选上升沿或下降沿。'],['Q、QN','Q 为现态，QN 为反相输出。']],
    tips, examples, initial:n=>[n&1], async:copy, next:(q,v)=>[step(q[0],v)],
    output:q=>[q[0],inv(q[0])]
  };
}
const dff=flip('D 触发器',['D'],[1],
  '每个有效沿把 D 存入 Q，两个有效沿之间保持原值。特征方程为 Q* = D。',
  [['D','数据输入，只在所选时钟边沿被采样。']],
  '同沿触发的 D 触发器共用时钟时，各级同时采样前一级的旧值。每个有效沿，数据只向前移一级。',
  [
    preset('采样与保持',[1,0],0,'第一个有效沿把 1 存入 Q。把 D 改为 0，观察 Q 仍保持 1，直到下一有效沿。'),
    preset('保存低电平',[0,0],1,'初态 Q = 1，第一个有效沿后 Q = 0。试改为下降沿触发，比较 Q 的跳变位置。'),
    preset('接成二分频器',[0,0],0,'另接一根反馈线，把本级 QN 接回 D。连续四个有效沿后，Q 依次为 1、0、1、0。')
  ],
  (q,[d])=>d);
const jkff=flip('J-K 触发器',['J','K'],[1,1],
  '有效沿到来时，JK 为 00 保持、01 复位、10 置位、11 翻转。特征方程为 Q* = JQ′ + K′Q。',
  [['J','现态 Q = 0 时，下一有效沿后 Q 等于 J。'],['K','现态 Q = 1 时，下一有效沿后 Q 等于 K 的反相。']],
  '把 J 和 K 接到同一控制信号，就能用 J-K 触发器实现 T 触发器。参见第 5 章例 7。',
  [
    preset('二分频',[1,1,0],0,'连续四个有效沿后，Q 依次变为 1、0、1、0。输出周期是时钟周期的两倍。'),
    preset('置位后保持',[1,0,0],0,'第一个有效沿置 1。再令 JK = 00，观察后续时钟不再改变 Q。'),
    preset('同步复位',[0,1,0],1,'初态为 1，下一有效沿复位。把 K 改为 0 后，Q 继续保持 0。')
  ],
  (q,[j,k])=>choose(q,j,inv(k)));
const srff=flip('S-R 触发器',['S','R'],[1,0],
  '边沿触发、高电平有效。SR 为 00 保持、10 置位、01 复位。要求 SR ≠ 11，在此约束下 Q* = S + R′Q。',
  [['S','同步置位。S = 1、R = 0 时，下一有效沿后 Q = 1。'],['R','同步复位。S = 0、R = 1 时，下一有效沿后 Q = 0。']],
  'S 和 R 同时为 1 违反约束。若有效沿采到 11，输出记作 ?，再用 10 或 01 采样一次可恢复。',
  [
    preset('事件记忆',[1,0,0],0,'让 S 在有效沿为 1，随后把 S 放回 0。只要 R 保持 0，Q 就一直记住这次事件。'),
    preset('清除记录',[0,1,0],1,'有效沿清零后把 R 放回 0，继续给脉冲，记录仍为 0。'),
    preset('检查禁态',[1,1,0],0,'在有效沿采到 SR = 11，Q 变为 ?。将 R 调为 0，下一有效沿后 Q 恢复为 1。')
  ],
  (q,[s,r])=>choose(s,choose(r,q,0),choose(r,1,null)));
const tff=flip('T 触发器',['T'],[1],
  'T 为 0 时保持，T 为 1 时在有效沿翻转一次。特征方程为 Q* = T ⊕ Q。',
  [['T','翻转使能。每个有效沿只检查一次 T。']],
  '两级共用时钟，低位 T 固定为 1，高位 T 接低位 Q。每当低位原来为 1，高位就翻转一次，可构成模 4 同步加法计数器。',
  [
    preset('二分频',[1,0],0,'比较 CLK 和 Q。Q 在每个有效沿翻转一次，每两个时钟周期回到初态。'),
    preset('计数暂停',[0,0],1,'保持 T = 0 时送脉冲，Q 始终为 1。将 T 切换到 1 后再送脉冲，Q 才开始翻转。')
  ],
  (q,[t])=>xor(q,t));

function plusOne(q){
  let carry=1;
  return q.map(b=>{const result=xor(b,carry);carry=and(carry,b);return result});
}
function counter(direct){
  const kind=direct?'异步':'同步';
  return {
    title:'4 位二进制同步加法计数器（'+kind+'清零）',
    inputs:['A','B','C','D','ENP','ENT','LD','CLR','CLK'],
    outputs:['QA','QB','QC','QD','RCO'], low:['LD','CLR'],
    defaults:[0,0,0,0,1,1,1,1,0], clock:8, edge:false, carry:{input:5,output:4},
    page:141, reference:'https://www.ti.com/product/SN74LS'+(direct?'161A':'163A'),
    about:'按 QD QC QB QA 读数，正常从 0 数到 15 后回到 0。依次优先执行'+kind+'清零、同步置数、使能计数，其余情况保持。',
    pins:[
      ['A～D','3～6 脚，并行置数。A 对应最低位 QA，D 对应最高位 QD。'],
      ['ENP、ENT','7、10 脚，均为 1 才允许加一。ENT 还控制 RCO。'],
      ['LD','9 脚，低有效。清零无效时，LD = 0 使下一上升沿装入 DCBA，与计数使能无关。'],
      ['CLR',direct?'1 脚，低电平立即清零，无需等待时钟。':'1 脚，低电平在下一上升沿清零。'],
      ['CLK','2 脚，上升沿触发。'],
      ['QA～QD','14、13、12、11 脚，位权依次为 1、2、4、8。'],
      ['RCO','15 脚，进位输出。ENT 和四个 Q 都为 1 时输出 1，与 ENP 无关。']
    ],
    tips:direct
      ?'第 6 章例 5 把 QD 和 QB 接入与非门，输出送 CLR。从 0 数到 9 后，1010 立即触发清零，共 10 个稳定状态。'
      :'第 6 章例 4 把 QD 和 QB 接入与非门，输出送 CLR。从 0 开始计数，1010 保持一个时钟周期，下一上升沿才回到 0000，共 11 个状态。',
    examples:[
      preset('进位与回零',[0,0,0,0,1,1,1,1,0],14,'初态为 14。第一个上升沿计至 15，RCO = 1。第二个上升沿回到 0。将 ENP 拉低可暂停计数。'),
      preset(kind+'清零',[0,0,0,0,1,1,1,1,0],10,direct
        ?'初态为 10。暂停时令 CLR = 0，四位会立即变成 0。把 CLR 恢复为 1 后再给脉冲。'
        :'初态为 10。暂停时令 CLR = 0，四位暂时保持不变，到下一上升沿才清零。再将 CLR 恢复为 1。'),
      preset('并行置数',[1,0,1,0,1,1,0,1,0],0,'初始 DCBA = 0101。第一个上升沿装入 5，随后令 LD = 1，继续给脉冲可从 5 开始向上计数。'),
      preset('级联使能',[0,0,0,0,0,1,1,1,0],15,'ENP = 0 时停在 15。改变 ENT，RCO 会立即跟随。级联时可用 RCO 使能高位片，两片共用时钟。'),
      preset('十分频接法',[0,1,1,0,1,1,1,1,0],6,'另加反相器，把 RCO 反相后送 LD。计到 15 后在下一上升沿装入 6。每 10 个时钟周期中，QD 低电平占 2 个，高电平占 8 个。')
    ],
    initial:bits,
    async:direct?(q,v)=>clear(v[7],q):copy,
    next(q,v){
      const counted=mux(and(v[4],v[5]),q,plusOne(q));
      return clear(v[7],mux(v[6],v.slice(0,4),counted));
    },
    output:(q,v)=>[...q,and(v[5],...q)]
  };
}
const shift={
  title:'4 位双向移位寄存器',
  inputs:['A','B','C','D','RIN','LIN','S1','S0','CLR','CLK'],
  outputs:['QA','QB','QC','QD'], low:['CLR'], defaults:[0,0,0,0,1,0,0,1,1,0],
  clock:9, edge:false, page:145, reference:'https://www.ti.com/product/SN74LS194A',
  about:'按 QA QB QC QD 从左到右观察。S1S0 为 00 保持、01 右移、10 左移、11 并行装入。除异步清零外，均在上升沿执行。',
  pins:[
    ['A～D','3～6 脚，S1S0 = 11 时分别装入 QA、QB、QC、QD。'],
    ['RIN','2 脚，右移串行输入。方向为 RIN → QA → QB → QC → QD。'],
    ['LIN','7 脚，左移串行输入。方向为 LIN → QD → QC → QB → QA。'],
    ['S1、S0','10、9 脚，模式选择。先读 S1，再读 S0。'],
    ['CLR','1 脚，异步清零。拉低后所有 Q 立即归零。'],
    ['CLK','11 脚，上升沿触发。各级同时采样移位前的数据。'],
    ['QA～QD','15、14、13、12 脚，四级并行输出。']
  ],
  tips:'第 6 章例 12 用两片组成 8 位寄存器。前片的 QD 接后片的 RIN，后片的 QA 接前片的 LIN，两片共用 CLK、CLR、S1 和 S0。',
  examples:[
    preset('串入并出',[0,0,0,0,1,0,0,1,1,0],0,'在连续四个上升沿前依次把 RIN 设为 1、0、1、1。右移四次后按 QA 到 QD 读作 1101，最新输入在 QA。'),
    preset('并入串出',[1,0,1,1,0,0,1,1,1,0],0,'在第一个上升沿并行装入 1011，再令 S1S0 = 01。装入后先读 QD，随后每个上升沿右移一次，再读三次，共读得 1、1、0、1。'),
    preset('左移补零',[0,0,0,0,0,0,1,0,1,0],13,'按 QA 到 QD，初态为 1011。每个上升沿从 LIN 补 0，依次得到 0110、1100、1000、0000。'),
    preset('四级环形接法',[0,0,0,0,0,0,0,1,1,0],1,'把 QD 接回 RIN。初态 1000，按 QA 到 QD 读作 1000 → 0100 → 0010 → 0001 → 1000。可用四路输出轮流选通。'),
    preset('四级扭环形接法',[0,0,0,0,1,0,0,1,1,0],0,'把 QD 经反相器接回 RIN。由 0000 启动，第四个上升沿后为 1111，第八个上升沿回到 0000，每个输出均实现八分频。')
  ],
  initial:bits,
  async:(q,v)=>clear(v[8],q),
  next(q,v){
    const right=[v[4],q[0],q[1],q[2]];
    const left=[q[1],q[2],q[3],v[5]];
    return clear(v[8],mux(v[6],mux(v[7],q,right),mux(v[7],left,v.slice(0,4))));
  },
  output:copy
};
const all={srff,jkff,dff,tff,'74X163':counter(false),'74X161':counter(true),'74X194':shift};
const format=q=>q.map(b=>b??'?').join('');
for(const chip of Object.values(all)){
  chip.summary=(v,y)=>{
    const q=y?y.slice(0,chip.edge?1:4):chip.async(chip.initial(0),v);
    const next=chip.next(q,v);
    if(chip.edge){
      if(chip===srff&&v[0]===1&&v[1]===1)return 'Q = '+format(q)+'　SR = 11，禁止同时置位与复位';
      return 'Q = '+format(q)+'　下个有效沿 → '+format(next);
    }
    if(chip===shift)return 'QA～QD = '+format(q)+'　下一上升沿 → '+format(next);
    // 161 的译码反馈可在译码条件满足时立即清零。局部求出的加一值未必是全电路的稳定状态。
    const present=format(q.slice().reverse());
    const number=present.includes('?')?'':'（'+parseInt(present,2)+'）';
    return 'QD～QA = '+present+number+'　RCO = '+(chip.output(q,v)[4]??'?');
  };
}
window.SEQ=all;
})();
