/* The audit's null model is fixed. Each menu choice represents a separate plan. */
(() => {
  'use strict';
  const root = document.querySelector('[data-lab="test"]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-' + key + ']');
  const expr = (name, ...args) => math('t37' + name, ...args);
  const count = get('k'), tail = get('tail'), level = get('level');
  const run = get('run'), result = get('result');
  const n = 200, p0 = 0.20;
  const sd = Math.sqrt(p0 * (1-p0) / n);
  const cutoffs = {
    '0.01': [2.326347874,2.575829304],
    '0.05': [1.644853627,1.959963985],
    '0.10': [1.281551566,1.644853627]
  };

  // Integral of the standard normal density. The slider keeps |z| below 3.
  // Phi(z) = 1/2 + phi(z) * (z + z^3/3 + z^5/(3*5) + ...).
  function cdf(z) {
    let term = z, sum = z;
    for (let j=1; j<=40; j++) {
      term *= z*z / (2*j+1);
      sum += term;
    }
    return .5 + Math.exp(-z*z/2) * sum / Math.sqrt(2*Math.PI);
  }
  function graphic(z, side) {
    const panel = make('div','u3-chart');
    panel.setAttribute('aria-hidden','true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 800 160');
    svg.setAttribute('preserveAspectRatio','none');
    panel.append(svg);
    const x = t => 400+100*t;
    const y = t => 160-156*Math.exp(-t*t/2);
    function draw(tag,attrs) {
      const el = document.createElementNS(svg.namespaceURI,tag);
      for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
      el.setAttribute('vector-effect','non-scaling-stroke');
      svg.append(el);
    }
    function line(t,cls) {
      draw('line',{x1:x(t),x2:x(t),y1:0,y2:160,class:cls});
    }
    function trace(start,end,fill) {
      const points = Array.from({length:201},(_,i)=>{
        const t = start + (end-start)*i/200;
        return x(t) + ',' + y(t);
      }).join(' L');
      const d = fill ? 'M'+x(start)+',160 L'+points+' L'+x(end)+',160 Z' : 'M'+points;
      draw('path',{d,class:fill ? 't37-area' : 't37-curve'});
    }
    for (let i=-3; i<=3; i++) {
      line(i,'u3-grid');
      const label = make('span','u3-x',expr(i<0 ? 'neg':'num',Math.abs(i)));
      label.style.left = x(i)/8+'%';
      panel.append(label);
    }
    const two = side==='both';
    const critical = cutoffs[level.value][two ? 1 : 0];
    if (side!=='greater') trace(-4,two ? -Math.abs(z):z,true);
    if (side!=='less') trace(two ? Math.abs(z):z,4,true);
    trace(-4,4,false);
    line(z,'t37-observed');
    if (side!=='greater') line(-critical,'t37-critical');
    if (side!=='less') line(critical,'t37-critical');
    get('plot').replaceChildren(panel);
  }

  function render() {
    const k = Number(count.value), side = tail.value;
    const rate = k/n;
    count.setAttribute('aria-valuetext',k+' long waits out of '+n+' visits');
    get('plan').replaceChildren(expr('null'),expr(side),expr('level',level.value));
    get('count').replaceChildren(expr('estimate',k,rate.toFixed(3)));
    run.textContent = result.hidden ? 'Run test':'Hide results';
    run.setAttribute('aria-expanded',String(!result.hidden));
    if (result.hidden) return;

    const z = (rate-p0)/sd;
    const area = side==='both' ? 2*cdf(-Math.abs(z)) : cdf(side==='less' ? z : -z);
    const alpha = Number(level.value);
    const reject = area <= alpha;
    const rounded = area.toFixed(4);
    get('spread').replaceChildren(expr('sd'));
    get('stat').replaceChildren(expr(z<0 ? 'below' : z>0 ? 'above' : 'zero',Math.abs(z).toFixed(4)));
    graphic(z,side);
    const region = {less:'left',greater:'right',both:'double'};
    get('area').replaceChildren(expr(region[side]));
    get('pvalue').replaceChildren('p-value ',expr('num',rounded));

    const compare = expr(area===alpha ? 'eq' : reject ? 'lt':'gt',rounded,level.value);
    const action = make('strong','',compare, reject ? ' · Reject ' : ' · Fail to reject ',expr('h0'),'.');
    const relation = {less:'below',greater:'above',both:'different from'};
    const verdict = get('decision');
    verdict.dataset.reject = String(reject);
    verdict.replaceChildren(action,'The audit provides ',reject ? 'convincing':'insufficient',
      ' statistical evidence that the proportion of all visits to the centre during this period with waits over six minutes is ',
      relation[side],' ',expr('rate'),'.');
  }
  count.addEventListener('input',render);
  for (const menu of [tail,level]) menu.addEventListener('change',render);
  run.addEventListener('click',()=>{result.hidden=!result.hidden;render();});
  get('reset').addEventListener('click',()=>{
    count.value='36';
    level.value='0.05';
    tail.value='less';
    result.hidden=true;
    render();
  });
  render();
  ready(root);
})();
