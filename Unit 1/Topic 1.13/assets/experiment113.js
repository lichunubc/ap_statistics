/* Topic 1.13: self-contained original random-assignment model; no tracking or external calls. */
(function () {
"use strict";
var host=document.querySelector("[data-experiment113]");
if(!host)return;
var method=host.querySelector("[data-e113-method]");
var status=host.querySelector("[data-e113-status]");
var results=host.querySelector("[data-e113-table]");
var interp=host.querySelector("[data-e113-interpret]");
var gap=host.querySelector("[data-e113-gap]");
var comparison=host.querySelector("[data-e113-comparison]");
var run=0;
var offsets=[0,1,-1,2,-2,0,1,-1,2,-2,0,0];
function rng(seed){var s=seed>>>0;return function(){s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};}
function shuffle(a,next){for(var i=a.length-1;i>0;i--){var j=Math.floor(next()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function assign(mode,next) {
  var panels=Array.from({length:24},function(_,id){
    var batch=id<12?1:2;
    return {id:id,batch:batch,base:38+(batch===1?0:Number(gap.value))+offsets[id%12],treatment:""};
  });
  if(mode==="block"){
    for(var b=1;b<=2;b++){
      var indices=shuffle(panels.filter(function(p){return p.batch===b;}).map(function(p){return p.id;}),next);
      indices.forEach(function(id,i){panels[id].treatment=i<6?"A":"B";});
    }
  } else {
    var ids=shuffle(panels.map(function(p){return p.id;}),next);
    ids.forEach(function(id,i){panels[id].treatment=i<12?"A":"B";});
  }
  panels.forEach(function(p){p.wear=p.base-(p.treatment==="B"?8:0);});
  return panels;
}
function stats(rows,which){var x=rows.filter(function(p){return p.treatment===which;});return x.reduce(function(s,p){return s+p.wear;},0)/x.length;}
function counts(rows,b,t){return rows.filter(function(p){return p.batch===b&&p.treatment===t;}).length;}
function reset(){
  run=0;method.value="crd";gap.value="32";comparison.hidden=true;comparison.replaceChildren();
  status.textContent="Before assignment: 12 panels in each batch. Predict how batch imbalance may affect a coating comparison.";
  results.innerHTML="<p>No assignment yet. Each panel will receive exactly one coating.</p>";
  interp.textContent="For each random allocation, compute the mean wear in the B group minus the mean wear in the A group. The simulated causal effect is -8 mg, but the observed difference can vary.";
}
function draw(){
  var mode=method.value;if(!["crd","block"].includes(mode))return;
  comparison.hidden=true;
  var rows=assign(mode,rng(113+run*131)),a=stats(rows,"A"),b=stats(rows,"B"),diff=b-a;run++;
  var table=document.createElement("table");
  var caption=document.createElement("caption");caption.textContent="Panels receiving each coating by manufacturing batch";table.appendChild(caption);
  var header=document.createElement("thead");var tr=document.createElement("tr");
  ["Panel batch","Coating A","Coating B","Total"].forEach(function(t){var th=document.createElement("th");th.scope="col";th.textContent=t;tr.appendChild(th);});header.appendChild(tr);table.appendChild(header);
  var body=document.createElement("tbody");[1,2].forEach(function(id){var r=document.createElement("tr");var vals=["Batch "+id,counts(rows,id,"A"),counts(rows,id,"B"),12];vals.forEach(function(v,i){var cell=document.createElement(i===0?"th":"td");if(i===0)cell.scope="row";cell.textContent=String(v);r.appendChild(cell);});body.appendChild(r);});table.appendChild(body);
  var total=document.createElement("tr");["Both batches",12,12,24].forEach(function(v,i){var cell=document.createElement(i===0?"th":"td");if(i===0)cell.scope="row";cell.textContent=String(v);total.appendChild(cell);});body.appendChild(total);results.replaceChildren(table);
  status.textContent="Assignment "+run+" complete. Each of the 24 panels received exactly one coating. Observed B minus A is "+diff.toFixed(2)+" mg.";
  var extra=counts(rows,2,"B")-counts(rows,2,"A");
  var reason="Small differences between individual panels can still shift the observed result.";
  if(gap.value==="0")reason="Both batches have the same baseline mean. Differences between panels still matter.";
  else if(extra>0)reason="More high-wear panels from Batch 2 received B. This pushes B minus A upward and makes B look less effective.";
  else if(extra<0)reason="More high-wear panels from Batch 2 received A. This pushes B minus A downward and makes B look more effective.";
  else reason="The two groups have the same batch mix. "+reason;
  interp.textContent="Mean wear: A "+a.toFixed(2)+" mg; B "+b.toFixed(2)+" mg. Observed B minus A = "+diff.toFixed(2)+" mg. The simulated treatment effect is -8.00 mg. "+reason;
}
function invalidate(){
  comparison.hidden=true;comparison.replaceChildren();
  status.textContent="Settings changed. Try one assignment or compare both designs.";
  results.innerHTML="<p>No assignment yet for these settings.</p>";
  interp.textContent="Predict which design will put more estimates close to the true effect of -8 mg.";
}
function compare(){
  comparison.replaceChildren();
  results.replaceChildren();
  interp.textContent="Each bar shows the share of 200 estimates within 2 mg of the true effect. Count differences from −10 to −6 mg, including both endpoints.";
  function batch(mode,label,seed){
    var next=rng(seed),diffs=[],near=0;
    for(var i=0;i<200;i++){
      var rows=assign(mode,next);
      var diff=stats(rows,"B")-stats(rows,"A");
      diffs.push(diff);
      if(Math.abs(diff+8)<=2+1e-9) near++;
    }
    var avg=diffs.reduce((s,d)=>s+d,0)/diffs.length;
    var sd=Math.sqrt(diffs.reduce((s,d)=>s+(d-avg)**2,0)/(diffs.length-1));
    var name=document.createElement("strong");
    name.textContent=label+" · "+near+" of 200 ("+(near/2)+"%)";
    var bar=document.createElement("div"),fill=document.createElement("span");
    bar.className="experiment113-bar";
    bar.setAttribute("aria-hidden","true");
    fill.style.width=near/2+"%";bar.append(fill);
    var summary=document.createElement("p");
    summary.textContent="Average B minus A "+avg.toFixed(2)+" mg · SD across assignments "+sd.toFixed(2)+" mg";
    comparison.append(name,bar,summary);
    return sd;
  }
  var crd=batch("crd","Completely randomized",5229);
  var blocked=batch("block","Blocked by batch",2815);
  var why=document.createElement("p");
  why.textContent=gap.value==="32"?"Blocking holds the batch mix fixed. With a large batch difference, this removes a major source of variation. Change extra wear to 0 mg and compare again.":"A batch label that tells us little about wear offers little gain in precision. The two SDs need not match exactly in 200 assignments.";
  comparison.append(why);
  comparison.hidden=false;
  status.textContent="200 simulated assignments per design at "+gap.value+" mg extra wear. The SD of B minus A is "+crd.toFixed(2)+" mg without blocking and "+blocked.toFixed(2)+" mg with blocking.";
}
host.querySelector("[data-e113-compare]").addEventListener("click",compare);
host.querySelector("[data-e113-run]").addEventListener("click",draw);
host.querySelector("[data-e113-reset]").addEventListener("click",reset);
method.addEventListener("change",invalidate);
gap.addEventListener("change",invalidate);
reset();
})();