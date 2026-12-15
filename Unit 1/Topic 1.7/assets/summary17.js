/* Quantitative summary explorer: hypothetical teaching data, entirely browser-local. */
(function () {
  "use strict";
  function med(a) { const b=[...a].sort((x,y)=>x-y),k=b.length;return k%2?b[(k-1)/2]:(b[k/2-1]+b[k/2])/2; }
  function stats(a) {
    const b=[...a].sort((x,y)=>x-y),n=b.length,m=a.reduce((p,q)=>p+q,0)/n,k=Math.floor(n/2);
    const q1=med(b.slice(0,k)),q3=med(b.slice(n%2?k+1:k)),iqr=q3-q1;
    const variance=a.reduce((p,q)=>p+(q-m)**2,0)/(n-1),sd=Math.sqrt(variance);
    const fences=[q1-1.5*iqr,q3+1.5*iqr],sigma=[m-2*sd,m+2*sd];
    // Decimal sample values can land a few binary ulps past an exact fence.
    const outside=([lo,hi])=>v=>{
      const eps=16*Number.EPSILON*Math.max(Math.abs(v),Math.abs(lo),Math.abs(hi));
      return v<lo-eps||v>hi+eps;
    };
    return {b,n,mean:m,median:med(b),q1,q3,iqr,variance,sd,range:b[n-1]-b[0],fences,sigma,
      iqrFlags:b.filter(outside(fences)),sdFlags:b.filter(outside(sigma))};
  }
  window.SUMMARY17_TEST={stats:stats,median:med};
  const host=document.querySelector("[data-summary17]");if(!host)return;
  const source=host.querySelector("[data-summary17-values]"),
        chart=host.querySelector("[data-summary17-plot]"),
        results=host.querySelector("[data-summary17-results]"),
        info=host.querySelector("[data-summary17-feedback]"),
        caption=host.querySelector("[data-summary17-caption]");
  const init=[5,8,10,12,12,14,15,16,18];let unit="minutes";
  const fmt=v=>Number(v.toFixed(2)).toString();
  const precise=v=>Number(v.toPrecision(14)).toString();
  const extreme=host.querySelector("[data-summary17-action=extreme]");
  const convert=host.querySelector("[data-summary17-action=seconds]");
  const unitLabel=host.querySelector("[data-summary17-unit]");
  function read() {
    const parts=source.value.trim().split(/[,\s;]+/).filter(Boolean),data=parts.map(Number);
    const limit=unit==="minutes"?10000:600000;
    if(data.length<3||data.length>30||/(^|[,;])\s*([,;]|$)/.test(source.value)||data.some(x=>!Number.isFinite(x)||x<0||x>limit))throw Error("Enter 3–30 valid times from 0 to "+limit+" "+unit+". The last valid plot is still shown.");
    return data;
  }
  function show(a,message) {
    const st=stats(a);source.value=a.join(", ");info.textContent=message;
    unitLabel.textContent=unit;
    if(unit==="seconds" && document.activeElement===convert)
      host.querySelector("[data-summary17-action=reset]").focus({preventScroll:true});
    convert.disabled=unit==="seconds";
    extreme.textContent="Change largest to "+(unit==="seconds"?"3,000 seconds":"50 minutes");
    const W=720,left=46,right=42,baseline=210,max=Math.max(1,...a)*1.08;
    const x=v=>left+v*(W-left-right)/max,NS="http://www.w3.org/2000/svg";
    const el=(name,attrs={},title)=>{
      const e=document.createElementNS(NS,name);
      for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
      if(title){const t=document.createElementNS(NS,"title");t.textContent=title;e.append(t);}
      return e;
    };
    const svg=el("svg",{viewBox:"0 0 720 278",role:"img","aria-label":"Dotplot of "+st.n+" travel times in "+unit+" with mean, median and quartile lines"});
    svg.append(el("line",{x1:left,y1:baseline,x2:W-right,y2:baseline,class:"summary17-axis"}));
    for(let j=0;j<6;j++){
      const v=max*j/5,p=x(v);
      svg.append(el("line",{x1:p,x2:p,y1:baseline,y2:baseline+5,class:"summary17-tick"}));
      const t=el("text",{x:p,y:baseline+27,"text-anchor":j===5?"end":"middle",class:"summary17-axis-label"});t.textContent=fmt(v);svg.append(t);
    }
    for(const [name,v,klass] of [["Q1",st.q1,"summary17-q"],["Q3",st.q3,"summary17-q"],["Median",st.median,"summary17-median"],["Mean",st.mean,"summary17-mean"]])
      svg.append(el("line",{x1:x(v),x2:x(v),y1:28,y2:baseline,class:"summary17-marker "+klass,"stroke-dasharray":name==="Mean"?"7 4":"3 5"},name+": "+fmt(v)+" "+unit));
    // Keep each dot at its true x-coordinate and use the first free row.
    const rows=[],dots=st.b.map(v=>{
      let row=0;
      while(rows[row]!==undefined && x(v)-rows[row]<11)row++;
      rows[row]=x(v);
      return {v,row};
    });
    const pitch=Math.min(14,176/rows.length);
    for(const {v,row} of dots){
      const dot=el("circle",{cx:x(v),cy:baseline-12-row*pitch,r:Math.min(5,pitch*.43),class:"summary17-dot"},v+" "+unit);
      svg.append(dot);
    }
    const xLabel=el("text",{x:W/2,y:269,"text-anchor":"middle",class:"summary17-axis-label"});
    xLabel.textContent="Travel time ("+unit+")";svg.append(xLabel);chart.replaceChildren(svg);
    caption.textContent="Each dot is one trip. Nearby dots stack for visibility. The long dashes mark the mean, the short dashes the median and the solid lines the quartiles. Equal markers overlap.";
    const table=document.createElement("table");table.className="summary17-table";
    table.createCaption().textContent="Travel times in "+unit+" · values rounded to two decimals with extra digits for extremes and fences";
    const data=[
      ["Sample size",st.n],["Mean",fmt(st.mean)],["Median",fmt(st.median)],
      ["Minimum, maximum",precise(st.b[0])+", "+precise(st.b[st.n-1])],
      ["Q1, Q3",fmt(st.q1)+", "+fmt(st.q3)],["Range",fmt(st.range)],["IQR",fmt(st.iqr)],
      ["Sample variance",fmt(st.variance)+" "+(unit==="minutes"?"minutes squared":"seconds squared")],
      ["Sample standard deviation",fmt(st.sd)+" "+unit],
      ["1.5-IQR fences",st.fences.map(precise).join(" to ")],
      ["Mean ± 2 sample SD",st.sigma.map(fmt).join(" to ")],
      ["IQR-flagged observations",st.iqrFlags.length?st.iqrFlags.join(", "):"None"],
      ["2-SD-flagged observations",st.sdFlags.length?st.sdFlags.join(", "):"None"]
    ];
    for(const [label,value] of data) {
      const tr=document.createElement("tr"),th=document.createElement("th"),td=document.createElement("td");
      th.scope="row";th.textContent=label;td.textContent=String(value);tr.append(th,td);table.append(tr);
    }
    results.replaceChildren(table);host.dataset.mean=st.mean;host.dataset.median=st.median;
  }
  host.addEventListener("click",event=>{
    const button=event.target.closest("button[data-summary17-action]");if(!button)return;
    try {
      const action=button.dataset.summary17Action;
      if(action==="reset"){unit="minutes";show(init,"Original example restored.");}
      else if(action==="apply"){show(read(),"Values updated. Compare the center and spread.");}
      else if(action==="extreme"){
        const data=read(),before=stats(data),index=data.indexOf(Math.max(...data));
        data[index]=unit==="minutes"?50:3000;
        const after=stats(data);
        show(data,"Mean went from "+fmt(before.mean)+" to "+fmt(after.mean)+" "+unit+". Median went from "+fmt(before.median)+" to "+fmt(after.median)+" "+unit+". Compare the IQR and sample SD.");
      }
      else if(action==="boundary"){
        unit="minutes";
        show([...init.slice(0,-1),25],"The last trip in the original sample now takes 25 minutes. Compare the two upper cutoffs below. Which screen flags this trip?");
      }
      else if(action==="seconds"){const data=read();unit="seconds";show(data.map(x=>Number((x*60).toPrecision(15))),"Times converted to seconds. The spread scales and the shape stays the same.");}
    }catch(e){info.textContent=e.message;}
  });
  show(init,"Ready. Make a prediction, change the largest observation, and read the new summaries.");
}());
