/* Topic 1.9: accessible linked comparisons and standardized-score explorer. */
(function(){
"use strict";
const M=window.COMPARE19_MATH;
if(!M)return;
const NS="http://www.w3.org/2000/svg";
const fmt=(n,d=2)=>Number(n).toFixed(d);
const node=(tag,attrs={},content)=>{
 const el=document.createElementNS(NS,tag);
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
 if(content!==undefined)el.textContent=String(content);
 return el;
};
const palette=["#075c83","#b44f1e"],light=["#b6e2f3","#fbd8bc"];
const xcoord=v=>65+(v/45)*690;
function line(svg,x1,y1,x2,y2,color="#304b5e",w=1){
 svg.append(node("line",{x1,y1,x2,y2,stroke:color,"stroke-width":w}));
}
function text(svg,x,y,value,attrs={}){
 svg.append(node("text",{x,y,fill:"#203a50","font-size":14,...attrs},value));
}
function plotDot(svg,stat,y,idx){
 const stack=new Map();
 for(const value of stat.sorted){
  const n=stack.get(value)||0;stack.set(value,n+1);
  const dot=node("circle",{cx:xcoord(value),cy:y-n*14,r:5.5,fill:palette[idx],stroke:"#173e51","stroke-width":1});
  dot.append(node("title",{},fmt(value,0)+" minutes"));
  svg.append(dot);
 }
}
function plotBox(svg,stat,y,idx){
 const start=stat.leftWhisker,end=stat.rightWhisker;
 line(svg,xcoord(start),y,xcoord(end),y,palette[idx],3);
 for(const v of [start,end])line(svg,xcoord(v),y-12,xcoord(v),y+12,palette[idx],3);
 svg.append(node("rect",{x:xcoord(stat.q1),y:y-22,width:Math.max(1,xcoord(stat.q3)-xcoord(stat.q1)),height:44,fill:light[idx],stroke:palette[idx],"stroke-width":2}));
 line(svg,xcoord(stat.median),y-22,xcoord(stat.median),y+22,"#192f3b",4);
 stat.outliers.forEach(v=>svg.append(node("circle",{cx:xcoord(v),cy:y,r:7,fill:"#fff",stroke:"#a32334","stroke-width":3})));
}
function plotHist(svg,stat,y,idx){
 const counts=M.frequencies(stat.sorted);
 const height=8;
 for(const tick of [0,4,8,12]){
   const py=y-tick*height;
   line(svg,65,py,755,py,tick===0?"#304b5e":"#c6d8e1",tick===0?2:1);
   text(svg,55,py+5,tick,{"text-anchor":"end","font-size":14});
 }
 line(svg,65,y,65,y-12*height);
 counts.forEach((count,i)=>{
   const x=xcoord(i*5),w=xcoord(5)-xcoord(0);
   if(count>0){
     svg.append(node("rect",{x,y:y-count*height,width:w,height:count*height,fill:light[idx],stroke:palette[idx],"stroke-width":2}));
     text(svg,x+w/2,y-count*height-6,count,{"text-anchor":"middle","font-size":16,"font-weight":"bold"});
   }
 });
 text(svg,750,y-102,"Route "+(idx===0?"A":"B")+" · number of trips",{"text-anchor":"end","font-size":15,"font-weight":"bold"});
}
document.querySelectorAll("[data-compare19]").forEach(root=>{
 const select=root.querySelector("[data-compare19-scenario]"),mode=root.querySelector("[data-compare19-mode]");
 const largest=root.querySelector("[data-compare19-largest]"),chart=root.querySelector("[data-compare19-chart]");
 const message=root.querySelector("[data-compare19-message]"),interpret=root.querySelector("[data-compare19-interpret]");
 let a=[...M.scenarios.original.a],b=[...M.scenarios.original.b];
 function render(){
  const x=M.summary(a),y=M.summary(b);
  for(const [key,v] of Object.entries({meanA:x.mean,meanB:y.mean,medianA:x.median,medianB:y.median,sdA:x.sd,sdB:y.sd,iqrA:x.iqr,iqrB:y.iqr,outliersB:y.outliers.length})){root.dataset[key]=fmt(v,3);}
  for(const [id,s] of [["a",x],["b",y]]){
   const row=root.querySelector('[data-compare19-row="'+id+'"]');
   [...row.querySelectorAll("td")].forEach((td,i)=>{td.textContent=[s.n,fmt(s.mean),fmt(s.median),fmt(s.iqr),fmt(s.sd),fmt(s.range),s.outliers.length][i];});
  }
  const display=mode.value;
  const types={dot:"dotplots",hist:"frequency histograms",box:"modified boxplots"};
  const graph=node("svg",{viewBox:"0 0 800 360",role:"img","aria-label":"Route A and Route B "+types[display]+" on a common journey-time axis. Numerical comparison and data follow."});
  graph.append(node("title",{},"Two route distributions, common numerical scale"));
  root.querySelector("[data-compare19-guide]").textContent={
    hist:"Each bar counts trips in a five-minute interval. A trip at a boundary goes in the bin to its right, except that 45 is included in the last bin.",
    box:"Whiskers stop at actual observations. Open circles mark times outside the 1.5-IQR fences.",
    dot:"Each dot represents one trip. Dots at the same time stack vertically."
  }[display];
  text(graph,65,24,"Compare one-way journey times (minutes)",{"font-size":18,"font-weight":"bold"});
  for(const v of [0,5,10,15,20,25,30,35,40,45]){
   const px=xcoord(v);
   line(graph,px,46,px,306,"#d5e1e7",1);
   line(graph,px,305,px,312,"#3b5364",2);
   text(graph,px,332,v,{"text-anchor":"middle","font-size":12});
  }
  line(graph,65,306,755,306,"#354d5c",2);
  text(graph,410,348,"One-way journey time (minutes)",{"text-anchor":"middle","font-size":14});
  for(const [i,stat] of [[0,x],[1,y]]){
    const baseline=i===0?151:277;
    const group=i===0?"A":"B";
    if(display!=="hist")text(graph,12,baseline-47,"Route "+group,{"font-weight":"bold","font-size":15});
    if(display==="dot")plotDot(graph,stat,baseline,i);
    else if(display==="box")plotBox(graph,stat,baseline,i);
    else plotHist(graph,stat,baseline,i);
    const details={
      dot:"trips in minutes — "+stat.sorted.join(", "),
      box:"whiskers at "+stat.leftWhisker+" and "+stat.rightWhisker+" minutes. Q1, median and Q3 are "+[stat.q1,stat.median,stat.q3].join(", ")+" minutes. Flagged times — "+(stat.outliers.join(", ")||"none"),
      hist:"counts by interval in minutes — "+M.frequencies(stat.sorted).map((n,k)=>"["+5*k+", "+5*(k+1)+(k===8?"]":")")+" "+n).join(" · ")
    };
    root.querySelector('[data-compare19-values="'+group.toLowerCase()+'"]').textContent="Route "+group+" "+details[display]+".";
  }
  chart.replaceChildren(graph);
  const diff=x.median-y.median;
  const center=diff===0?"The median trip times match.":"Route A’s median trip is "+fmt(Math.abs(diff))+" minutes "+(diff>0?"longer":"shorter")+" than Route B’s.";
  const spread=x.iqr===y.iqr?"Both IQRs are "+x.iqr+" minutes.":"Route "+(x.iqr>y.iqr?"A":"B")+" has the larger IQR ("+Math.max(x.iqr,y.iqr)+" versus "+Math.min(x.iqr,y.iqr)+" minutes).";
  const flags=y.outliers.length?"Route B has a flagged time of "+y.outliers.join(", ")+" minutes.":"All Route B times lie within the IQR fences.";
  interpret.textContent=[center,spread,flags].join(" ");
  root.dataset.mode=display;
 }
 function fromScenario(){
  const set=M.scenarios[select.value];a=[...set.a];b=[...set.b];largest.value=Math.max(...b);message.textContent="Showing "+select.options[select.selectedIndex].text+".";render();
 }
 select.addEventListener("change",fromScenario);
 mode.addEventListener("change",()=>{render();message.textContent="Graph type switched; numerical observations and common axis are unchanged.";});
 root.querySelector('[data-compare19-action="apply"]').addEventListener("click",()=>{
  if(!largest.value.trim()){message.textContent="Enter a nonnegative journey time between 0 and 45 minutes.";return;}
  const v=Number(largest.value);
  if(!Number.isInteger(v)||v<0||v>45){message.textContent="Enter a whole number between 0 and 45 minutes.";return;}
  b=[...M.scenarios[select.value].b];
  const initial=Math.max(...b);
  b[b.indexOf(initial)]=v;
  render();message.textContent="Only the selected scenario’s "+initial+"-minute trip was replaced. Its new time is "+v+" minutes.";
 });
 root.querySelector('[data-compare19-action="reset"]').addEventListener("click",()=>{
  select.value="original";mode.value="dot";fromScenario();message.textContent="Original datasets, dotplots and summaries restored.";
 });
 fromScenario();
});
document.querySelectorAll("[data-z19]").forEach(root=>{
 const defaults={muA:70,sdA:8,xA:86,muB:80,sdB:10,xB:90};
 const get=k=>root.querySelector('[data-z19-key="'+k+'"]');
 const status=root.querySelector("[data-z19-status]"),figure=root.querySelector("[data-z19-figure]"),result=root.querySelector("[data-z19-result]");
 function invalid(reason){
   root.dataset.valid="false";
   delete root.dataset.zA;
   delete root.dataset.zB;
   status.textContent=reason;
   figure.replaceChildren();
   result.textContent="";
 }
 function calculate(){
   const vals={},raw={};for(const k of Object.keys(defaults)){
     const s=get(k).value.trim();
     if(!s||!Number.isFinite(Number(s)))return invalid("All six entries must be finite numbers.");
     if(Number(s)===0 && /[1-9]/.test(s.split(/[eE]/)[0]))return invalid("This entry is too close to zero for the plot. Rescale the measurements.");
     raw[k]=s;
     vals[k]=Number(s);
   }
   if(vals.sdA<=0||vals.sdB<=0)return invalid("Each standard deviation must be greater than zero. A z-score is undefined when SD = 0.");
   const za=M.zScore(vals.xA,vals.muA,vals.sdA),zb=M.zScore(vals.xB,vals.muB,vals.sdB);
   if(!Number.isFinite(za)||!Number.isFinite(zb))return invalid("The result exceeds the available numerical range. Check the scores and standard deviations.");
   const step=Math.max(1,Math.ceil(Math.max(Math.abs(za),Math.abs(zb))/4));
   const scoreText=z=>Math.abs(z)>=10000||Math.abs(z)>0&&Math.abs(z)<.005?z.toExponential(2):fmt(z);
   root.dataset.valid="true";root.dataset.zA=fmt(za,4);root.dataset.zB=fmt(zb,4);
   const order=M.compareZ(raw);
   const verdict=order===0?"The standardized scores are equal.":"Assessment "+(order>0?"A":"B")+" has the higher standardized score.";
   status.textContent="Assessment A has z = "+scoreText(za)+". Assessment B has z = "+scoreText(zb)+". "+verdict;
   result.textContent=order===0?"Both scores have the same signed distance from their respective means in standard deviation units.":scoreText(za)===scoreText(zb)?"The rounded labels match. Compare the two differences from the means divided by the corresponding SDs before rounding.":"The larger z-score lies farther right on the shared scale.";
   const svg=node("svg",{viewBox:"0 0 800 255",role:"img","aria-label":"Standardized positions on a common scale. A has z "+scoreText(za)+", B has z "+scoreText(zb)+"."});
   svg.append(node("title",{},"Standardized position comparison; not a normal distribution curve"));
   text(svg,22,25,"Position in standard deviation units",{"font-size":17,"font-weight":"bold"});
   const xp=z=>400+z/step*82.5;
   for(const [i,score] of [[0,za],[1,zb]]){
    const base=i===0?104:210;
    text(svg,17,base-54,"Assessment "+(i?"B":"A"),{"font-weight":"bold"});
    line(svg,70,base,730,base,"#344e5f",2);
    for(let k=-4;k<=4;k++){
      const px=400+k*82.5, tick=k*step;
      line(svg,px,base-6,px,base+6,"#344e5f");
      text(svg,px,base+23,Math.abs(tick)>=10000?tick.toExponential(2):tick,{"text-anchor":"middle","font-size":13});
    }
    const mark=xp(score);
    line(svg,mark,base-30,mark,base-2,palette[i],3);
    svg.append(node("circle",{cx:mark,cy:base,r:7,fill:palette[i],stroke:"#193547","stroke-width":1}));
    text(svg,Math.max(60,Math.min(730,mark)),base-31,"z = "+scoreText(score),{"text-anchor":"middle","font-size":13,"font-weight":"bold"});
   }
   figure.replaceChildren(svg);
 }
 root.addEventListener("input",()=>invalid("Scores edited. Choose Calculate and compare for the new values."));
 root.querySelector('[data-z19-action="calculate"]').addEventListener("click",calculate);
 root.querySelector('[data-z19-action="reset"]').addEventListener("click",()=>{for(const[k,v]of Object.entries(defaults))get(k).value=v;calculate();});
 calculate();
});
})();
