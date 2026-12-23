/* 功能判题。本文件只操作独立快照，界面的示波记录和正在编辑的接线不参与测试。 */
(()=>{
 'use strict';
 const clone=g=>JSON.parse(JSON.stringify(g)),port=k=>k.split(':').map(Number),key=n=>n.id+':0';
 const asBits=(num,n)=>Array.from({length:n},(_,i)=>Math.floor(num/2**(n-i-1))%2);
 const display=v=>v.map(x=>x??'?').join('')||'—';
 function candidates(g){
   const taken=new Set(g.links.map(l=>l.b+':'+(-l.i-1)));
   const inputs=[],outputs=[],pins=[];
   for(const n of g.nodes){
    const s=Sim.spec(n.t);
    if(n.t==='in')inputs.push(key(n));
    if(n.t==='out')outputs.push(key(n));
    else s.outputs.forEach((_,i)=>outputs.push(n.id+':'+i));
    if(n.t!=='out')s.inputs.forEach((_,i)=>{
      const k=n.id+':'+(-i-1);
      if(s.clock!==i&&!taken.has(k))pins.push(k)
    })
   }
   return {inputs:inputs.concat(pins),outputs}
 }
 function auto(g,r,labels={}){
   const bag=candidates(g),index=new Map(g.nodes.map(n=>[n.id,n]));
   const title=n=>n.tag||labels[n.id]||'';
   const norm=a=>a.toUpperCase().replace(/[₀-₉]/g,m=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(m)).replace(/[′_·\s]/g,'');
   const pins=k=>{
     const [id,o]=port(k),n=index.get(id),s=Sim.spec(n.t);
     return o<0?s.inputs[-1-o]:s.outputs[o]
   };
   function find(role,t,ports){
     const selected=new Set(),result=ports.map(()=>''),main=g.nodes.filter(n=>n.t===t);
     const reserve=(i,k)=>{selected.add(k);result[i]=k};
     const fill=(list,matches,unique=false)=>{
      ports.forEach(({name},i)=>{
       if(result[i])return;
       const found=list.filter(k=>!selected.has(k)&&matches(k,norm(name)));
       if(found.length&&(!unique||found.length===1))reserve(i,found[0])
      })
     };
     const direct=main.map(key),byName=(k,name)=>norm(title(index.get(port(k)[0])))===name;
     fill(direct,byName);
     fill(direct,()=>true);
     const spare=bag[role].filter(k=>!['in','out','clk','low','high'].includes(index.get(port(k)[0]).t));
     if(role==='outputs')fill(spare,(k,name)=>port(k)[1]===0&&byName(k,name),true);
     if(role==='outputs'){
      const observed=(g.probes||[]).filter(k=>spare.includes(k));
      if(observed.length===result.filter(x=>!x).length)fill(observed,()=>true)
     }
     fill(spare,(k,name)=>norm(pins(k))===name,true);
     if(role==='outputs'){
      const watched=(g.probes||[]).filter(k=>spare.includes(k));
      fill(watched,()=>true);
      const final=spare.filter(k=>!g.links.some(l=>l.a+':'+(l.o??0)===k));
      if(final.filter(k=>!selected.has(k)).length===result.filter(x=>!x).length)fill(final,()=>true)
     }
     return result
   }
   return {inputs:find('inputs','in',r.inputs),outputs:find('outputs','out',r.outputs)}
 }
 function clean(g,r,bind){
    const bag=candidates(g),res={};
    for(const k of ['inputs','outputs']){
     const allowed=new Set(bag[k]);
     res[k]=r[k].map((p,i)=>allowed.has(bind?.[k]?.[i])?bind[k][i]:'')
    }
    return res
 }
 function problem(g,r,b){
    const binding=clean(g,r,b),used=new Set(),missing=[];
    for(const role of ['inputs','outputs'])for(const [i,k] of binding[role].entries()){
      if(!k){missing.push(r[role][i].name);continue}
      if(role==='inputs'){
       if(used.has(k))return '输入 '+r[role][i].name+' 与其他输入共用了驱动端。请给每个独立变量选择不同的开关或空闲输入脚。';
       used.add(k)
      }
    }
    if(missing.length)return '请先指定 '+missing.slice(0,6).join('、')+(missing.length>6?' 等 '+missing.length+' 个端口':'')+' 的对应节点。';
    if(r.clk&&!g.nodes.some(n=>n.t==='clk'))return '这道题需要时钟。请在时序元件中加入时钟并接到电路。';
    return ''
 }
 function machine(source,b){
   const g=clone(source),index=new Map(g.nodes.map(n=>[n.id,n]));
   const inputs=b.inputs.map(k=>{
     const [id,i]=port(k),n=index.get(id);
     if(i<0)n.set??=Sim.spec(n.t).defaults.slice();
     return i<0?v=>n.set[-1-i]=v:v=>n.v=v
   });
   const outputs=b.outputs.map(port),clks=g.nodes.filter(n=>n.t==='clk'),e=Sim.create(g);
   if(e.invalid||e.loop)throw Error(e.error);
   const drive=bits=>inputs.forEach((put,i)=>put(bits[i]));
   const clock=v=>{for(const n of clks)n.v=v};
   const observe=v=>outputs.map(([id,o])=>v[id]?.[o]??null);
   return {e,g,b,drive,clock,observe,read:()=>observe(e.values)}
 }
 // 只沿所选输出回溯，忽略板上独立练习及多路器件的无关通道。
 function dependencies(g,b){
    const plan=Sim.compile(g),need=new Set(b.outputs),tasks=new Set();
    for(let k=plan.order.length-1;k>=0;k--){
      const task=plan.order[k],{z,outs,ins}=task;
      if(!outs.some(o=>need.has(z.id+':'+o)))continue;
      tasks.add(task);
      for(const i of ins){const w=z.source[i];if(w)need.add(w.a+':'+w.o)}
    }
    return {order:plan.order.filter(t=>tasks.has(t)),memory:plan.regs.some(z=>z.s.outputs.some((s,o)=>need.has(z.id+':'+o)))}
 }
 // 大输入组合题按同一变量序构造约简有序二叉决策图。0、1、2 是低、高、未定三个终端。
 // 芯片仍由 Sim 的分组计划和 calc 真值函数给出，避免维护两套逻辑定义。
 const limit=Symbol('预算');
 function* equivalent(r,a,b){
   const m=r.inputs.length,order=Array.from({length:m},(_,i)=>i);
   if(r.inputs[0]?.name.match(/^[AX]\d+$/)&&r.inputs[m/2]?.name.match(/^[BY]\d+$/)){
     order.sort((i,j)=>i%(m/2)-j%(m/2)||i-j)
   }
   const unique=new Map(),cache=new Map(),v=[m,m,m],lo=[0,1,2],hi=[0,1,2],unknown=[false,false,true];
   let cost=0;
   function node(x,l,h){
     if(l===h)return l;
     const k=(x*65536+l)*65536+h;
     let id=unique.get(k);
     if(id===undefined){
       if(v.length>=48000)throw limit;
       id=v.length;unique.set(k,id);v.push(x);lo.push(l);hi.push(h);unknown.push(unknown[l]||unknown[h])
     }
     return id
   }
   function ite(c,t,f){
     if(++cost>750000)throw limit;
     if(c===1||t===f)return t;
     if(!c)return f;
     if(t===1&&!f)return c;
     const k=(c*65536+t)*65536+f;
     let val=cache.get(k);
     if(val===undefined){
       if(cache.size>=96000)throw limit;
       const j=Math.min(v[c],v[t],v[f]);
       const leaf=arr=>ite(v[c]===j?arr[c]:c,v[t]===j?arr[t]:t,v[f]===j?arr[f]:f);
       val=node(j,leaf(lo),leaf(hi));cache.set(k,val)
     }
     return val
   }
   const variables=r.inputs.map((p,i)=>node(order.indexOf(i),0,1));
   function* lift({g,b}){
     const plan=dependencies(g,b),values={},drive=new Map(b.inputs.map((k,i)=>[k,variables[i]]));
     if(plan.memory)throw limit;
     for(const n of g.nodes)values[n.id]=[];
     for(const {z,ins,outs} of plan.order){
       const {n,s,id}=z,vals=values[id];
       if(!s.inputs.length){
        vals[0]=drive.get(key(n))??(n.t==='high'?1:n.t==='low'?0:n.t==='clk'?0:n.v);continue
       }
       const args=(n.set||s.defaults).slice(),test=[];
       for(const i of ins){
         const w=z.source[i],x=w?values[w.a][w.o]:drive.get(id+':'+(-1-i));
         if(x==null)continue;
         if(x<3)args[i]=x===2?null:x;
         else{if(unknown[x])throw limit;test.push([i,x])}
       }
       function loop(k){
         if(k===test.length){
            const row=s.calc(args,n);return outs.map(o=>row[o]??2)
         }
         const [i,x]=test[k];
         args[i]=0;const a=loop(k+1);
         args[i]=1;const b=loop(k+1);
         return a.map((f,j)=>ite(x,b[j],f))
       }
       const row=loop(0);
       outs.forEach((o,i)=>{vals[o]=row[i]});
       yield
     }
     return b.outputs.map(k=>{const [id,o]=port(k);return values[id][o]})
   }
   const A=yield* lift(a),B=yield* lift(b);
   for(const [i,x] of A.entries()){
     if(unknown[x])throw limit;
     let y=B[i],j=x;
     if(j===y)continue;
     const bits=Array(m).fill(0);
     while(v[j]<m||v[y]<m){
       const level=Math.min(v[j],v[y]),branch=(id,bit)=>v[id]===level?(bit?hi:lo)[id]:id;
       const bit=+(branch(j,0)===branch(y,0));bits[order[level]]=bit;
       j=branch(j,bit);y=branch(y,bit)
     }
     return bits
   }
   return null
 }
 function patterns(r){
   // 题设序列优先。每段重置输入和寄存器，固定种子使反例可复现。
   const m=r.inputs.length,n=Math.min(4096,Math.max(1,r.cycles)),fill=(count,fn)=>Array.from({length:count},(_,j)=>fn(j));
   const sets=r.sequences.map((list,i)=>['指定序列 '+(i+1),list]);
   if(!m)return sets.concat([['连续脉冲',fill(n,()=>[])]]);
   const defaults=r.inputs.map(p=>r.graph.nodes.find(k=>k.id===p.id).v);
   let seed=858;
   sets.push(['起始输入',fill(n,()=>defaults)],['全低',fill(n,()=>Array(m).fill(0))],
    ['全高',fill(n,()=>Array(m).fill(1))],['逐组切换',fill(Math.max(n,Math.min(2**m,256)),j=>asBits(j,m))],
    ['交替翻转',fill(Math.max(n,2*m),j=>fill(m,i=>+(i===Math.floor(j/2)%m)^(j%2)))],
    ['混合输入',fill(Math.max(96,n),()=>fill(m,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>31)))]);
   const rising=fill(Math.max(32,m*4),j=>fill(m,i=>+(i===Math.floor(j/2)%m)^(j%2)));
   sets.push(['高电平换数',rising,rising.map(row=>row.map(x=>1-x))]);
   return sets
 }
 function* probe(r,g,binding){
    const a=machine(r.graph,Reference.bind(r)),b=machine(g,binding);
    const pair=[a,b],m=r.inputs.length;
    let count=0;
    function compare(bits,stage,expect=a.read(),actual=b.read()){
      if(expect.some(x=>x==null))throw Error('参考电路在本组输入出现未定值，本次未计分。');
      if(expect.some((x,i)=>x!==actual[i]))return {status:'wrong',count,bits,expect,actual,stage,why:b.e.error}
    }
    if(!r.clk){
     const total=2**m;
     // 不允许用固定初态冒充组合输出。完全不在观察路径上的多余器件不参与检查。
     if(dependencies(g,binding).memory)throw Error('组合题的观测路径含存储元件。仅靠固定初态无法证明组合功能，请检查所选输出或改用组合逻辑。');
     function test(bits){
       if(r.care&&!r.care(bits))return;
       for(const x of pair){x.drive(bits);x.clock(0)}
       count++;
       return compare(bits,'组合输出',a.observe(a.e.evaluate()),b.observe(b.e.evaluate()))
     }
     if(m>12&&!r.care){
       try{
         const witness=yield* equivalent(r,a,b);
         if(!witness)return {status:'pass',method:'bdd',count:total};
         const mismatch=test(witness);
         if(mismatch)return {...mismatch,method:'bdd'};
       }catch(e){if(e!==limit)throw e}
       count=0
     }
     const exhaustive=m<=12,n=exhaustive?total:1024+2*m+2;
     let seed=858;
     for(let j=0;j<n;j++){
       const bits=exhaustive?asBits(j,m):j<2?Array(m).fill(j):Array.from({length:m},(_,i)=>j<2*m+2?+(i===Math.floor((j-2)/2))^(j%2):((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>31));
       const fail=test(bits);if(fail)return {...fail,method:exhaustive?'all':'sample'};
       if((j&7)===0)yield (j+1)+' / '+n+' 组'
     }
     if(!count)throw Error('没有可检查的有效输入。');
     return {status:exhaustive?'pass':'sample',method:exhaustive?'all':'sample',count,total}
    }
    const tests=patterns(r);
    for(const [index,[name,list,high]] of tests.entries()){
      if(!list.length||list.length>4096)throw Error('测试序列长度异常。');
      const history=[];
      for(let i=0;i<list.length;i++){
       const bits=list[i];
       if(bits.length!==m||bits.some(x=>x!==0&&x!==1))throw Error('序列中存在非法输入。');
       for(const x of pair){x.drive(bits);if(!i)x.e.reset();else x.e.update()}
       for(const phase of high?[0,1,3,2]:[0,1,2]){
         const data=high&&phase>=2?high[i]:bits;
         if(phase)for(const x of pair){if(phase===3)x.drive(data);else x.clock(phase===1?1:0);x.e.update()}
         // 每个测试向量占一个时钟周期。换数本身不消耗时钟沿。
         const beat=2*i+(phase===3?1:phase);
         const stage=phase===0?(i?'低电平换数后':'初态'):phase===1?'上升沿后':phase===3?'高电平换数后':'下降沿后';
         const expect=a.read(),actual=b.read(),fail=compare(data,stage,expect,actual);
         if(phase||!i||fail){
           if(history.length>=9)history.shift();
           history.push({beat,stage,bits:data,expect,actual})
         }
         if(fail)return {...fail,method:'seq',index,name,beat,phase,list:list.slice(0,i+1),high:high?.slice(0,i+(phase>=2?1:0)),history}
         if(b.e.error.includes('反馈'))throw Error(b.e.error);
       }
       count++;
       yield '第 '+(index+1)+' / '+tests.length+' 段 · '+(i+1)+' CLK'
      }
    }
    return {status:'pass',method:'seq',count,series:tests.map(([name,list])=>[name,list.length])}
 }
 async function check(r,g,binding,options={}){
   try{
    const invalid=problem(g,r,binding);if(invalid)return {status:'ports',why:invalid};
    const it=probe(r,g,binding);
    const start=performance.now();let tick=start;
    while(true){
      if(options.cancelled?.())return {status:'cancel'};
      const x=it.next();if(x.done)return x.value;
      const now=performance.now();
      if(now-start>20000)throw Error('判题达到运行时间上限，已停止。可精简冗余元件或断开未用的反馈后再试。');
      if(now-tick>=12){
        options.progress?.(x.value||'正在比较布尔函数');
        await new Promise(resolve=>setTimeout(resolve,0));tick=performance.now()
      }
    }
   }catch(error){return {status:'error',why:String(error.message||'电路暂时无法判定，请检查端口与接线。')}}
 }
 function replay(g,b,e,fail,mark){
   const nodes=new Map(g.nodes.map(n=>[n.id,n])),clks=g.nodes.filter(n=>n.t==='clk');
   const write=bits=>b.inputs.forEach((k,i)=>{
    const [id,j]=port(k),n=nodes.get(id);
    if(j<0){n.set??=Sim.spec(n.t).defaults.slice();n.set[-j-1]=bits[i]}
    else n.v=bits[i]
   });
   if(fail.method!=='seq'){write(fail.bits);e.reset();mark('反例 '+display(fail.bits),false);return}
   for(let i=0;i<fail.list.length;i++){
    write(fail.list[i]);if(!i)e.reset();else e.update();
    mark(i?'低电平换数':'初态',false);
    const steps=i===fail.list.length-1?(fail.phase===3?1:fail.phase):2;
    for(let j=1;j<=steps;j++){
      clks.forEach(n=>n.v=j===1?1:0);e.update();mark(j===1?'↑':'↓',true);
      if(j===1&&fail.high?.[i]){write(fail.high[i]);e.update();mark('高电平换数',false)}
    }
   }
 }
 window.Grader={check,replay,auto,candidates,problem,clean,display,patterns};
})();

