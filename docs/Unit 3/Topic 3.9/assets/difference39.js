// One record represents a draw from each of two independent populations.
(() => {
  'use strict';
  const root = document.querySelector('[data-lab="difference"]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-' + key + ']');
  const expr = (name, ...args) => math('d39' + name, ...args);
  const signed = (x, digits) => expr(x < 0 ? 'neg' : 'num', Math.abs(x).toFixed(digits));
  const percent = f => expr('percent', (100*f).toFixed(2));
  const scaled = key => Math.round(Number(get(key).value)*100);
  let n1, n2, a, b, reversed = false, show = false;
  let k1, k2, repetitions;
  // Integer cross-products preserve exact ties even with unequal sample sizes.
  // Store their frequencies so a change of order can reuse every pair of samples.
  const frequencies = new Map();

  function sample(n, p) {
    let count = 0;
    for (let i=0; i<n; i++) if (Math.random() < p) count++;
    return count;
  }

  function draw(howMany) {
    for (let i=0; i<howMany; i++) {
      k1 = sample(n1, a/100);
      k2 = sample(n2, b/100);
      const delta = k1*n2-k2*n1;
      frequencies.set(delta, (frequencies.get(delta) || 0) + 1);
    }
    repetitions += howMany;
    render();
  }

  function plot(sign, mu, sd, overlay) {
    const panel = make('div', 'u3-panel');
    const den = n1*n2;
    // Bin widths are multiples of the attainable spacing for every menu pair.
    const scale = n1===50 || n2===50 || (n1===150 && n2===150) ? 50 : 100;
    const bins = new Map();
    let sum = 0, below = 0;
    for (const [delta, count] of frequencies) {
      const value = sign * delta;
      sum += value * count;
      if (value < 0) below += count;
      // Half-open bins avoid a spurious dip in the central bar. Classify in
      // Harbour-first order and then reflect the whole bin when reversing.
      const i = sign * Math.floor(delta*scale/den + .5);
      bins.set(i, (bins.get(i) || 0) + count);
    }
    const mean = sum / den / repetitions;
    let squared = 0;
    for (const [delta, count] of frequencies) squared += count * (sign*delta/den - mean)**2;
    const meta = make('div','u3-meta',make('span','','Mean ',signed(mean,4)));
    if (repetitions > 1) meta.append(make('span','','SD ',signed(Math.sqrt(squared/repetitions),4)));
    panel.append(make('strong','','Simulated differences'),meta);

    // Keep the same horizontal scale for the lesson's sample-size comparison.
    // Expand it when necessary so even rare observations stay in view.
    const middle = Math.abs(mu) <= .12 ? 0 : sign*Math.round((a-b)*scale/100);
    const margin = Math.max(.24, Math.abs(mu-middle/scale) + 3*sd);
    const radius = Math.max(Math.ceil(margin*scale/2)*2,
      ...Array.from(bins.keys(), i=>2*Math.ceil(Math.abs(i-middle)/2)));
    // Shift the window at the support limits. A difference cannot exceed one.
    const centre = Math.max(-scale+radius,Math.min(scale-radius,middle));
    const lo = Math.max(-scale,centre-radius), hi = Math.min(scale,centre+radius);
    const density = t => Math.exp(-.5*((t-mu)/sd)**2)/(sd*Math.sqrt(2*Math.PI)*scale);
    const peak = Math.max(...bins.values())/repetitions;
    const top = Math.ceil(20*Math.max(peak,overlay ? density(mu) : 0))/20;
    const x = v => 1000*(v*scale-lo+.5)/(hi-lo+1);
    const y = f => 100*(1-f/top);
    const chart = make('div','u3-chart');
    chart.setAttribute('aria-hidden','true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1000 100');
    svg.setAttribute('preserveAspectRatio','none');
    function add(tag,cls,attrs) {
      const el = document.createElementNS(svg.namespaceURI,tag);
      el.setAttribute('class',cls);
      el.setAttribute('vector-effect','non-scaling-stroke');
      for (const [name,val] of Object.entries(attrs)) el.setAttribute(name,val);
      svg.append(el);
    }
    for (const f of [0,top/2,top]) {
      add('line','u3-grid',{x1:0,x2:1000,y1:y(f),y2:y(f)});
      const tick = make('span','u3-y',expr('percent',Number((f*100).toFixed(1))));
      tick.style.top = y(f)+'%';
      chart.append(tick);
    }
    for (let i=lo; i<=hi; i+=(hi-lo)/4) {
      const tick = make('span','u3-x',signed(i/scale,2));
      tick.style.left = x(i/scale)/10+'%';
      chart.append(tick);
    }
    const width = 1000/(hi-lo+1);
    for (const [i,count] of bins) {
      const height = y(count/repetitions);
      add('rect','u3-bar',{x:x(i/scale)-width*.48, y:height, width:width*.96, height:100-height});
    }
    if (lo<=0 && hi>=0) add('line','u3-cut',{x1:x(0),x2:x(0),y1:0,y2:100});
    if (overlay) {
      const points = Array.from({length:401},(_,i)=>{
        const t = (lo-.5+(hi-lo+1)*i/400)/scale;
        return x(t)+','+y(density(t));
      });
      add('polyline','u3-curve',{points:points.join(' ')});
    }
    if (show) add('line','u3-centre',{x1:x(mu),x2:x(mu),y1:0,y2:100});
    chart.append(svg);
    const axis = make('div','d39-axis',reversed ? 'Ridge minus Harbour' : 'Harbour minus Ridge');
    const key = make('div','d39-key');
    if (lo<=0 && hi>=0) key.append(make('span','d39-zero','Zero'));
    if (show) key.append(make('span','d39-target','Population difference'));
    if (overlay) key.append(make('span','d39-normal','Normal model'));
    panel.append(chart,axis,key);
    const ties = frequencies.get(0) || 0;
    panel.append(make('div','u3-meta',
      make('span','','Below zero ',percent(below/repetitions)),
      make('span','','Tied ',percent(ties/repetitions)),
      make('span','','Above zero ',percent((repetitions-below-ties)/repetitions))));
    const details = make('details','',make('summary','','Frequency table'));
    const table = make('table','compact-table');
    const head = table.createTHead().insertRow();
    for (const title of ['Centre','Pairs','Share']) {
      const th = make('th','',title);
      th.scope='col';
      head.append(th);
    }
    const body = table.createTBody();
    for (let i=lo; i<=hi; i++) {
      const count = bins.get(i) || 0;
      const row = body.insertRow();
      const th = make('th','',signed(i/scale,2));
      th.scope='row';
      row.append(th);
      row.insertCell().append(expr('num',count));
      row.insertCell().append(percent(count/repetitions));
    }
    const scroll = make('div','u3-freq',table);
    scroll.tabIndex = 0;
    scroll.setAttribute('role','region');
    scroll.setAttribute('aria-label','Simulated differences by bin centre');
    details.append(make('p','','Each bar groups differences rounded to the nearest ',
      signed(1/scale,2),'. In Harbour minus Ridge order, halfway values go to the larger centre. Reversing the order reflects the bins. Sign summaries use the original values.'),scroll);
    panel.append(details);
    get('plot').replaceChildren(panel);
  }

  function render() {
    const sign = reversed ? -1 : 1;
    const mu = sign*(a-b)/100;
    const sd = Math.sqrt((a*(100-a)/n1+b*(100-b)/n2)/10000);
    const counts = [n1*a,n1*(100-a),n2*b,n2*(100-b)];
    const pass = counts.every(c=>c>=1000);
    get('status').replaceChildren(reversed?'Ridge minus Harbour · ':'Harbour minus Ridge · ',
      expr('num',repetitions),repetitions===1?' sample pair':' sample pairs');
    get('swap').setAttribute('aria-pressed',String(reversed));
    get('latest').hidden = !repetitions;
    if (repetitions) {
      get('x1').replaceChildren(expr('rate',k1,n1,(k1/n1).toFixed(4)));
      get('x2').replaceChildren(expr('rate',k2,n2,(k2/n2).toFixed(4)));
      get('difference').replaceChildren(signed(sign*(k1*n2-k2*n1)/(n1*n2),4));
      plot(sign, mu, sd, show && pass);
    } else {
      get('plot').replaceChildren();
      for (const key of ['x1','x2','difference']) get(key).replaceChildren();
    }
    get('theory').hidden = !show;
    get('model').textContent = show?'Hide model':'Show model';
    get('model').setAttribute('aria-expanded',String(show));
    if (!show) return;
    get('mu').replaceChildren(expr(mu<0?'muneg':'mu',Math.abs(mu).toFixed(2)));
    get('sd').replaceChildren(expr('sd',sd.toFixed(4)));
    const check = get('counts');
    check.dataset.pass = String(pass);
    check.replaceChildren(make('strong','',pass?'All four counts reach ten':'Normal curve withheld'),
      make('div','','Expected long waits and other visits'));
    for (const [i,centre] of [[0,'Harbour'],[2,'Ridge']]) {
      const line = make('div','d39-line',make('span','',centre));
      for (const c of counts.slice(i,i+2)) {
        line.append(make('span',c<1000?'d39-low':'',expr('num',c/100)));
      }
      check.append(line);
    }
    check.append(make('p','u3-note',pass?
      'The two samples are independent and all four expected counts are large enough for a normal approximation.':
      'At least one expected count is below ten. Use the simulation to explore the shape.'));
  }

  function start() {
    n1 = Number(get('n1').value);
    n2 = Number(get('n2').value);
    a = scaled('p1');
    b = scaled('p2');
    repetitions = 0;
    frequencies.clear();
    render();
  }

  for (const select of root.querySelectorAll('select')) select.addEventListener('change', start);
  for (const btn of root.querySelectorAll('[data-add]')) {
    btn.addEventListener('click',()=>draw(Number(btn.dataset.add)));
  }
  get('swap').addEventListener('click',()=>{reversed=!reversed;render();});
  get('model').addEventListener('click',()=>{show=!show;render();});
  get('reset').addEventListener('click',()=>{
    get('n1').value='200'; get('n2').value='150';
    get('p1').value='0.20'; get('p2').value='0.12';
    show=false; reversed=false;
    start();
  });
  start();
  ready(root);
})();
