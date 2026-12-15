/* The two editable sets and the result labels describe the same six faces. */
(()=>{'use strict';
const pairs={
 evenodd:{a:[2,4,6],b:[1,3,5],name:'Even and odd'},
 evenhigh:{a:[2,4,6],b:[4,5,6],name:'Even and at least 4'},
 lowhigh:{a:[1,2],b:[5,6],name:'At most 2 and at least 5'},
 loweven:{a:[1,2],b:[2,4,6],name:'At most 2 and even'}
};
const labels={a:'A only',b:'B only',both:'Both',neither:'Neither'};
function install(root){
 if(root.dataset.enhanced==='true')return;
 const buttons=[...root.querySelectorAll('[data-disjoint25-choice]')];
 const faces=[...root.querySelectorAll('[data-disjoint25-face]')];
 const status=root.querySelector('[data-disjoint25-status]');
 const set=root.querySelector('[data-disjoint25-set]');
 const prob=root.querySelector('[data-disjoint25-p]');
 const answer=root.querySelector('[data-disjoint25-answer]');
 const complements=root.querySelector('[data-disjoint25-complements]');
 const inputs={a:[],b:[]};
 for(const group of ['a','b']){
  const holder=root.querySelector('[data-edit25="'+group+'"]');
  for(let v=1;v<=6;v++){
   const label=document.createElement('label');
   const box=document.createElement('input');
   box.type='checkbox';
   box.value=String(v);
   box.addEventListener('change',()=>draw('custom'));
   label.append(box,String(v));
   holder.append(label);
   inputs[group].push(box);
  }
 }
 function draw(key){
  const preset=pairs[key];
  if(key!=='custom'){
   for(const group of ['a','b'])for(const box of inputs[group]){
    box.checked=Boolean(preset && preset[group].includes(Number(box.value)));
   }
  }
  const both=[],neither=[];
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.disjoint25Choice===key)));
  faces.forEach(f=>{
   const v=Number(f.dataset.disjoint25Face);
   const a=inputs.a[v-1].checked,b=inputs.b[v-1].checked;
   const role=!key?'none':a&&b?'both':a?'a':b?'b':'neither';
   if(role==='both')both.push(v);
   if(role==='neither')neither.push(v);
   f.dataset.member=role;
   const tag=document.createElement('small');
   tag.textContent=labels[role]||'';
   f.replaceChildren(String(v),tag);
   f.setAttribute('aria-label','Face '+v+', '+(labels[role]||'no pair selected'));
  });
  set.textContent=key?(both.length?'{'+both.join(', ')+'}':'∅'):'—';
  prob.textContent=key?both.length+'/6':'—';
  answer.textContent=key?(both.length===0?'Yes':'No'):'—';
  complements.textContent=key?(!both.length&&!neither.length?'Yes':'No'):'—';
  if(!key){
   status.textContent='No pair selected. Choose a pair to classify the overlap.';
   return;
  }
  const reason=both.length?'The sets overlap on '+both.join(', ')+'.':
    'The events are disjoint. '+(neither.length?'They leave out '+neither.join(', ')+'.':'Every face belongs to exactly one set.');
  status.textContent=(preset?preset.name:'Your sets')+'. '+reason+' Joint probability '+prob.textContent+'. Complements? '+complements.textContent+'.';
 }
 buttons.forEach(b=>b.addEventListener('click',()=>draw(b.dataset.disjoint25Choice)));
 root.querySelector('[data-disjoint25-reset]').addEventListener('click',()=>draw(null));
 root.dataset.enhanced='true';draw(null);
}
function init(){document.querySelectorAll('[data-disjoint25]').forEach(install);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
