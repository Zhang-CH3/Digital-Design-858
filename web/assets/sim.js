/* 以引脚为单位的逻辑仿真。0 / 1 为实际电平，null 为未定。
 * 同沿触发的器件先统一读入，再同时更新。门延迟按零处理。
 * 外部时钟由调用者分两次改写电平，使下降沿也能单独触发。
 */
(() => {
  'use strict';
  const ix = n => Array.from({length:n}, (_,i) => i);
  const level = x => x === 0 || x === 1 ? x : null;
  const not = x => x === null ? null : 1 - x;
  const and = (a,b) => a === 0 || b === 0 ? 0 : a === 1 && b === 1 ? 1 : null;
  const or = (a,b) => a === 1 || b === 1 ? 1 : a === 0 && b === 0 ? 0 : null;
  const xor = (a,b) => a === null || b === null ? null : a ^ b;
  const io = (title,pin) => ({title,inputs:[],outputs:[pin],defaults:[]});
  const gate = (title,inputs,op) => ({
    title,inputs,outputs:['Y'],defaults:inputs.map(() => null),calc:args => [op(...args)]
  });
  const basic = {
    in:io('输入开关','Y'), clk:io('时钟','CLK'),
    high:io('恒定高电平','Y'), low:io('恒定低电平','Y'),
    out:{title:'输出指示灯',inputs:['A'],outputs:[],defaults:[null],calc:args => [args[0]]},
    and:gate('与门',['A','B'],and), or:gate('或门',['A','B'],or),
    xor:gate('异或门',['A','B'],xor), not:gate('非门',['A'],not),
    nand:gate('与非门',['A','B'],(a,b) => not(and(a,b))),
    nor:gate('或非门',['A','B'],(a,b) => not(or(a,b))),
    xnor:gate('同或门',['A','B'],(a,b) => not(xor(a,b))),
    buf:gate('缓冲器',['A'],a => a),
    lut4:{
      title:'反馈函数',inputs:['Q₃','Q₂','Q₁','Q₀'],outputs:['F'],defaults:[0,0,0,0],
      calc:(v,n) => [v.includes(null) ? null : ((n.mask ?? 0) >>> v.reduce((a,b) => a*2+b,0)) & 1]
    }
  };
  const types = Object.assign(Object.create(null),basic,window.COMBO,window.SEQ);
  const spec = t => typeof t==='string' ? types[t] : undefined;
  const bounded = (v,max) => Number.isInteger(v) && v>=0 && v<=max;

  // 双路、四路器件的各路可独立级联。逐组确定组合依赖，避免把片内跨路连线误判为自反馈。
  function groups(n,s) {
    switch (n.t) {
      case '74X139':return [
        [[0,1,2,3],[0,1,2]],[[4,5,6,7],[3,4,5]]
      ];
      case '74X153':return [
        [[0],[0,1,2,3,8,9,10]],[[1],[4,5,6,7,8,9,11]]
      ];
      case '74X157':return ix(4).map(i => [[i],[2*i,2*i+1,8,9]]);
      case '74X283':return ix(5).map(i => {
        const positions = ix(Math.min(i+1,4));
        return [[i],[...positions,...positions.map(j => 4+j),8]];
      });
      case '74X148':return [
        [[0,1,2],[1,2,3,4,5,6,7,8]],[[3,4],ix(9)]
      ];
    }
    return [[ix(Math.max(1,s.outputs.length)),ix(s.inputs.length)]];
  }

  function compile(graph) {
    const list=[], index=new Map(), regs=[], tasks=[], order=[];
    let switchCount=0, loop=false;
    // 与画布共用相同规模的上限，先校验再分配计划，避免超大或稀疏数组拖住页面。
    if(!Array.isArray(graph?.nodes) || !Array.isArray(graph.links) ||
       graph.nodes.length>96 || graph.links.length>512) return {invalid:true};
    for(const n of graph.nodes) {
      const s=spec(n?.t);
      if(!s || !bounded(n.id,1e8) || !n.id || index.has(n.id) ||
         (n.v!==undefined && n.v!==level(n.v)) ||
         (n.edge!==undefined && n.edge!=='rise' && n.edge!=='fall') ||
         (n.init!==undefined && !bounded(n.init,s.edge?1:15)) ||
         (n.mask!==undefined && !bounded(n.mask,65535)) ||
         (n.set!==undefined && (!Array.isArray(n.set) || n.set.length>32 ||
            n.set.some(bit=>bit!==level(bit))))) return {invalid:true};
      const z={n,s,id:n.id,source:Array(s.inputs.length).fill(null),owner:[],
               chip:!!window.COMBO?.[n.t],pins:null,result:null};
      index.set(n.id,z);
      list.push(z);
      if(n.t==='in') z.switchIndex=switchCount++;
      const reg=typeof s.initial==='function';
      if(reg) regs.push(z);
      // 寄存器的 Q 是组合网络的源。计数器 RCO 仍需等待当前 ENT。
      const plan=!reg ? groups(n,s) : s.carry ? [[[s.carry.output],[s.carry.input]]] : [];
      for(const [outs,ins] of plan) {
        const task={z,outs,ins,reg,mark:0};
        for(const o of outs)z.owner[o]=task;
        tasks.push(task);
      }
    }
    for(const l of graph.links) {
      const a=index.get(l?.a), b=index.get(l?.b), o=l?.o===undefined?0:l.o, i=l?.i;
      if(!a || !b || !Number.isInteger(o) || o<0 || o>=a.s.outputs.length ||
         !Number.isInteger(i) || i<0 || i>=b.s.inputs.length || b.source[i]) return {invalid:true};
      b.source[i]={a:a.id,o,depends:a.owner[o]};
    }
    function visit(task) {
      if(!task || task.mark===2 || loop)return;
      if(task.mark===1){loop=true;return;}
      task.mark=1;
      for(const i of task.ins)visit(task.z.source[i]?.depends);
      task.mark=2;
      order.push(task);
    }
    for(const task of tasks)visit(task);
    return {invalid:false,loop,list,regs,order};
  }

  function create(graph) {
    const plan=compile(graph);
    const {list=[],regs=[],order=[]}=plan;
    const engine={
      loop:!!plan.loop, invalid:!!plan.invalid, values:{}, inputs:{}, state:{}, error:'',
      update:()=>settle(false), reset:()=>reset(true), evaluate
    };
    if(plan.invalid || plan.loop) {
      engine.error=plan.loop?'组合逻辑形成闭环。请经过触发器或寄存器再反馈。':'元件或引脚连接无效，请检查电路。';
      for(const {id,s} of list) {
        engine.values[id]=Array(Math.max(1,s.outputs.length)).fill(null);
        engine.inputs[id]=Array(s.inputs.length).fill(null);
      }
      engine.update=engine.reset=() => engine;
      engine.evaluate=() => engine.values;
      return engine;
    }

    // 把当前状态看成固定量，仅传播组合信号。新快照不改写上一次的引脚值。
    function propagate(q,bits) {
      const values={},inputs={};
      for(const {n,id,s} of list) {
        inputs[id]=s.inputs.map((_,i)=>level(n.set?.[i] === undefined ? s.defaults?.[i] : n.set[i]));
        values[id]=s.initial ? s.output(q[id],inputs[id]).map(level) :
                   Array(Math.max(1,s.outputs.length)).fill(null);
      }
      function read(z,i) {
        const p=z.source[i];
        if(p)inputs[z.id][i]=values[p.a][p.o];
      }
      for(const {z,ins,outs,reg} of order) {
        const {id,n,s}=z;
        // 多路芯片先读所有已知输入。未就绪的无关通路不会影响本组输出。
        if(z.chip)for(let i=0;i<z.source.length;i++)read(z,i);
        else for(const i of ins)read(z,i);
        const v=inputs[id];
        let result;
        switch(n.t) {
          case 'in': result=[bits==null?n.v:bits[z.switchIndex]];break;
          case 'clk': result=[n.v===undefined?0:n.v];break;
          case 'low': result=[0];break;
          case 'high': result=[1];break;
          default:
            if(z.chip){
              // 各芯片只保留一份输入及结果，分路级联或连续时钟都不积累历史。
              if(!z.pins || v.some((bit,i)=>z.pins[i]!==bit)){
                z.pins=v.slice();
                z.result=s.calc(v,n);
              }
              result=z.result;
            }else result=reg?s.output(q[id],v):s.calc(v,n);
        }
        for(const o of outs) values[id][o]=level(result[o]);
      }
      for(const z of regs)for(let i=0;i<z.source.length;i++)read(z,i);
      return {values,inputs};
    }
    function evaluate(bits) {
      // 真值表只读取当前寄存状态，不引入时钟沿或副作用。
      return propagate(engine.state,bits).values;
    }

    // 每个寄存器至多四位状态及一位时钟。按 1、2、4、8… 轮更新比较基准，
    // 只保留一份快照和各位最后一次改变的轮次，不保存每轮的图或字符串。
    const badSR=new Set(), reference=new Int8Array(regs.length*5);
    const lastChange=new Uint16Array(regs.length*5);
    const limit=Math.max(64,regs.length*4+8);
    let unstable='';
    function reset(forceLow) {
      badSR.clear();
      unstable='';
      if(forceLow)for(const {n} of list)if(n.t==='clk')n.v=0;
      for(const {id,n,s} of regs)engine.state[id]=s.initial(n.init ?? 0).map(level);
      return settle(true);
    }
    function settle(initial) {
      let prev=engine.inputs, q=engine.state;
      engine.error=unstable;
      const publish = snapshot => {
        engine.state=q;
        engine.inputs=snapshot.inputs;
        engine.values=snapshot.values;
        if(!engine.error && badSR.size) engine.error='S-R 触发器在有效沿同时采到 S = R = 1，输出未定。下一有效沿用 10 置位或 01 复位。';
        return engine;
      };
      // 完整脉冲的第二个半拍也要保留振荡提示，复位或重新接线后再运行。
      if(unstable || !regs.length)return publish(propagate(q));
      lastChange.fill(0);
      let checkpoint=0;
      // 每一轮先取所有器件的输入，再统一提交次态。下一轮处理由 Q 变化造成的派生时钟沿和异步清零。
      for(let round=1;;round++) {
        const snapshot=propagate(q);
        let changed=false, repeated=round>1, offset=0;
        const save=(round & (round-1))===0;
        const next={};
        for(const {id,n,s} of regs) {
          const v=snapshot.inputs[id], clk=v[s.clock], old=prev[id]?.[s.clock];
          const active=s.edge && n.edge==='fall'?0:1;
          const edge=!initial && clk===active && old===1-active;
          const r=edge?s.next(q[id],v):s.async(q[id],v);
          next[id]=r;
          if(n.t==='srff' && edge) {
            if(v[0]===1 && v[1]===1)badSR.add(id);
            else if(r[0]!==null)badSR.delete(id);
          }
          for(let i=0;i<r.length;i++){
            if(r[i]!==q[id][i]){
              changed=true;
              lastChange[offset+i]=round;
            }
            const bit=r[i]??-1;
            if(bit!==reference[offset+i])repeated=false;
            if(save)reference[offset+i]=bit;
          }
          const sampled=initial?0:clk??-1;
          if(sampled!==reference[offset+4])repeated=false;
          if(save)reference[offset+4]=sampled;
          offset+=5;
        }
        if(!changed)return publish(snapshot);
        // 若下一状态和时钟上下文同时重复，零时延模型没有稳定解。
        if(repeated || round>=limit) {
          const since=repeated?checkpoint:Math.floor(limit/2);
          regs.forEach(({id},k)=>{
            next[id]=next[id].map((bit,i)=>lastChange[5*k+i]>since?null:bit);
          });
          q=next;
          unstable=repeated?'时钟或异步反馈未稳定。请断开振荡回路，再复位。':
            '反馈超过仿真迭代上限。请检查时钟和异步端接线，再复位。';
          engine.error=unstable;
          return publish(propagate(q));
        }
        if(save)checkpoint=round;
        q=next;prev=snapshot.inputs;
      }
    }
    // 仅编译或打开画布时不修改外部时钟，也不把初始高电平当成一次上升沿。
    return reset(false);
  }
  // 横轴以外部时钟为准。沿缓冲器、反相器追到源头，不把级联 Q 的跳变再算一次。
  function clockAxes(graph) {
    const nodes=new Map(graph.nodes.map(n=>[n.id,n]));
    const wire=new Map(graph.links.map(l=>[l.b+':'+l.i,l.a]));
    const axes=new Map(graph.nodes.filter(n=>n.t==='clk').map(n=>[n.id,{id:n.id,pin:0}]));
    let manual;
    for(const n of graph.nodes){
      const s=spec(n.t);
      if(s.clock==null)continue;
      let fall=!!s.edge&&n.edge==='fall';
      manual??={id:n.id,pin:-1-s.clock,fall};
      let src=nodes.get(wire.get(n.id+':'+s.clock));
      const seen=new Set();
      while(src&&(src.t==='not'||src.t==='buf')&&!seen.has(src.id)){
        seen.add(src.id);
        if(src.t==='not')fall=!fall;
        src=nodes.get(wire.get(src.id+':0'));
      }
      const axis=axes.get(src?.id);
      if(!axis)continue;
      // 同一源同时驱动两种触发沿时，以其上升沿为统一标尺。
      axis.fall=axis.fall===undefined?fall:axis.fall&&fall;
    }
    return axes.size?[...axes.values()]:manual?[manual]:[];
  }
  window.Sim={types,spec,create,compile,clockAxes};
})();
