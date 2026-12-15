/* The table supplies its own numerators and denominators. */
(()=>{'use strict';
function install(root){
 if(root.dataset.enhanced==='true')return;
 const buttons=[...root.querySelectorAll('[data-condition26-choice]')];
 const cells=[...root.querySelectorAll('[data-condition26-cell]')];
 const totals=[...root.querySelectorAll('[data-condition26-total]')];
 const status=root.querySelector('[data-condition26-status]');
 const group=root.querySelector('[data-condition26-group]');
 const count=root.querySelector('[data-condition26-count]');
 const answer=root.querySelector('[data-condition26-answer]');
 function show(button){
  const condition=button?.dataset.condition26Base,target=button?.dataset.target26;
  const label=s=>s[0].toUpperCase()+s.slice(1);
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
  let num,den;
  cells.forEach(c=>{
   const tags=c.dataset.condition26Cell.split('-');
   const included=tags.includes(condition),hit=included&&tags.includes(target);
   c.classList.toggle('condition26-selected',included);
   c.classList.toggle('condition26-intersection',hit);
   if(hit)num=Number(c.textContent);
  });
  totals.forEach(t=>{
   const selected=t.dataset.condition26Total===condition;
   t.classList.toggle('condition26-denominator',selected);
   if(selected)den=Number(t.textContent);
  });
  group.textContent=button?label(condition)+' ('+den+' orders)':'—';
  count.textContent=button?String(num):'—';
  answer.textContent=button?(den?num+'/'+den:'Undefined'):'—';
  status.textContent=button?'Among the '+den+' '+condition+' orders, '+num+' also satisfy “'+label(target)+'”. Probability '+answer.textContent+'.':'No question selected. Choose a condition to update the denominator.';
 }
 buttons.forEach(b=>b.addEventListener('click',()=>show(b)));
 root.querySelector('[data-condition26-reset]').addEventListener('click',()=>show(null));
 root.dataset.enhanced='true';show(null);
}
function tree(root){
 if(root.dataset.enhanced==='true')return;
 const rule=root.querySelector('[data-tree26-rule]');
 const event=root.querySelector('[data-tree26-event]');
 const selected={mixed:['rb','br'],rr:['rr'],bb:['bb'],second:['rr','br'],all:['rr','rb','br','bb']};
 const bag={r:3,b:2};
 function show(){
  const keep=rule.value==='keep',size=keep?4:5;
  const paths=selected[event.value],fractions=[];
  let total=0;
  root.querySelector('[data-tree26-model]').textContent=(keep?'Without replacement':'With replacement')+' · '+event.selectedOptions[0].text;
  root.querySelectorAll('[data-path26]').forEach(row=>{
   const path=row.dataset.path26;
   const second=bag[path[1]]-Number(keep&&path[0]===path[1]);
   const num=bag[path[0]]*second,den=5*size;
   row.querySelector('span').textContent=second+'/'+size;
   row.querySelector('strong').replaceChildren(path.toUpperCase(),document.createElement('br'),num+'/'+den);
   row.classList.toggle('tree26-match',paths.includes(path));
   if(paths.includes(path)){total+=num;fractions.push(num+'/'+den);}
  });
  root.querySelector('[data-tree26-status]').textContent=
   paths.map(p=>p.toUpperCase()).join(' and ')+(paths.length===1?' qualifies. ':' qualify. ')+
   fractions.join(' + ')+(paths.length===1?'':' = '+total+'/'+(5*size))+' = '+(total/(5*size)).toFixed(2)+'.';
 }
 rule.addEventListener('change',show);
 event.addEventListener('change',show);
 root.querySelector('[data-tree26-reset]').addEventListener('click',()=>{
  rule.value='keep';event.value='mixed';show();
 });
 root.dataset.enhanced='true';show();
}
function start(){
 document.querySelectorAll('[data-condition26]').forEach(install);
 document.querySelectorAll('[data-tree26]').forEach(tree);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
