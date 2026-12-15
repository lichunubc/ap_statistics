/* Maple Hill School: local browser activities, with no remote requests or student storage. */
(() => {'use strict';
const D=window.STATS_DATA;if(!D)return;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,n=2)=>Number(x.toFixed(n)).toString(),sum=a=>a.reduce((s,x)=>s+x,0);
const edges=(lo,hi,k)=>Array.from({length:k+1},(_,i)=>lo+(hi-lo)*i/k);
function tally(values,ee){const counts=Array(ee.length-1).fill(0),vv=counts.map(()=>[]);for(const v of values){if(!Number.isFinite(v)||v<ee[0]||v>=ee.at(-1))throw Error('Value outside half-open display span: '+v);let i=0;while(i<counts.length-1&&v>=ee[i+1])i++;counts[i]++;vv[i].push(v);}return {counts,values:vv};}
const interval=(a,b)=>`${fmt(a,3)} ≤ x < ${fmt(b,3)}`;
const text=(x,y,s,anchor='middle',size=15,extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" ${extra}>${esc(s)}</text>`;
const svg=(content,label,height=340,role="img")=>`<div class="plot-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="stats-plot" role="${role}" aria-label="${esc(label)}" viewBox="0 0 760 ${height}"><title>${esc(label)}</title>${content}</svg></div>`;
function hist(ee,cc,o={}){const pct=!!o.percent,vals=pct?cc.map(v=>100*v/(o.total||sum(cc)||1)):cc,ymax=o.ymax||Math.max(2,Math.ceil(Math.max(...vals)/2)*2+2),left=63,right=735,top=48,base=275,X=x=>left+(x-ee[0])/(ee.at(-1)-ee[0])*(right-left),Y=y=>base-y/ymax*(base-top);let out=text(380,23,o.title||'Frequency histogram','middle',20,'font-weight="650"');
const divisions=(ymax===10||ymax===50)?5:4;for(let j=0;j<=divisions;j++){const v=ymax*j/divisions;out+=`<line class="grid" x1="${left}" y1="${Y(v)}" x2="${right}" y2="${Y(v)}"/>`+text(left-10,Y(v)+5,fmt(v,1)+(pct?'%':''),'end',16);}out+=text(left,41,pct?'Relative frequency (%)':'Frequency','start',16);
// Only data bars encode frequency. A transparent hit area includes the label
// above each bar and stays usable for a count of zero.
let targets='';
cc.forEach((c,i)=>{
  if(o.partial!==undefined&&i>=o.partial)return;
  const a=ee[i],b=ee[i+1],yy=Y(vals[i]),width=X(b)-X(a);
  const label=`${interval(a,b)}: ${c} observation${c===1?'':'s'}${pct?', '+fmt(vals[i])+'%':''}`;
  const attrs=o.clickable?'aria-hidden="true" data-bar="'+i+'"':`data-bin="${i}" aria-label="${esc(label)}"`;
  out+=`<rect ${attrs} x="${X(a)}" y="${yy}" width="${width}" height="${base-yy}" class="bar${o.selected===i?' selected':''}${o.animate===i?' growing-bar':''}"><title>${esc(label)}</title></rect>`;
  if(o.labels!==false&&cc.length<=14)out+=text((X(a)+X(b))/2,yy-7,pct?fmt(vals[i],1)+'%':c,'middle',16);
  if(o.clickable){
    const height=Math.max(52,base-yy+25);
    targets+=`<rect data-bin="${i}" tabindex="0" role="button" aria-pressed="${o.selected===i}" aria-label="${esc(label)}" x="${X(a)}" y="${base-height}" width="${width}" height="${height}" fill="transparent" pointer-events="all" cursor="pointer" vector-effect="non-scaling-stroke"><title>${esc(label)}</title></rect>`;
  }
});
out+=`<line class="axis" x1="${left}" y1="${base}" x2="${right}" y2="${base}"/>`;const ticks=o.ticks||ee.filter((_,i)=>ee.length<=14||i%Math.ceil((ee.length-1)/10)===0||i===ee.length-1);for(const v of ticks)out+=`<line class="axis" x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base+6}"/>`+text(X(v),base+25,fmt(v),'middle',16);out+=text(397,328,o.xlabel||'Recorded commute time (minutes)');return svg(out+targets,`${o.title||'Histogram'}. ${cc.slice(0,o.partial??cc.length).map((c,i)=>interval(ee[i],ee[i+1])+': '+c).join('; ')}`,340,o.clickable?'group':'img');}
function dots(values,o={}){const lo=o.lo??0,hi=o.hi??60,left=55,right=730,base=155,X=v=>left+(v-lo)/(hi-lo)*(right-left),freq={};let out=text(380,24,o.title||'Recorded commute times','middle',17,'font-weight="650"');if(o.center!==undefined)out+=`<line x1="${X(o.center)}" y1="48" x2="${X(o.center)}" y2="${base}" stroke="#aa701e" stroke-dasharray="5 4"/>`+text(X(o.center),45,'Center ≈ '+o.center,'middle',13);values.forEach((v,i)=>{freq[v]=(freq[v]||0)+1;out+=`<circle cx="${X(v)}" cy="${base-freq[v]*11}" r="4.5" fill="${i===o.latest?'#aa701e':'#087e83'}" class="${i===o.latest?'added-dot':''}"><title>${esc(v)}</title></circle>`;});out+=`<line class="axis" x1="${left}" y1="${base}" x2="${right}" y2="${base}"/>`;for(const v of (o.ticks||edges(lo,hi,6)))out+=`<line class="axis" x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base+5}"/>`+text(X(v),base+23,fmt(v),'middle',13);out+=text(392,210,o.xlabel||'Recorded commute time (minutes)');return svg(out,`${o.title||'Dotplot'}: ${values.join(', ')}`,228);}
function category(){const names=['Walk','Bicycle','Bus','Car'],cc=[8,6,18,8],y=v=>275-v/20*225;let out=text(380,23,'Main travel method · 40 students','middle',17,'font-weight="650"')+text(63,41,'Frequency (students)','start',13);[0,5,10,15,20].forEach(v=>out+=`<line class="grid" x1="63" y1="${y(v)}" x2="735" y2="${y(v)}"/>`+text(53,y(v)+5,v,'end',13));cc.forEach((v,i)=>{const x=130+i*164;out+=`<rect x="${x-45}" y="${y(v)}" width="90" height="${275-y(v)}" fill="#476fa3"/>`+text(x,y(v)-7,v)+text(x,300,names[i]);});out+=text(380,328,'Category labels: one main travel method');return svg(out,'Travel method: Walk 8, Bicycle 6, Bus 18, Car 8.');}
const CE=edges(0,60,6),CC=tally(D.commute,CE).counts;
function graph(n){if(n==='commute-dot')return dots(D.commute,{title:'One-way commute times · 24 students'});if(n==='commute-hist')return hist(CE,CC,{title:'One-way commute times · 24 students',ymax:10});if(n==='cluster-dot')return dots(D.cluster,{title:'Clinic waiting times · 20 observations',xlabel:'Recorded waiting time (minutes)'});if(n==='cluster-hist')return hist([0,20,40,60],[10,9,1],{title:'Same clinic data · wider bins',xlabel:'Waiting time (minutes)',ymax:12});if(n==='center')return dots(D.clearCenter,{lo:10,hi:30,ticks:edges(10,30,10),center:20,title:'Practice-task times · 30 students',xlabel:'Task completion time (minutes)'});if(n==='review-dot')return dots(D.practice,{hi:40,ticks:edges(0,40,8),title:'Review-session lengths · 20 students',xlabel:'Review-session length (minutes)'});if(n==='category')return category();if(n==='bin-axis'){let out='';CE.slice(0,-1).forEach((a,i)=>{let x=40+i*115;out+=`<rect x="${x}" y="30" width="115" height="55" fill="${i%2?'#dceceb':'#edf4f6'}" stroke="#526571"/>`+text(x+57.5,62,interval(a,a+10),'middle',13)+text(x,108,a,'middle',14);});return svg(out+text(730,108,60)+text(385,145,'Recorded commute time (minutes)'),'Six adjacent 10-minute intervals from 0 to under 60.',166);}if(n.startsWith('shape-')){let key=n.slice(6);return hist(edges(0,80,8),D.shapeCounts[key],{title:(key==='right'?'Right-skewed':'Left-skewed')+'',xlabel:'Time (minutes)',ymax:16});}if(n==='chocolate')return dots(D.chocolate.dark,{lo:-14,hi:18,ticks:[-12,-8,-4,0,4,8,12,16],title:'Dark Chocolate · 13 observations',xlabel:'Reduction in blood pressure (mmHg)'})+dots(D.chocolate.white,{lo:-14,hi:18,ticks:[-12,-8,-4,0,4,8,12,16],title:'White Chocolate · 12 observations',xlabel:'Reduction in blood pressure (mmHg)'});
const cfg={oxygen:[D.oxygen,'Dissolved oxygen · 429 sampled cold streams','Dissolved oxygen (mg/L)',120],shuttle:[D.handHist,'School-shuttle waits · 30 students','Waiting time (minutes)',12],repairs:[D.repairHours,'Bicycle repairs · 40 observations','Turnaround time (hours)',16],sessions:[D.studySessions,'Library study sessions · 40 visitors','Session length (minutes)',12]};if(cfg[n]){let[d,title,xlabel,ymax]=cfg[n];return hist(d.edges,d.counts,{title,xlabel,ymax});}return '';}
const stopFns=[];
const controls=items=>'<div class="controls">'+items.join('')+'</div>';
const button=(a,s,p=false)=>`<button type="button" data-action="${a}"${p?' class="primary"':''}>${s}</button>`;
function table(ee,cc,current=-1,partial=null){return '<table class="compact-table"><caption>Time and frequency</caption><thead><tr><th scope="col">Interval (min)</th><th scope="col">Count</th></tr></thead><tbody>'+cc.map((v,i)=>`<tr class="${i===current?'current':''}"><th scope="row">${esc(interval(ee[i],ee[i+1]))}</th><td>${v}${partial!==null&&i<partial?' ✓':''}</td></tr>`).join('')+`<tr><th scope="row">Total</th><td>${sum(cc)}</td></tr></tbody></table>`;}
function histBuilder(el){let step=0,timer=null;el.innerHTML=controls([button('next','Draw next bar',true),button('back','Back'),button('play','Play'),button('full','Complete'),button('reset','Reset')])+'<div class="activity-grid"><div data-table></div><div data-plot></div></div><p class="status" role="status" aria-live="polite"></p>';
function stop(){clearInterval(timer);timer=null;$('[data-action=play]',el).textContent='Play';}
function render(animate=false){$('[data-table]',el).innerHTML=table(CE,CC,step-1,step);$('[data-plot]',el).innerHTML=hist(CE,CC,{title:'One row → one complete bar',ymax:10,partial:step,animate:animate?step-1:-1});$('.status',el).textContent=step?`Bar ${step} of 6: ${interval(CE[step-1],CE[step])} has frequency ${CC[step-1]}. ${sum(CC.slice(0,step))} of 24 observations represented.`:'The first table row has frequency 2. Draw the entire first bar to height 2.';$('[data-action=next]',el).disabled=step===6;$('[data-action=back]',el).disabled=step===0;el.dataset.step=step;}
el.addEventListener('click',e=>{const a=e.target.dataset.action;if(!a)return;if(a==='play'){if(timer){stop();return;}if(step===6)step=0;render();$('[data-action=play]',el).textContent='Pause';timer=setInterval(()=>{step++;render(true);if(step===6)stop();},1100);return;}stop();step=a==='next'?Math.min(6,step+1):a==='back'?Math.max(0,step-1):a==='full'?6:0;render(a==='next');});stopFns.push(stop);render();}
function valuesBuilder(el){const order=[20,5,12,30,18,25,10,42,20,8,58,16,28,12,24,48,15,35,22,18,32,14,38,26];let step=0,mode='dot',timer=null;el.innerHTML=controls(['<label>Display <select aria-label="Individual-value display"><option value="dot">Dotplot</option><option value="stem">Stem-and-leaf</option></select></label>',button('next','Add next value',true),button('play','Play'),button('full','Complete'),button('reset','Reset')])+'<div class="data-chips"></div><div data-plot></div><p class="status" role="status" aria-live="polite"></p>';
function stop(){clearInterval(timer);timer=null;$('[data-action=play]',el).textContent='Play';}
function render(){const vv=order.slice(0,step);$('.data-chips',el).innerHTML=order.map((v,i)=>`<span class="${i<step?'done':''} ${i===step-1?'now':''}">${v}</span>`).join('');if(mode==='dot')$('[data-plot]',el).innerHTML=dots(vv,{title:'One dot per student',latest:step-1});else{const leaves=Array.from({length:6},()=>[]);vv.forEach(v=>leaves[Math.floor(v/10)].push(v%10));$('[data-plot]',el).innerHTML='<pre class="stem-plot">'+leaves.map((a,i)=>i+' | '+a.sort((a,b)=>a-b).join(' ')).join('\n')+'\nKey: 2 | 8 = 28 minutes</pre>';}$('[data-action=next]',el).disabled=step===24;$('.status',el).textContent=step?`${step} of 24 observations. Latest: ${order[step-1]} minutes. Repeated observations are retained.`:'Add an observation, or choose Complete to see all values.';el.dataset.step=step;}
$('select',el).onchange=e=>{mode=e.target.value;render();};el.addEventListener('click',e=>{const a=e.target.dataset.action;if(!a)return;if(a==='play'){if(timer){stop();return;}if(step===24)step=0;$('[data-action=play]',el).textContent='Pause';timer=setInterval(()=>{step++;render();if(step===24)stop();},450);return;}stop();step=a==='next'?Math.min(24,step+1):a==='full'?24:0;render();});stopFns.push(stop);render();}
function scaleWidget(el){let percent=false;el.innerHTML=controls(['<label>Vertical axis <select aria-label="Histogram vertical scale"><option value="count">Frequency</option><option value="percent">Relative frequency (%)</option></select></label>'])+'<div data-plot></div><p class="status"></p>';function render(){$('[data-plot]',el).innerHTML=hist(CE,CC,{title:'Same bins · same observations',percent,ymax:percent?50:10});$('.status',el).textContent=percent?'Second bar: 8 ÷ 24 × 100% ≈ 33.3%.':'Second bar: 8 students. Frequencies total 24.';}$('select',el).onchange=e=>{percent=e.target.value==='percent';render();};render();}
function binLab(el){let k=6,selected=null,percent=false;el.innerHTML=controls(['<label>Control <select data-mode aria-label="Control bins by"><option value="width">Bin width</option><option value="count">Number of bins</option></select></label>','<label data-width-label>Width (min) <select data-width aria-label="Bin width">'+[3,4,5,6,10,12,15,20,30].map(v=>`<option${v===10?' selected':''}>${v}</option>`).join('')+'</select></label>','<label data-count-label hidden>Bins <input data-count aria-label="Number of bins" type="range" min="2" max="20" value="6"></label>','<label>Axis <select data-scale aria-label="Bin lab vertical scale"><option value="count">Frequency</option><option value="percent">Relative frequency (%)</option></select></label>',button('reset','Reset')])+'<div class="badge-row"></div><div data-plot></div><p class="status" role="status" aria-live="polite"></p><details><summary>Current frequency table</summary><div data-table></div></details>';
function render(){
  const ee=edges(0,60,k),t=tally(D.commute,ee);
  $('.badge-row',el).innerHTML=`<span>${k} bins · width ${fmt(60/k,3)} min</span><span>24 observations · minimum 5 · maximum 58</span>`;
  $('[data-plot]',el).innerHTML=hist(ee,t.counts,{title:'Change the bins, not the data',percent,ymax:percent?100:24,selected,clickable:true,total:24});
  // The data span occupies 672 units of a 760-unit viewBox. Leave at least
  // 24 CSS pixels per interval on the horizontally scrollable plot.
  const plot=$('[data-plot] svg',el);
  plot.style.minWidth=Math.max(390,Math.ceil(24*k*760/672))+'px';
  $('[data-table]',el).innerHTML=table(ee,t.counts,selected??-1);
  describe(ee,t);
  el.dataset.bins=k;el.dataset.total=sum(t.counts);el.dataset.width=60/k;
}
function describe(ee,t){
  $('.status',el).textContent=selected===null?
    'Select a bar or an empty interval just above the axis. Use Tab and Enter to inspect a bin with the keyboard.':
    `Bin ${selected+1}: ${interval(ee[selected],ee[selected+1])}. ${t.counts[selected]} observation${t.counts[selected]===1?'':'s'}: ${t.values[selected].join(', ')||'none'}. Exact values come from the original data.`;
}
$('[data-mode]',el).onchange=e=>{const m=e.target.value;$('[data-width-label]',el).hidden=m!=='width';$('[data-count-label]',el).hidden=m!=='count';k=m==='width'?60/Number($('[data-width]',el).value):Number($('[data-count]',el).value);selected=null;render();};$('[data-width]',el).onchange=e=>{k=60/Number(e.target.value);selected=null;render();};$('[data-count]',el).oninput=e=>{k=Number(e.target.value);selected=null;render();};$('[data-scale]',el).onchange=e=>{percent=e.target.value==='percent';render();};
function inspect(e){
  const r=e.target.closest('[data-bin]');
  if(!r)return;
  selected=Number(r.dataset.bin);
  // Keep the actual focus target and the current scroll position intact.
  $$('[data-bin]',el).forEach((hit,i)=>hit.setAttribute('aria-pressed',String(i===selected)));
  $$('[data-bar]',el).forEach((bar,i)=>bar.classList.toggle('selected',i===selected));
  $$('[data-table] tbody tr',el).forEach((row,i)=>row.classList.toggle('current',i===selected));
  const ee=edges(0,60,k);
  describe(ee,tally(D.commute,ee));
}
el.addEventListener('click',e=>inspect(e));el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('[data-bin]')){e.preventDefault();inspect(e);}});$('[data-action=reset]',el).onclick=()=>{k=6;selected=null;percent=false;$('[data-mode]',el).value='width';$('[data-width]',el).value='10';$('[data-count]',el).value='6';$('[data-scale]',el).value='count';$('[data-width-label]',el).hidden=false;$('[data-count-label]',el).hidden=true;render();};render();}
function shapeGallery(el){const cases=[['symmetric','Symmetric · one broad peak'],['bimodal','Symmetric · two main peaks'],['uniform','Approximately uniform']];el.innerHTML=controls(['<label>Illustration <select aria-label="Shape illustration">'+cases.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')+'</select></label>'])+'<div data-plot></div>';function render(){const[key,title]=cases.find(c=>c[0]===$('select',el).value);$('[data-plot]',el).innerHTML=hist(edges(0,80,8),D.shapeCounts[key],{title:title+'',xlabel:'Time (minutes)',ymax:16});}$('select',el).onchange=render;render();}
const claims=[['Exactly 3 students recorded at least 40 minutes.',true,'The last two bins contain 2 + 1 = 3 observations.'],['Exactly 7 students recorded 20 minutes.',false,'Seven observations occupy 20 ≤ x < 30, not necessarily exactly 20.'],['A majority of these students recorded under 30 minutes.',true,'2 + 8 + 7 = 17 out of 24, which is more than half.'],['The largest recorded time is exactly 58 minutes.',false,'The final bin locates the maximum in 50 ≤ x < 60. It does not reveal its exact value.']];
function quiz(el,shape){let idx=0,selection=null,reveal=false;const choices=shape?[['symmetric','A · Approximately symmetric; one main peak'],['right','B · Right-skewed'],['left','C · Left-skewed'],['bimodal','D · Bimodal; two main peaks'],['uniform','E · Approximately uniform']]:[['true','Supported'],['false','Not established']];
function render(){const item=shape?D.realCases[idx]:claims[idx],correct=shape?item.answer:String(item[1]);el.innerHTML=controls([button('next',shape?'Next dataset':'Next statement'),button('reveal','Reveal answer'),button('clear','Clear selection')])+(shape?hist(item.edges,tally(item.values,item.edges).counts,{title:item.title,xlabel:item.xlabel,ymax:item.ymax,ticks:item.axisTicks,labels:false}):graph('commute-hist'))+`<p><strong>${shape?`Case ${idx+1} of 3. ${esc(item.context)}`:`Statement ${idx+1} of 4: ${esc(item[0])}`}</strong></p><div class="choice-list">`+choices.map(([v,label])=>`<button type="button" data-choice="${v}" aria-pressed="${selection===v}" class="${selection===v?'chosen '+(v===correct?'correct':'incorrect'):''}">${esc(label)}</button>`).join('')+'</div><p class="status" role="status" aria-live="polite">'+(selection!==null||reveal?`${selection!==null?(selection===correct?'Correct. ':'Not quite. '):''}${shape?esc(item.letter+' · '+item.why):esc((item[1]?'Supported. ':'Not established. ')+item[2])}`:'Choose an answer before revealing the explanation.')+'</p>'+(shape?`<p class="small-note">Published source: <a href="${item.url}">${esc(item.source)}</a>. Histogram redrawn from observations; classroom bin choices.</p>`:'');el.dataset.case=idx;el.dataset.selected=selection??'';}
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.choice!==undefined){selection=b.dataset.choice;reveal=true;}else if(b.dataset.action==='next'){idx=(idx+1)%(shape?D.realCases.length:claims.length);selection=null;reveal=false;}else if(b.dataset.action==='clear'){selection=null;reveal=false;}else if(b.dataset.action==='reveal')reveal=true;
 const key=b.hasAttribute('data-choice')?'data-choice':'data-action';
 const id=b.getAttribute(key);
 render();
 el.querySelector(`[${key}="${id}"]`)?.focus({preventScroll:true});
 });render();}