;
/* 题目端口采用逻辑名。选择器每次只为正在修改的一位生成候选列表。 */
(()=>{
 'use strict';
 const esc=t=>String(t??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
 const bits=Grader.display,num=n=>n.toLocaleString('en-US');
 const names=list=>list.map(p=>p.name).join(' ')||'—';
 const pairs=(ports,v)=>ports.map(({name},i)=>esc(name)+'='+(v[i]??'?')).join('　')||'无外部数据输入';
 const button=(act,txt,icon)=>`<button type="button" data-judge="${act}">${icon?ic(icon,15):''}${txt}</button>`;
 function mount(root,r,bridge){
   let gen=0,busy=false,b,active=0,alias=new Map();
   const ports=['inputs','outputs'].flatMap(role=>r[role].map(({name},i)=>({name,role,i})));
   const $=s=>root.querySelector(s);
   const mode=r.clk?'逐沿检查':r.inputs.length>12?'函数等价':'穷举输入';
   const toolbar=$('.qp-buttons');
   toolbar.insertAdjacentHTML('beforeend',(bridge.detach?button('detach','移除目标'):'')+button('ports','判题端口')+button('check','自动判题','check')+button('ref','载入参考接线','circuit'));
   $('[data-judge=ref]').title='替换当前画布，可用 Ctrl+Z 撤销';
   const area=document.createElement('div');area.className='jg';
   area.innerHTML=`<div class="jg-line"><b>${mode}</b><span class="jg-summary"></span><button type="button" data-judge="info" aria-expanded="false">判题范围 ${ic('down',13)}</button><button type="button" data-judge="pins" aria-expanded="false">接线表 ${ic('down',13)}</button></div>
    <div class="jg-values" hidden></div><div class="jg-pins" hidden></div>
    <div class="jg-info" hidden><strong>${esc(r.note)}</strong>
     <div>${r.clk?'每段从低电平开始。CLK 按触发沿编号，分别检查换数、上升沿和下降沿后的输出。':r.inputs.length>12?'用约简有序二叉决策图比较全部组合，超出资源上限则改用抽样。':'逐组检查稳态输出。'+(r.care?'跳过本题的无关输入。':'')} 按实际电平判题，不检查器件型号、门数和延迟。</div></div>
    <div class="jg-out" role="status" hidden></div>
    <div class="jg-ports" hidden></div>`;
   root.append(area);
   const panel=$('.jg-ports'),summary=$('.jg-summary'),out=$('.jg-out'),run=$('[data-judge=check]'),toggle=$('[data-judge=ports]');
   const graph=()=>bridge.graph(),labels=()=>bridge.labels();
   const label=k=>bridge.label(k)||'未指定';
   function summaryText(){
     const short=(k,n)=>r[k].length>n?r[k].length+' 位':names(r[k]);
     const lack=[...b.inputs,...b.outputs].filter(x=>!x).length;
     summary.innerHTML=`<span>输入 <code>${esc(r.clk?(r.inputs.length?short('inputs',6)+' + CLK':'CLK'):short('inputs',6))}</code></span><span class="jg-arrow">→</span><span>输出 <code>${esc(short('outputs',8))}</code></span>${lack?' <em>'+lack+' 位待指定</em>':''}`;
     summary.title='输入 '+names(r.inputs)+(r.clk?' + CLK':'')+' → 输出 '+names(r.outputs);
     alias=new Map();
     for(const {role,i,name} of ports){
       const k=b[role][i];
       if(!k||label(k)===name)continue;
       alias.set(k,(alias.has(k)?alias.get(k)+' / ':'')+name)
     }
   }
   const wireBox=$('.jg-pins');
   let partId=0;
   // 端口有位序且允许扇出，不能用去重的节点集合拼题目输出。
   const levels=$('.jg-values');
   function display(read,time){
     const vector=ks=>ks.map(k=>k?(read(k)??'?'):'?').join('');
     const input=vector(b.inputs),output=vector(b.outputs);
     const text=(input?'输入 '+input+'  →  ':'')+'输出 '+output;
     const live=time==null?text:'回看'+time+'　'+text;
     levels.hidden=!b.outputs.some(Boolean);
     if(levels.textContent!==live)levels.textContent=live;
     return text
   }
   function connections(){
     const g=graph(),parts=g.nodes.filter(n=>Sim.spec(n.t).inputs.length);
     if(!parts.length){wireBox.textContent='暂无带输入脚的元件。';return}
     const n=parts.find(item=>item.id===partId)||parts[0],d=Sim.spec(n.t);
     partId=n.id;
     const choices=parts.map(m=>{
       const s=Sim.spec(m.t),name=labels()[m.id];
       return `<option value="${m.id}" ${m.id===partId?'selected':''}>${esc(name+(name.includes(m.t)?'':' · '+(m.t.startsWith('74')?m.t:s.title)))} (#${m.id})</option>`
     }).join('');
     const rows=d.inputs.map((pin,i)=>{
      const l=g.links.find(w=>w.b===n.id&&w.i===i),key=l?l.a+':'+(l.o??0):n.id+':'+(-1-i);
      const value=n.set?.[i]===undefined?d.defaults[i]:n.set[i];
      const fixed=value==null?'悬空 ?':'预设 '+value;
      const source=l?label(key):fixed,drive=b.inputs.indexOf(key);
      const role=drive<0?'':' · '+r.inputs[drive].name;
      return `<button type="button" data-wire="${l?g.links.indexOf(l):-1}" title="${l?'定位导线':'定位元件'}"><b>${esc(pin)}</b><i>←</i>${esc(source+(role&&r.inputs[drive].name!==source?role:''))}</button>`
     });
     const desc=d.initial?' · 初态 '+(n.t==='74X194'?(n.init??0).toString(2).padStart(4,'0').split('').reverse().join(''):(n.init??0).toString(2).padStart(d.edge?1:4,'0'))+' · '+(n.edge==='fall'?'下降沿':'上升沿'):'';
     wireBox.innerHTML=`<div class="jg-bar"><strong>当前接线</strong><select aria-label="查看元件接线">${choices}</select>${button('find','定位元件')}${button('nextPart','下一个')}<span>${esc(d.title+desc)}</span>${button('pins','收起')}</div><div class="jg-routes">${rows.join('')}</div><small>输入脚 ← 信号源${b.outputs.some(Boolean)?'　｜　'+r.outputs.map((p,i)=>'<span class="jg-wire-out">'+esc(p.name+' ← '+(b.outputs[i]?label(b.outputs[i]):'未指定'))+'</span>').join(' '):''}</small>`
   }
   wireBox.onchange=e=>{partId=Number(e.target.value);connections()};
   function invalidate(){
     gen++;busy=false;out.replaceChildren();out.hidden=true;out.onclick=null;
     run.innerHTML=ic('check',15)+'自动判题';run.removeAttribute('aria-busy')
   }
   function refresh(){
     invalidate();const g=graph();
     if(g.binding)g.binding=Grader.clean(g,r,g.binding);
     b=g.binding||Grader.auto(g,r,labels());
     summaryText();if(!panel.hidden)editor();if(!wireBox.hidden)connections()
   }
   function editor(){
     const g=graph(),p=ports[active],k=b[p.role][p.i],opts=Grader.candidates(g)[p.role];
     const links=ports.map(({name,role,i},j)=>{
       const value=b[role][i];
       return (i?'':'<b>'+(role==='inputs'?'输入':'输出')+'</b>')+`<button type="button" data-map="${j}" aria-pressed="${j===active}" class="${value?'':'empty'}"><strong>${esc(name)}</strong><span>${esc(label(value))}</span></button>`
     });
     const text=opt=>{
       const n=g.nodes.find(n=>n.id===Number(opt.split(':')[0]));
       const type=({in:'开关',out:'灯',clk:'时钟'})[n.t]||(n.t.startsWith('74')?n.t:'');
       return (type?type+'  ':'')+label(opt)+'  (#'+n.id+')'
     };
     const list=opts.map(opt=>`<option value="${esc(opt)}" ${k===opt?'selected':''}>${esc(text(opt))}</option>`).join('');
     panel.innerHTML=`<div class="jg-bar"><strong>端口对应</strong><span>输入选开关或空闲输入脚，输出选指示灯或信号源。${r.clk?'时钟统一驱动。':''}</span>
       ${button('guess','重新匹配')}${button('blank','仅放置题目端口')}${button('ports','收起')}</div>
       <div class="jg-map">${links.join('')}</div>
       <div class="jg-bar jg-edit"><label>${p.role==='inputs'?'输入':'输出'} <b>${esc(p.name)}</b><select aria-label="为 ${esc(p.name)} 选择画布节点"><option value="">请选择节点</option>${list}</select></label>${k?button('locate','定位元件'):''}
       ${ports.length>1?button('next','下一位'):''}<small>${g.binding?'已保存对应关系':'当前为自动匹配，请核对位序'}</small></div>`;
     panel.querySelector('[data-judge=blank]').title='替换为带完整开关和输出灯的空画布，可撤销';
     const wrap=$('.jg-map'),el=$('[data-map="'+active+'"]');wrap.scrollTop=el.offsetTop-wrap.clientHeight/2
   }
   function open(show){
     toggle.setAttribute('aria-expanded',String(show));panel.hidden=!show;
     if(show)editor();else panel.replaceChildren()
   }
   function message(state,title,body){
     out.className='jg-out '+state;
     out.innerHTML=`<div class="jg-result">${ic(state==='pass'?'check':state==='pending'?'wave':'light',17)}<strong>${esc(title)}</strong><span>${body}</span></div>`;
     out.hidden=false
   }
   function render(result){
     const x=result;
     if(x.status==='ports'||x.status==='error'){
       message('warning',x.status==='ports'?'需设置端口':'暂时无法判定',esc(x.why));
       if(x.status==='ports'){
         active=Math.max(0,ports.findIndex(({role,i})=>!b[role][i]));open(true)
       }
       return
     }
     if(x.status==='pass'){
       const text=x.method==='seq'?x.series.length+' 段序列，共 '+num(x.count)+' CLK。':
        x.method==='bdd'?'布尔函数等价，覆盖全部 '+num(x.count)+' 组输入。':
        '已穷举 '+num(x.count)+' 组'+(r.care?'有效':'')+'输入，'+r.outputs.length+' 位输出全部吻合。'+(x.total>x.count?'跳过 '+num(x.total-x.count)+' 组无关输入。':'');
       message('pass',x.method==='seq'?'序列测试通过':'判题通过',text);
       if(x.series)out.insertAdjacentHTML('beforeend','<details><summary>查看分段测试</summary>'+x.series.map(([name,n])=>esc(name)+' '+n+' CLK').join('　·　')+'</details>');
       return
     }
     if(x.status==='sample'){message('warning','抽样未发现差异','已检查 '+num(x.count)+' 组输入。完整检查超出资源上限，抽样结果不能证明等价。');return}
     const seq=x.method==='seq';
     const diffs=r.outputs.flatMap((p,i)=>x.actual[i]===x.expect[i]?[]:[esc(p.name)+' 应为 <b>'+x.expect[i]+'</b>，实测 <b>'+(x.actual[i]??'?')+'</b>']);
     const fall=seq&&Sim.clockAxes(graph())[0]?.fall;
     const trigger=beat=>Math.floor((beat+(fall?0:1))/2);
     const heading=seq?'第 '+(x.index+1)+' 段 · '+x.name+' · '+trigger(x.beat)+' CLK · '+x.stage:'输入 '+bits(x.bits);
     message('wrong','未通过',esc(heading));
     const details=seq?`<details><summary>查看出错前的波形数据和完整输入序列</summary><div class="jg-scroll"><table><thead><tr><th>CLK 序号</th><th>采样点</th><th>输入</th><th>期望</th><th>实测</th></tr></thead><tbody>${x.history.map(s=>`<tr><td>${trigger(s.beat)}</td><td>${s.stage}</td><td>${bits(s.bits)}</td><td>${bits(s.expect)}</td><td>${bits(s.actual)}</td></tr>`).join('')}</tbody></table></div>
       <div>${r.inputs.length?'复位后，输入按 '+esc(names(r.inputs))+' 排列，空格分隔时钟周期，箭头表示高电平时换数。<code>'+x.list.map((v,i)=>bits(v)+(x.high?.[i]?'→'+bits(x.high[i]):'')).join(' ')+'</code>':'本段无数据输入，复位后连续驱动时钟。'}</div></details>`:'';
     out.insertAdjacentHTML('beforeend',`<div class="jg-diff"><div><strong>${diffs.join('　·　')}</strong>
      <div>${pairs(r.inputs,x.bits)}　｜　输出位序 <code>${esc(names(r.outputs))}</code>　期望 <code>${bits(x.expect)}</code>　实测 <code>${bits(x.actual)}</code></div>
      ${x.why?esc(x.why):x.actual.includes(null)?'问号表示电平未定，请检查悬空输入、指示灯连线和触发器状态。':''}</div>
      ${button('replay',seq?'回放到出错处':'在画布复现','step')}</div>${details}`);
     $('[data-judge=replay]').onclick=()=>{if(!bridge.locked())bridge.replay(b,x)}
   }
   async function check(){
     if(busy){invalidate();return}
     bridge.stop();invalidate();
     busy=true;const id=gen;
     run.textContent='停止判题';run.setAttribute('aria-busy','true');
     message('pending','正在判题','校验输出');
     const x=await Grader.check(r,graph(),b,{cancelled:()=>gen!==id,progress:s=>{if(id===gen)out.querySelector('span').textContent=s}});
     if(gen!==id)return;
     invalidate();render(x)
   }
   const listener=ev=>{
     if(bridge.locked())return;
     const el=ev.target.closest('button');if(!el)return;
     if(el.dataset.wire!=null){bridge.locate(partId,+el.dataset.wire);return}
     if(el.dataset.map!=null){active=+el.dataset.map;editor();return}
     switch(el.dataset.judge){
       case 'pins':{
         wireBox.hidden=!wireBox.hidden;
         $('[data-judge=pins]').setAttribute('aria-expanded',String(!wireBox.hidden));
         if(!wireBox.hidden)connections();else wireBox.replaceChildren();break
       }
       case 'nextPart':{
         const a=wireBox.querySelector('select');
         a.selectedIndex=(a.selectedIndex+1)%a.options.length;partId=Number(a.value);connections();break
       }
       case 'find':bridge.locate(partId);break;
       case 'info':{const a=$('.jg-info');a.hidden=!a.hidden;el.setAttribute('aria-expanded',String(!a.hidden));break}
       case 'ports':open(panel.hidden);break;
       case 'guess':bridge.assign(null);break;
       case 'next':active=(active+1)%ports.length;editor();break;
       case 'check':check();break;
       case 'ref':open(false);bridge.load(JSON.parse(JSON.stringify(r.graph)),true);break;
       case 'blank':open(false);bridge.load(Reference.terminals(r),false);break;
       case 'detach':bridge.detach?.();break;
       case 'locate':{const p=ports[active];bridge.locate(+b[p.role][p.i].split(':')[0]);break}
     }
   };
   root.addEventListener('click',listener);
   panel.onchange=ev=>{
     if(!ev.target.matches('select')||bridge.locked())return;
     const p=ports[active],next={inputs:b.inputs.slice(),outputs:b.outputs.slice()};
     next[p.role][p.i]=ev.target.value;bridge.assign(next)
   };
   return {refresh,invalidate,display,ports:()=>({binding:b,outputs:r.outputs}),pins(){if(!wireBox.hidden)connections()},alias:k=>alias.get(k),destroy(){invalidate();root.removeEventListener('click',listener);panel.onchange=null}}
 }
 Grader.mount=mount
})();
