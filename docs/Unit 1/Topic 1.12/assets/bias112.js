/* Original, deterministic comparison of complete-frame SRS and convenience sampling. */
(function(){
"use strict";
var host=document.querySelector("[data-bias112]");if(!host)return;
var nEl=host.querySelector("[data-b112-n]"),mEl=host.querySelector("[data-b112-method]");
var status=host.querySelector("[data-b112-status]"),lab=host.querySelector("[data-b112-label]");
var bar=host.querySelector("[data-b112-bar]"),detail=host.querySelector("[data-b112-detail]");
var result=host.querySelector("[data-b112-results]"),rows=host.querySelector("[data-b112-rows]");
var single=host.querySelector("[data-b112-single]");
var run=0;
function generator(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function sample(n,method,rand){
if(method==="gate")return {w:n,b:0,mean:10};
var a=Array.from({length:100},function(_,i){return i<40?10:30;});
for(var i=99;i>0;i--){var j=Math.floor(rand()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}
var selected=a.slice(0,n),w=selected.filter(function(x){return x===10;}).length;
return {w:w,b:n-w,mean:selected.reduce(function(s,v){return s+v;},0)/n};
}
function compare(){
  var n=Number(nEl.value),other=n===10?40:10;
  if(![10,20,30,40].includes(n))return;
  rows.replaceChildren();
  function summarize(size,method){
    var rand=generator(119203+size),means=[],counts=[0,0,0];
    for(var i=0;i<500;i++){
      var value=sample(size,method,rand).mean;
      means.push(value);
      counts[value<20?0:value<=24?1:2]++;
    }
    var avg=means.reduce((s,v)=>s+v,0)/means.length;
    var sd=Math.sqrt(means.reduce((s,v)=>s+(v-avg)**2,0)/(means.length-1));
    var row=document.createElement("div"),title=document.createElement("strong");
    title.textContent=(method==="gate"?"Walkers only":"SRS")+" · "+size+" students";
    var bar=document.createElement("div");
    bar.className="bias112-strip";
    bar.setAttribute("aria-hidden","true");
    counts.forEach(function(count){
      var segment=document.createElement("span");
      segment.style.width=count/5+"%";
      bar.append(segment);
    });
    var label=document.createElement("p");
    label.textContent=counts[0]+" below 20 · "+counts[1]+" from 20 to 24 · "+counts[2]+" above 24 minutes";
    var stats=document.createElement("p");
    stats.textContent="Average of sample means "+avg.toFixed(2)+" min · SD "+sd.toFixed(2)+" min";
    row.append(title,bar,label,stats);
    rows.append(row);
    return counts[1];
  }
  var smaller=summarize(Math.min(n,other),"srs");
  var larger=summarize(Math.max(n,other),"srs");
  summarize(n,"gate");
  host.querySelector("[data-b112-lesson]").textContent="The larger random samples give a tighter cluster near 22 minutes. The walkers-only method repeats the same underestimate. The SD here measures variation among the 500 sample means, not among students.";
  result.hidden=false;single.hidden=true;detail.hidden=true;
  status.textContent="How often was the sample mean within 2 minutes of 22? Among 500 samples per design, "+smaller+" smaller random samples, "+larger+" larger random samples and no walkers-only samples met that goal.";
}
function clear(){
result.hidden=true;rows.replaceChildren();single.hidden=false;detail.hidden=false;
status.textContent="No sample drawn. Predict whether each method can include a bus rider.";
lab.textContent="Sample mean: not drawn";bar.style.width="0%";
detail.textContent="Population consists of 40 walkers at 10 minutes and 60 bus riders at 30 minutes.";
}
function draw(){
var n=Number(nEl.value),method=mEl.value;
if(![10,20,30,40].includes(n)||!["srs","gate"].includes(method))return;
result.hidden=true;single.hidden=false;detail.hidden=false;var x=sample(n,method,generator(112+101*run++));lab.textContent="Sample mean: "+x.mean.toFixed(1)+" minutes";
bar.style.width=(x.mean/40*100).toFixed(1)+"%";
detail.textContent=n+" selected: "+x.w+" walkers, "+x.b+" bus riders. Difference from the population mean: "+(x.mean-22).toFixed(1)+" minutes.";
status.textContent=lab.textContent+". "+(method==="gate"?"Convenience method: bus riders were excluded. Increasing sample size does not change this exclusion.":"Simple random sample: every group of "+n+" distinct roster members had the same chance.");
}
host.querySelector("[data-b112-compare]").addEventListener("click",compare);
host.querySelector("[data-b112-draw]").addEventListener("click",draw);
host.querySelector("[data-b112-reset]").addEventListener("click",function(){run=0;nEl.value="20";mEl.value="srs";clear();});
nEl.addEventListener("change",clear);mEl.addEventListener("change",clear);clear();
})();
