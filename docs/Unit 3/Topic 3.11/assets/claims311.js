/* Topic 3.11. The first investigation re-expresses one audit.
   The second repeats the same sampling method in two known populations. */
(() => {
  'use strict';
  if (!window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const critical = {90: 1.645, 95: 1.960, 99: 2.576};
  const value = (key, ...args) => math('c311' + key, ...args);
  const number = x => value(x < 0 ? 'neg' : 'num', Math.abs(x));
  const pct = x => value('pct', x);
  const gap = 0.08;
  const limits = ({lo, hi}) => value(hi < 0 ? 'negative' : lo < 0 ? 'mixed' : 'positive',
    Math.abs(lo).toFixed(4), Math.abs(hi).toFixed(4));

  function interval(h, r, level) {
    const a = h/200, b = r/150;
    const d = a-b;
    const margin = critical[level]*Math.sqrt(a*(1-a)/200 + b*(1-b)/150);
    const lo = d-margin, hi = d+margin;
    return {h,r,d,lo,hi,hit:lo <= gap && gap <= hi};
  }

  // Individual rows have textual equivalents beside the plot or in its table.
  function graph(host, rows, target, audit) {
    const chart = make('div', 'c311-chart' + (audit ? ' c311-single' : ''));
    chart.setAttribute('aria-hidden','true');
    const plot = make('div','c311-field');
    const ticks = make('div','c311-ticks');
    // Keep the comparison scale stable and include even rare simulated endpoints.
    const lo = audit ? -.2 : Math.min(-.2, Math.floor(10*Math.min(...rows.map(r=>r.lo)))/10);
    const hi = audit ? .2 : Math.max(.4, Math.ceil(10*Math.max(...rows.map(r=>r.hi)))/10);
    const percent = x => 100*x/(hi-lo)+'%';
    for (let i=0; i<=4; i++) {
      const guide = make('i','c311-guide');
      guide.style.left = 25*i+'%';
      plot.append(guide);
      ticks.append(make('span','',number(Number((lo + i*(hi-lo)/4).toFixed(3)))));
    }
    if (target !== null) {
      const marker = make('i','c311-marker');
      marker.dataset.marker = '';
      marker.style.left = percent(target-lo);
      plot.append(marker);
    }
    for (const row of rows) {
      const reveal = !audit && target !== null;
      const line = make('div','c311-row' + (reveal && !row.hit ? ' c311-miss' : ''));
      const range = make('i','c311-range');
      range.dataset.range = '';
      range.style.left = percent(row.lo-lo);
      range.style.width = percent(row.hi-row.lo);
      const dot = make('i','c311-dot');
      dot.style.left = percent(row.d-lo);
      line.append(range,dot);
      if (reveal) line.append(make('span','c311-symbol',row.hit ? '✓' : '×'));
      plot.append(line);
    }
    chart.append(plot,ticks);
    host.replaceChildren(chart);
  }

  function claims(root) {
    const get = name => root.querySelector('[data-'+name+']');
    const level = get('level'), direction = get('direction'), cut = get('cut');
    const swap = get('swap'), response = get('feedback');
    let reversed = false;
    function render() {
      const raw = interval(42,18,level.value);
      const view = reversed ? {d:-raw.d,lo:-raw.hi,hi:-raw.lo} : raw;
      const threshold = Number(cut.value)/100;
      const variant = reversed ? (threshold ? 'reverse' : 'zero') : '';
      get('claim').replaceChildren(value(direction.value+variant, threshold ? threshold.toFixed(2) : 0));
      get('order').textContent = reversed ? 'Ridge minus Harbour' : 'Harbour minus Ridge';
      get('confidence').replaceChildren(pct(level.value),' interval');
      get('ends').replaceChildren(limits(view));
      swap.setAttribute('aria-pressed',String(reversed));
      graph(get('plot'),[view],reversed ? -threshold : threshold,true);
      response.hidden = true;
      response.replaceChildren();
      delete response.dataset.verdict;
    }

    function decide() {
      // The claim is always chosen in Harbour-first order. Swapping axes
      // reflects the endpoints, the target and the comparison together.
      const {lo,hi} = interval(42,18,level.value);
      const t = Number(cut.value)/100;
      const side = lo > t ? 'greater' : hi < t ? 'less' : 'inside';
      const verdict = side==='inside' ? 'inconclusive' :
        direction.value==='different' || direction.value===side ? 'supported' : 'opposite';
      const labels = {supported:'The interval supports the claim.',
        inconclusive:'Insufficient evidence.',opposite:'The evidence points the other way.'};
      const explanation = side==='inside' ?
        (t===0 ? 'The interval includes zero. Equal and unequal long-wait rates are both plausible.' :
          'The interval includes the proposed gap. Other gaps are also plausible.') :
        'The whole interval lies ' + ((side==='greater') !== reversed ? 'above' : 'below') +
          ' the target in this order. ';
      response.replaceChildren(make('strong','',labels[verdict]),explanation);
      if (side!=='inside') {
        const more = side==='greater';
        if (t===0) response.append(more ? 'Harbour' : 'Ridge',
          ' has the higher estimated population long-wait rate, with convincing evidence of a difference.');
        else response.append('There is convincing evidence that the Harbour minus Ridge gap in population long-wait rates is ',
          more ? 'greater than ' : 'less than ', number(cut.value),' percentage points.');
      }
      response.dataset.verdict = verdict;
      response.hidden = false;
    }

    for (const field of [level,direction,cut]) field.addEventListener('change',render);
    swap.addEventListener('click',()=>{reversed=!reversed;render();});
    get('decide').addEventListener('click',decide);
    get('reset').addEventListener('click',()=>{
      reversed=false; level.value='95'; direction.value='greater'; cut.value='0'; render();
    });
    render();
    ready(root);
  }

  function coverage(root) {
    const get = name => root.querySelector('[data-'+name+']');
    const level = get('level'), reveal = get('reveal'), summary = get('summary');
    const table = root.querySelector('tbody'), recent = [];
    // Cumulative tallies at each level let us change levels on the original
    // samples without retaining a full history or drawing any new visits.
    const hits = {90:0,95:0,99:0};
    let attempts = 0, valid = 0;

    function sample(n,p) {
      let k = 0;
      for (let i=0; i<n; i++) if (Math.random() < p) k++;
      return k;
    }
    function draw(times) {
      for (let i=0; i<times; i++) {
        const h = sample(200,.20), r = sample(150,.12);
        attempts++;
        if (Math.min(h,200-h,r,150-r)<10) continue;
        valid++;
        for (const key of Object.keys(hits)) if (interval(h,r,key).hit) hits[key]++;
        recent.push({h,r});
        if (recent.length>20) recent.shift();
      }
      render();
    }
    function render() {
      const show = reveal.checked, captures = hits[level.value];
      summary.replaceChildren();
      Object.assign(summary.dataset,{attempts,valid,skipped:attempts-valid});
      if (show) {
        summary.dataset.hits = String(captures);
        summary.append(make('strong','', 'True gap ',value('truth')));
      } else delete summary.dataset.hits;

      get('results').hidden = !valid;
      get('plot').replaceChildren();
      table.replaceChildren();
      if (!attempts) {
        summary.append(make('p','u3-note','Draw a pair to start.'));
        return;
      }
      summary.append(make('p','u3-meta',make('span','', 'Pairs ',number(attempts)),
        make('span','','Intervals ',number(valid)), make('span','','Skipped ',number(attempts-valid))));
      if (!valid) {
        summary.append('No pairs have passed all four count checks yet. Draw more pairs.');
        return;
      }
      if (show) summary.append(make('p','u3-status',number(captures),' of ',number(valid),
        ' captured the true gap (',pct((100*captures/valid).toFixed(1)),').'));
      const rows = recent.map(({h,r})=>interval(h,r,level.value));
      get('heading').textContent = 'Harbour minus Ridge';
      graph(get('plot'),rows,show ? gap : null,false);
      const key = get('key');
      key.replaceChildren(make('span','','● Estimate'));
      if (show) key.append(make('span','c311-refkey','True gap'),make('span','','✓ Hit'),make('span','c311-miss','× Miss'));
      for (const row of rows) {
        const tr = table.insertRow();
        const th = make('th','',number(row.h),' / ',number(row.r));
        th.scope='row';
        tr.append(th);
        tr.insertCell().append(limits(row));
        tr.insertCell().textContent = show ? (row.hit ? 'Yes' : 'No') : '—';
      }
    }
    root.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>draw(Number(b.dataset.add))));
    level.addEventListener('change',render);
    reveal.addEventListener('change',render);
    get('reset').addEventListener('click',()=>{
      level.value='95'; reveal.checked=false;
      recent.length=0; attempts=valid=0;
      for (const key of Object.keys(hits)) hits[key]=0;
      root.querySelector('details').open=false;
      render();
    });
    render();
    ready(root);
  }

  for (const root of document.querySelectorAll('.u3lab:not([data-ready])')) {
    if (root.dataset.lab==='claims') claims(root);
    if (root.dataset.lab==='coverage311') coverage(root);
  }
})();
