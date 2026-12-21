/* The simulated count and the continuous normal statistic have separate scales. */
(() => {
  'use strict';
  if (!window.MHSSampling3 || !window.MHSVisitorFile) return;
  const {make, total, pretty, math, ready} = window.MHSSampling3;
  const value = n => math('num36',n);
  const probability = x => math('num36',x.toFixed(4));
  const N = total(window.MHSVisitorFile.counts);
  const n = 200, long = N/5, centre = n/5;
  const svg = (tag,attrs) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    e.setAttribute('vector-effect','non-scaling-stroke');
    return e;
  };
  function canvas(panel) {
    const chart = make('div','u3-chart');
    chart.setAttribute('aria-hidden','true');
    const picture = svg('svg',{viewBox:'0 0 1000 150',preserveAspectRatio:'none'});
    chart.append(picture);
    panel.replaceChildren(chart);
    function tick(x, node) {
      const text = make('span','u3-x',node);
      text.style.left = x/10 + '%';
      chart.append(text);
    }
    function line(x,cls) {
      picture.append(svg('line',{x1:x,x2:x,y1:0,y2:150,class:cls}));
    }
    return {chart,picture,tick,line};
  }

  // Each simulated visit is removed for the remainder of this audit only.
  // Sampling binary outcomes this way gives the SRS count without generating IDs.
  function sample(random) {
    let k = 0;
    for (let i=0; i<n; i++) if (random()*(N-i) < long-k) k++;
    return k;
  }

  function nullLab(root) {
    const get = name => root.querySelector('[data-'+name+']');
    const slider = get('slider'), tail = get('tail'), shade = get('shade');
    const freq = Array(n+1).fill(0);
    let shown = false, latest = null;
    function simulate(reps,random) {
      for (let i=0; i<reps; i++) {
        latest = sample(random);
        freq[latest]++;
      }
      render();
    }
    function clear() {
      freq.fill(0);
      latest=null;
      shown=false;
      tail.value='less';
      slider.value='36';
      get('details').open=false;
    }
    function render() {
      const k = Number(slider.value), side = tail.value, distance = Math.abs(k-centre);
      const includes = x => side==='less' ? x<=k :
        side==='greater' ? x>=k : Math.abs(x-centre)>=distance;
      const B = total(freq);
      const hits = freq.reduce((s,f,x)=>s+(includes(x) ? f : 0),0);
      const output = get('outcome');
      get('alt').replaceChildren(math(side+'36'));
      get('count').replaceChildren(math('est36',k,(k/n).toFixed(3)));
      slider.setAttribute('aria-valuetext',k+' of 200 visits');
      get('total').replaceChildren(pretty(B), B===1 ? ' audit' : ' audits');
      get('details').hidden = !B;
      shade.disabled = !B;
      shade.setAttribute('aria-pressed',String(shown));
      const region = side==='both' ? 'tails' : 'tail';
      shade.textContent=(shown ? 'Hide ' : 'Show ')+region;
      const key = get('key');
      key.replaceChildren(make('span','pv36-centre','Null centre ',value(centre)),
        make('span','pv36-observed','Observed ',value(k)));
      if (shown && side==='both' && distance) key.append(make('span','pv36-mirror','Mirror ',value(2*centre-k)));
      const {chart,picture,tick,line} = canvas(get('plot'));
      // Increase the span for unusual samples. No simulated outcome is discarded.
      const first = freq.findIndex(Boolean), last = freq.findLastIndex(Boolean);
      const lo = Math.max(0,Math.min(20, B ? 10*Math.floor(first/10) : 20));
      const hi = Math.max(60,10*Math.ceil(last/10));
      const x = i => 1000*(i-lo+.5)/(hi-lo+1);
      const top = Math.max(1,...freq);
      const step = 10*Math.ceil((hi-lo)/50);
      for (let i=lo; i<=hi; i+=step) tick(x(i),value(i));
      for (const y of [0,75]) {
        picture.append(svg('line',{x1:0,x2:1000,y1:y,y2:y,class:'u3-grid'}));
      }
      if (B) {
        const label = make('span','u3-y',value(pretty(top)));
        label.style.top='0';
        chart.append(label);
      }
      const table = root.querySelector('tbody');
      table.replaceChildren();
      for (let i=0;i<=n;i++) {
        if (!freq[i]) continue;
        const h = 150*freq[i]/top, w = 830/(hi-lo+1);
        const hit = includes(i);
        picture.append(svg('rect',{x:x(i)-w/2,y:150-h,width:w,height:h,
          class:'u3-bar'+(shown && hit ? ' tail' : ''),'data-k':i}));
        const tr = table.insertRow();
        const th = make('th','',String(i)); th.scope='row'; tr.append(th);
        tr.insertCell().textContent = pretty(freq[i]);
        tr.insertCell().textContent = shown ? (hit ? 'Yes' : 'No') : 'Hidden';
      }
      line(x(centre),'pv36-null-line');
      line(x(k),'pv36-observed-line');
      if (shown && side==='both' && distance) line(x(2*centre-k),'pv36-reflection');
      get('plot').append(make('div','pv36-axis','Long waits per audit · bar height counts audits'));
      if (!B) {
        output.replaceChildren('Predict where the bars will cluster. Draw one audit to start.');
        return;
      }
      if (!shown) {
        output.replaceChildren('Latest audit had ',value(latest),
          ' long waits. Which counts are at least as extreme as the observation?');
        return;
      }
      let cutoff;
      if (side==='both') {
        cutoff = distance ? [math('low36',centre-distance),' or ',math('high36',centre+distance)] :
          ['all counts, including the centre'];
      } else cutoff = [math(side==='less' ? 'low36' : 'high36',k)];
      // Express the simulated fraction as an equality only for exact displayed decimals.
      const q = hits/B;
      const ratio = math((hits*10000)%B===0 ? 'ratio36':'approx36',pretty(hits),pretty(B),q.toFixed(4));
      const detail = make('div','u3-check',make('strong','','Count ',...cutoff),
        make('div','pv36-ratio','Estimated p-value ',ratio));
      if (!hits) detail.append('No hits yet. More simulations could reveal rare outcomes.');
      else if (B<100) detail.append('Add audits before interpreting this estimate.');
      else if (q>0 && q<.00005) detail.append('The positive estimate rounds to zero at four decimal places.');
      else if (side==='both' && !distance) detail.append('Every count is at least zero away from the centre.');
      output.replaceChildren(detail);
    }
    root.querySelectorAll('[data-add]').forEach(button=>{
      button.addEventListener('click',()=>simulate(Number(button.dataset.add),Math.random));
    });
    get('example').addEventListener('click',()=>{
      clear();
      // Park–Miller generator for a reproducible classroom demonstration.
      let seed = 20261221;
      simulate(2000,()=>{seed=16807*seed%2147483647;return seed/2147483647;});
    });
    shade.addEventListener('click',()=>{shown=!shown;render();});
    slider.addEventListener('input',render);
    tail.addEventListener('change',render);
    get('reset').addEventListener('click',()=>{clear();render();});
    clear();render();ready(root);
  }

  function normalLab(root) {
    const get = name => root.querySelector('[data-'+name+']');
    const direction = get('direction'), observed = get('z'), toggle = get('area');
    // Standard normal upper-tail areas for the absolute values in the menu.
    const upper = {0:.5,1.5:.06680720126885809,2:.02275013194817921};
    let show=false;
    function render() {
      const z = Number(observed.value), a=Math.abs(z), side=direction.value;
      const small = upper[a], left = z<=0 ? small : 1-small;
      const p = side==='both' ? 2*small : side==='less' ? left : 1-left;
      const {picture,tick,line} = canvas(get('curve'));
      const x=t=>500+125*t;
      const point=t=>x(t)+','+(150-145*Math.exp(-t*t/2));
      function path(lo,hi,fill) {
        if (hi===lo) return;
        const points=Array.from({length:201},(_,j)=>point(lo+j*(hi-lo)/200)).join(' L');
        const d=fill ? 'M'+x(lo)+',150 L'+points+' L'+x(hi)+',150 Z' : 'M'+points;
        picture.append(svg('path',{d,class:fill ? 'pv36-area' : 'pv36-curve'}));
      }
      if (show) {
        if (side!=='greater') path(-4,side==='both' ? -a:z,true);
        if (side!=='less') path(side==='both' ? a:z,4,true);
      }
      path(-4,4,false);
      const mark=t=>t<0 ? math('neg36',-t) : value(t);
      for (const t of a ? [-a,0,a] : [-2,0,2]) tick(x(t),mark(t));
      line(x(z),'pv36-observed-line');
      if (show && side==='both' && a) line(x(-z),'pv36-reflection');
      get('hypothesis').replaceChildren(math('n'+side+'36'));
      toggle.textContent = show ? 'Hide area':'Reveal area';
      toggle.setAttribute('aria-pressed',String(show));
      const answer = get('probability');
      if (!show) {
        answer.replaceChildren('The solid line marks the observation. Which side or sides should be shaded?');
        return;
      }
      const name=side==='both' ? 'double36' :
        (side==='less' ? 'left':'right')+(z<0 ? 'neg':'')+'36';
      answer.replaceChildren(make('div','u3-check',
        make('strong','',math(name,a.toFixed(2)),a ? ' ≈ ' : ' = ',probability(p)),
        side==='both' ? 'Include both tails equally far from zero.' :
        side==='less' ? 'Take the area to the left of the observed statistic.' :
        'Take the area to the right of the observed statistic.'));
    }
    toggle.addEventListener('click',()=>{show=!show;render();});
    observed.addEventListener('change',render);
    direction.addEventListener('change',render);
    get('reset').addEventListener('click',()=>{
      show=false;direction.value='less';observed.value='-1.5';render();
    });
    render();ready(root);
  }
  for (const root of document.querySelectorAll('.u3lab:not([data-ready])')) {
    if (root.dataset.lab==='null') nullLab(root);
    if (root.dataset.lab==='normal') normalLab(root);
  }
})();