function drawCheck(el){
  const data=D.handHist;
  el.innerHTML=controls(data.counts.map((_,i)=>`<label>${data.edges[i]}–&lt;${data.edges[i+1]} min <input aria-label="Bar ${i+1} frequency, ${data.edges[i]} to under ${data.edges[i+1]} minutes" data-height="${i}" type="number" min="0" max="${data.n}" step="1" required value="0"></label>`))+
    controls([button('check','Check my heights',true),button('reset','Reset')])+
    '<div data-plot></div><p class="status" role="status" aria-live="polite"></p>';
  const fields=$$('[data-height]',el),status=$('.status',el),plot=$('[data-plot]',el);
  function update(check=false){
    // Read all six fields together so an invalid edit cannot preserve an old verdict.
    el.dataset.correct='false';
    fields.forEach(field=>field.setAttribute('aria-invalid',String(!field.validity.valid)));
    const invalid=fields.findIndex(field=>!field.validity.valid);
    if(invalid!==-1){
      plot.replaceChildren();
      status.textContent=`Bar ${invalid+1} needs a whole number from 0 to ${data.n}.`;
      if(check)fields[invalid].focus();
      return;
    }
    const attempt=fields.map(field=>field.valueAsNumber);
    plot.innerHTML=hist(data.edges,attempt,{title:'Your histogram reconstruction',xlabel:'Waiting time (minutes)',ymax:Math.max(12,...attempt)});
    if(!check){
      status.textContent='Drawing updated. Press Check my heights when ready.';
      return;
    }
    const wrong=attempt.flatMap((v,i)=>v===data.counts[i]?[]:[i+1]);
    status.textContent=wrong.length?
      `Recheck bar${wrong.length>1?'s':''} ${wrong.join(', ')} against the table. Your heights total ${sum(attempt)}. The required total is ${data.n}.`:
      `All six heights match: ${data.counts.join(', ')}. On paper, check the 5-minute widths, touching bars, labels, and zero baseline.`;
    el.dataset.correct=String(wrong.length===0);
  }
  fields.forEach(field=>field.addEventListener('input',()=>update()));
  $('[data-action=check]',el).onclick=()=>update(true);
  $('[data-action=reset]',el).onclick=()=>{
    fields.forEach(field=>field.value='0');
    update();
    status.textContent='Reset. Enter your heights.';
  };
  update();
  status.textContent='Enter whole-number heights.';
}
$$('[data-chart]').forEach(el=>{const g=graph(el.dataset.chart);if(g)el.innerHTML=g;});
const builders={values:valuesBuilder,'hist-build':histBuilder,scale:scaleWidget,'bin-lab':binLab,'shape-gallery':shapeGallery,'shape-quiz':e=>quiz(e,true),evidence:e=>quiz(e,false),'draw-check':drawCheck};
$$('[data-widget]').forEach(el=>{try{builders[el.dataset.widget]?.(el);}catch(e){console.error('Activity initialization failed',el.dataset.widget,e);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFns.forEach(fn=>fn());});
function printView(el){const k=el.dataset.widget;if(k==='values')return graph('commute-dot')+'<pre class="stem-plot">0 | 5 8\n1 | 0 2 2 4 5 6 8 8\n2 | 0 0 2 4 5 6 8\n3 | 0 2 5 8\n4 | 2 8\n5 | 8\nKey: 2 | 8 = 28 minutes</pre>';if(k==='hist-build')return table(CE,CC,-1,6)+graph('commute-hist');if(k==='draw-check')return graph('shuttle')+'<p>Reference heights: 3, 7, 10, 6, 3, 1.</p>';if(k==='shape-quiz')return D.realCases.map(c=>hist(c.edges,tally(c.values,c.edges).counts,{title:c.title,xlabel:c.xlabel,ymax:c.ymax,ticks:c.axisTicks,labels:false})+'<p>'+esc(c.letter+' · '+c.why)+'</p>').join('');if(k==='evidence')return graph('commute-hist')+claims.map(c=>`<p><strong>${esc(c[0])} ${c[1]?'Supported.':'Not established.'}</strong> ${esc(c[2])}</p>`).join('');if(k==='shape-gallery')return ['symmetric','bimodal','uniform'].map(s=>hist(edges(0,80,8),D.shapeCounts[s],{title:s+'',xlabel:'Time (minutes)',ymax:16})).join('');return el.innerHTML;}
let openedBeforePrint=[];window.addEventListener('beforeprint',()=>{stopFns.forEach(fn=>fn());openedBeforePrint=$$('details').map(e=>[e,e.open]);$$('details').forEach(e=>e.open=true);$$('[data-widget]').forEach(el=>{if(el.nextElementSibling?.classList.contains('print-activity'))el.nextElementSibling.remove();const node=document.createElement('div');node.className='print-activity';node.innerHTML=printView(el);el.after(node);});});window.addEventListener('afterprint',()=>{openedBeforePrint.forEach(([el,o])=>el.open=o);$$('.print-activity').forEach(el=>el.remove());});
window.STATS_TEST={tally,edges,sum,commuteCounts:CC,graph};
})();
