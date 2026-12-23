(()=>{
 'use strict';
 const figures=new Map();
 function add(id,title,body,caption='',init){
  if(figures.has(id))throw new Error('重复的知识点图例 '+id);
  figures.set(id,{title,body,caption,init})
 }
 const cell=(tag,x)=>`<${tag}>${x}</${tag}>`;
 function table(head,rows){
  return `<div class="sv-scroll sv-table" tabindex="0"><table><thead><tr>${head.map(v=>cell('th',v)).join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>cell('td',v)).join('')+'</tr>').join('')}</tbody></table></div>`
 }
 function svg(w,h,label,inside,min=w*.75){
  return `<div class="sv-scroll sv-diagram" tabindex="0"><svg role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" style="min-width:${min}px;max-width:${w}px" viewBox="0 0 ${w} ${h}" text-anchor="middle" dominant-baseline="middle" font-size="15" fill="#263655">${inside}</svg></div>`
 }
 function render(key,math){
  const v=figures.get(key);if(!v)return '';
  const compose=text=>text.replace(/\$([^$]+)\$/g,(_,f)=>math(f));
  return `<figure class="study-example" data-example="${key}" aria-labelledby="figure-title-${key}">
    <figcaption id="figure-title-${key}">${compose(v.title)}</figcaption>
    <div class="sv-body">${compose(v.body)}</div>
    ${v.caption?'<div class="sv-result">'+compose(v.caption)+'</div>':''}
  </figure>`
 }
 function mount(root,_,math){
  for(const el of root.querySelectorAll('.study-example[data-example]')){
    figures.get(el.dataset.example)?.init?.(el,math);
    for(const table of el.querySelectorAll('table'))table.setAttribute('aria-labelledby',el.getAttribute('aria-labelledby'))
  }
 }
 window.StudyVisuals=Object.freeze({add,table,svg,render,mount})
})();
