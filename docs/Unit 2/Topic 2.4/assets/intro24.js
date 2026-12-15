/* Offline six-sided-die event and complement explorer; no tracking or storage. */
(()=>{"use strict";
const events={even:{name:"even",f:[2,4,6]},high:{name:"greater than 4",f:[5,6]},prime:{name:"prime",f:[2,3,5]},notone:{name:"not 1",f:[2,3,4,5,6]}};
function install(root){
 if(root.dataset.enhanced==="true")return;
 const buttons=[...root.querySelectorAll("[data-prob24-choice]")];
 const faces=[...root.querySelectorAll("[data-prob24-face]")];
 const status=root.querySelector("[data-prob24-status]");
 const count=root.querySelector("[data-prob24-count]");
 const p=root.querySelector("[data-prob24-p]");
 const pc=root.querySelector("[data-prob24-pc]");
 function display(key){
  const e=key?events[key]:null;
  buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.prob24Choice===key)));
  faces.forEach(f=>{
   const hit=!!e && e.f.includes(Number(f.dataset.prob24Face));
   f.classList.toggle("favorable",hit);
   const label=document.createElement("small");
   label.textContent=e?(hit?"In":"Out"):"";
   f.replaceChildren(f.dataset.prob24Face,label);
  });
  count.textContent=e?String(e.f.length):"—";
  p.textContent=e?e.f.length+"/6":"—";
  pc.textContent=e?(6-e.f.length)+"/6":"—";
  const other=e?[1,2,3,4,5,6].filter(v=>!e.f.includes(v)):[];
  status.textContent=e?"For "+e.name+", the event includes "+e.f.join(", ")+" ("+p.textContent+"). Its complement includes "+other.join(", ")+" ("+pc.textContent+").":"No event selected. Predict the probability, then choose an event.";
 }
 buttons.forEach(b=>b.addEventListener("click",()=>display(b.dataset.prob24Choice)));
 root.querySelector("[data-prob24-reset]").addEventListener("click",()=>display(null));
 root.dataset.enhanced="true";display(null);
}
function installSums(root){
 if(root.dataset.enhanced==="true")return;
 const rule=root.querySelector("[data-sums24-rule]");
 const target=root.querySelector("[data-sums24-target]");
 const cells=[...root.querySelectorAll("[data-sum]")];
 const status=root.querySelector("[data-sums24-status]");
 function show(){
  const k=Number(target.value);
  let count=0;
  cells.forEach(cell=>{
   const sum=Number(cell.dataset.sum);
   const hit=rule.value==="eq"?sum===k:rule.value==="ge"?sum>=k:sum<=k;
   count+=Number(hit);
   cell.dataset.hit=String(hit);
   cell.setAttribute("aria-label",sum+", "+(hit?"included":"excluded"));
  });
  status.textContent=rule.selectedOptions[0].text+" "+k+" occurs in "+count+" of 36 ordered pairs. Event probability "+count+"/36. Complement probability "+(36-count)+"/36.";
 }
 [rule,target].forEach(s=>s.addEventListener("change",show));
 root.querySelector("[data-sums24-reset]").addEventListener("click",()=>{
  rule.value="eq";
  target.value="7";
  show();
 });
 root.dataset.enhanced="true";
 show();
}
function start(){
 document.querySelectorAll("[data-prob24]").forEach(install);
 document.querySelectorAll("[data-sums24]").forEach(installSums);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
