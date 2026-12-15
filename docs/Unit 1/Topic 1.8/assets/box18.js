/* Topic 1.8: accessible, deterministic, browser-local stepwise boxplot. */
(function () {
"use strict";
const scenarios={
  typical:[5,8,10,12,12,14,15,16,18],
  extreme:[5,8,10,12,12,14,15,16,50],
  left:[1,32,33,34,35,36,37,38,39],
  bimodal:[5,6,6,7,7,7,20,20,21,21,22,22],
  pairA:[5,7,9,11,13,15,17,19,21,23,25],
  pairB:[5,9,9,9,9,15,21,21,21,21,25]
};
const NS="http://www.w3.org/2000/svg",fmt=x=>Number(x.toFixed(2)).toString();
const precise=v=>Number(v.toPrecision(14)).toString();
document.querySelectorAll("[data-box18]").forEach(root=>{
 const scenario=root.querySelector("[data-box18-scenario]");
 const style=root.querySelector("[data-box18-style]");
 const input=root.querySelector("[data-box18-values]");
 const status=root.querySelector("[data-box18-step]");
 const description=root.querySelector("[data-box18-explanation]");
 const chart=root.querySelector("[data-box18-chart]");
 const row=root.querySelector("[data-box18-row]");
 let values=[...scenarios.typical],step=0,previous="typical";
 function make(tag,attributes={},text) {
   const el=document.createElementNS(NS,tag);
   Object.entries(attributes).forEach(([key,value])=>el.setAttribute(key,String(value)));
   if(text!==undefined)el.textContent=String(text);
   return el;
 }
 function render() {
   const s=computeBoxplot(values),a=s.sorted,mean=a.reduce((u,v)=>u+v,0)/a.length;
   const modified=style.value==="modified";
   const wLeft=modified?s.good[0]:a[0], wRight=modified?s.good.at(-1):a.at(-1);
   Object.entries({min:a[0],q1:s.q1,q3:s.q3,median:s.m,mean,iqr:s.delta,whiskerRight:wRight,flagged:s.flagged.length,step}).forEach(([k,v])=>root.dataset[k]=fmt(v));
   const vals=[precise(a[0]),s.q1,s.m,s.q3,precise(a.at(-1)),mean,s.delta,precise(s.low)+", "+precise(s.high),precise(wLeft)+", "+precise(wRight)];
   const names=["Minimum","First quartile","Median","Third quartile","Maximum","Mean","IQR","Outlier fences","Whisker endpoints"];
   [...row.children].forEach((td,i)=>{td.textContent=fmtOrText(vals[i]);td.setAttribute("aria-label",names[i]+": "+td.textContent+" minutes");});
   const scale=x=>35+x*11;
   // Stack nearby dots in the first available row. Preserve horizontal position.
   function stack(times,spacing){
    const rows=[];
    return times.map(v=>{
     let row=0;
     while(rows[row]!==undefined && scale(v)-rows[row]<spacing)row++;
     rows[row]=scale(v);
     return {v,row};
    });
   }
   const dots=stack(a,11), maxRow=Math.max(...dots.map(d=>d.row));
   const pitch=maxRow>=6?10:13;
   const extra=Math.max(0,maxRow*pitch-60);
   const marks=modified && step===4?stack(s.flagged,15):[];
   const space=Math.max(0,...marks.map(m=>m.row*15-15));
   const frame=make("svg",{viewBox:"0 0 740 "+(258+extra+space),role:"img","aria-label":a.length+" journeys in minutes, listed in ascending order. "+a.join(", ")+". Construction step "+(step+1)+" of 5."});
   frame.append(make("title",{},"Observed journeys and boxplot construction"));
   frame.append(make("text",{x:35,y:22,fill:"#29465c","font-size":14},"One dot per trip. Nearby times stack."));
   const svg=make("g",{transform:"translate(0 "+extra+")"});
   frame.append(svg);
   const axis=make("g",{transform:"translate(0 "+space+")"});
   svg.append(axis);
   for(let v=0;v<=60;v+=10){
     const x=scale(v);
     axis.append(make("line",{x1:x,x2:x,y1:209,y2:216,stroke:"#3b5066"}));
     axis.append(make("text",{x,y:232,"text-anchor":"middle",fill:"#29465c","font-size":13},v));
   }
   axis.append(make("line",{x1:scale(0),x2:scale(60),y1:209,y2:209,stroke:"#3b5066","stroke-width":2}));
   axis.append(make("text",{x:365,y:253,"text-anchor":"middle",fill:"#29465c","font-size":13},"One-way journey time (minutes)"));
   dots.forEach(({v,row})=>{
     svg.append(make("circle",{cx:scale(v),cy:96-row*pitch,r:pitch===10?4:5,fill:"#267db5",stroke:"#0c3d66","stroke-width":1}));
   });
   function pairLabels(lo,hi,left,right,y){
     const close=scale(hi)-scale(lo)<46;
     const items=lo===hi?[[lo,left+" = "+right,"middle"]]:[[lo,left,close?"end":"middle"],[hi,right,close?"start":"middle"]];
     for(const [v,label,anchor] of items){
       const dx=anchor==="middle"?0:anchor==="end"?-2:2;
       svg.append(make("text",{x:lo===hi?Math.max(58,Math.min(682,scale(v))):scale(v)+dx,y,"text-anchor":anchor,"font-size":13,fill:"#29465c"},label));
     }
   }
   if(step>=1){
     pairLabels(a[0],a.at(-1),"min","max",119);
   }
   if(step>=2){
     svg.append(make("rect",{x:scale(s.q1),y:145,width:scale(s.q3)-scale(s.q1),height:39,fill:"#bce2e6",stroke:"#116a79","stroke-width":2}));
     if(s.delta===0)svg.append(make("line",{x1:scale(s.q1),x2:scale(s.q1),y1:145,y2:184,stroke:"#116a79","stroke-width":2}));
     pairLabels(s.q1,s.q3,"Q1","Q3",140);
   }
   if(step>=3){
     svg.append(make("line",{x1:scale(s.m),x2:scale(s.m),y1:143,y2:186,stroke:"#d04d21","stroke-width":4}));
     svg.append(make("text",{x:scale(s.m),y:200+space,"text-anchor":"middle","font-size":12,fill:"#a33618"},"median"));
   }
   if(step>=4){
     for(const [x1,x2] of [[wLeft,s.q1],[s.q3,wRight]]){
       svg.append(make("line",{x1:scale(x1),x2:scale(x2),y1:164,y2:164,stroke:"#145f69","stroke-width":3}));
       svg.append(make("line",{x1:scale(x1),x2:scale(x1),y1:155,y2:173,stroke:"#145f69","stroke-width":3}));
     }
     for(const {v,row} of marks){
       svg.append(make("circle",{cx:scale(v),cy:164+row*15,r:6,fill:"#d04d21",stroke:"#84270d","stroke-width":2}));
     }
   }
   chart.replaceChildren(frame);
   const flags=s.flagged.length?s.flagged.length+" flagged "+(s.flagged.length===1?"trip":"trips")+" ("+s.flagged.join(", ")+" minutes). Each orange dot marks one trip.":"No values lie outside the fences.";
   const texts=[
     "Count the dots. Which two values will be the minimum and maximum?",
     "Locate the actual minimum and maximum. These remain in the five-number summary even when there is an outlier.",
     "Draw the middle-half box from Q1 = "+fmt(s.q1)+" to Q3 = "+fmt(s.q3)+" minutes. Its width is the IQR = "+fmt(s.delta)+".",
     "Mark the median at "+fmt(s.m)+" minutes. "+(fmt(s.m)===fmt(mean)?"The mean and median agree to the displayed precision.":"The sample mean is "+fmt(mean)+" minutes.")+" Where should the whiskers stop?",
     "Whiskers end at "+precise(wLeft)+" and "+precise(wRight)+" minutes. "+(modified?flags:"Unmodified whiskers extend to the observed extremes.")
   ];
   status.textContent="Step "+(step+1)+" of 5 · "+(modified?"Modified":"Unmodified")+" boxplot";
   description.textContent=texts[step];
   const back=root.querySelector('[data-box18-action="previous"]');
   const forward=root.querySelector('[data-box18-action="next"]');
   if(step===0 && document.activeElement===back)forward.focus();
   if(step===4 && document.activeElement===forward)back.focus();
   back.disabled=step===0;
   forward.disabled=step===4;
 }
 function fmtOrText(v){return typeof v==="number"?fmt(v):v;}
 function reset(which="typical"){
   if(!which.startsWith("pair")||!previous.startsWith("pair"))step=0;
   previous=which;
   values=[...scenarios[which]];input.value=values.join(", ");render();
 }
 scenario.addEventListener("change",()=>reset(scenario.value));
 style.addEventListener("change",render);
 root.querySelector('[data-box18-action="next"]').addEventListener("click",()=>{step=Math.min(4,step+1);render();});
 root.querySelector('[data-box18-action="previous"]').addEventListener("click",()=>{step=Math.max(0,step-1);render();});
 root.querySelector('[data-box18-action="reset"]').addEventListener("click",()=>{
   scenario.value="typical";style.value="modified";reset();
 });
 root.querySelector('[data-box18-action="apply"]').addEventListener("click",()=>{
   const parts=input.value.split(",").map(v=>v.trim());
   const numbers=parts.map(Number);
   if(parts.length<3||parts.length>40||parts.some(v=>v==="")||numbers.some(v=>!Number.isFinite(v)||v<0||v>60)){
     status.textContent="Invalid entry. Supply 3–40 numerical measurements between 0 and 60 minutes.";return;
   }
   scenario.value=previous="custom";
   values=numbers;step=0;render();
 });
 render();
});
}());
