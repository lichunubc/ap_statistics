/* Topic 3.4. All sampling and interval calculations stay in this tab. */
(() => {
  'use strict';
  if (!window.MHSSampling3 || !window.MHSVisitorFile) return;
  const {math, make, pretty, total, ready} = window.MHSSampling3;
  const critical = {90:1.645, 95:1.96, 99:2.576};
  const pct = value => math('percent34', value);
  const bounds = r => math('bounds34', r.lo.toFixed(4), r.hi.toFixed(4));
  const visitorCounts = window.MHSVisitorFile.counts;
  const N = total(visitorCounts), successes = total(visitorCounts.slice(6));
  const truth = successes / N;
  const qualified = (k,n) => k >= 10 && n-k >= 10;

  function interval(k, n, z) {
    const p = k / n, m = z * Math.sqrt(p * (1-p) / n);
    return {p, m, lo:p-m, hi:p+m};
  }

  // Generate the long-wait count directly. Remove the selected record on each
  // draw and restore the complete file for the next simple random sample.
  function draw(n) {
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (Math.random() * (N - i) < successes - k) k++;
    }
    return k;
  }

  // HTML marks keep their stroke weight, endpoints and label sizes on phones.
  // Visible intervals all share one scale. The table gives the same data in text.
  function plot(host, rows, reference, comparison = false) {
    const max = comparison ? .36 : Math.max(.4, Math.ceil(10 * Math.max(...rows.map(r => r.hi))) / 10);
    const position = value => 100 * value / max + '%';
    const frame = make('div', 'ci34-graph' + (comparison ? ' single' : ''));
    frame.setAttribute('aria-hidden', 'true');
    const field = make('div', 'ci34-field');
    const ticks = make('div', 'ci34-ticks');
    for (let i=0; i<=4; i++) {
      const line = make('i', 'ci34-guide');
      line.style.left = i * 25 + '%';
      field.append(line);
      ticks.append(make('span', '', pct(Number((i * 25 * max).toFixed(1)))));
    }
    if (reference !== null) {
      const marker = make('i', 'ci34-ref');
      marker.style.left = position(reference);
      field.append(marker);
    }
    for (const r of rows) {
      const miss = !comparison && reference !== null && !r.captured;
      const row = make('div', 'ci34-row' + (miss ? ' miss' : ''));
      const segment = make('span', 'ci34-line');
      segment.style.left = position(r.lo);
      segment.style.width = position(r.hi-r.lo);
      row.append(segment);
      const dot = make('i', 'ci34-dot');
      dot.style.left = position(r.p);
      row.append(dot);
      if (!comparison && reference !== null) row.append(make('span','ci34-symbol',miss ? '×' : '✓'));
      field.append(row);
    }
    frame.append(field,ticks);
    host.replaceChildren(frame);
  }

  function claim(root) {
    const get = key => root.querySelector('[data-' + key + ']');
    const size = get('size'), level = get('level'), cut = get('cut');
    const feedback = get('feedback');
    let current, target;
    function show() {
      const n = Number(size.value), k = Math.round(.18 * n), z = critical[level.value];
      current = interval(k,n,z);
      target = Number(cut.value) / 100;
      cut.setAttribute('aria-valuetext',cut.value + ' percent');
      get('value').replaceChildren(pct(cut.value));
      get('estimate').replaceChildren('Sample proportion ', math('estimate34', k,n,'0.18'));
      get('question').replaceChildren('Do the data support a long-wait rate below ',pct(cut.value),'?');
      plot(get('picture'), [current], target, true);
      get('metrics').replaceChildren(
        make('div','ci34-ends',pct(level.value),' interval ',bounds(current)),
        make('div','u3-meta',math('z34',z),math('me34',current.m.toFixed(4)),math('width34',(2*current.m).toFixed(4))));
      feedback.replaceChildren();
    }
    get('decide').addEventListener('click', () => {
      const answer = current.hi < target ?
        ['Yes.','The entire interval lies below the target. There is convincing evidence that the centre met its goal.'] :
        current.lo > target ?
        ['Evidence points the other way.','Even the lower endpoint is above the target. The data suggest the proportion of long waits exceeded the goal.'] :
        ['Insufficient evidence.','The target is a plausible value. The interval does not fall entirely below it, so we cannot conclude the goal was met.'];
      feedback.replaceChildren(make('div','u3-check',make('strong','',answer[0]),answer[1]));
    });
    for (const el of [size,level]) el.addEventListener('change',show);
    cut.addEventListener('input',show);
    get('reset').addEventListener('click',()=>{size.value='200'; level.value='95'; cut.value='20'; show();});
    show();
    ready(root);
  }

  function coverage(root) {
    const get = key => root.querySelector('[data-' + key + ']');
    const size = get('size'), level = get('level'), reveal = get('reveal');
    const counts = [];
    let attempts = 0;
    function render() {
      const n = Number(size.value), z = critical[level.value], show = reveal.checked;
      const panel = get('results'), summary = get('summary');
      const table = root.querySelector('tbody');
      const rows = [];
      let hits = 0;
      counts.forEach((k,i) => {
        const r = interval(k,n,z);
        r.captured = r.lo <= truth && truth <= r.hi;
        if (r.captured) hits++;
        if (i >= counts.length-20) rows.push({...r, k, index:i+1});
      });
      table.replaceChildren();
      get('picture').replaceChildren();
      panel.hidden = !counts.length;
      summary.replaceChildren();
      if (show) summary.append(make('strong','', 'Earlier period · ',math('truth34',truth.toFixed(4))));
      if (!attempts) {
        summary.append(make('p','', 'Draw a sample to construct the first interval.'));
        return;
      }
      const B = counts.length;
      const line = make('p','u3-status');
      if (show && B) {
        line.append(pretty(hits),' of ',pretty(B),' intervals captured the proportion (',
          pct((100*hits/B).toFixed(1)),').');
      } else {
        line.append(pretty(B), B===1 ? ' interval constructed.' : ' intervals constructed.');
      }
      summary.append(line);
      if (attempts > B) summary.append(make('p','u3-note',pretty(attempts-B),
        ' samples excluded from the interval count because fewer than ten visits occurred in one category.'));
      if (!B) return;
      get('heading').textContent = rows.length===1 ? 'First interval' : 'Latest ' + rows.length + ' intervals · newest at bottom';
      plot(get('picture'), rows, show ? truth : null);
      get('key').replaceChildren(make('span','', '● Sample proportion'));
      if (show) {
        get('key').append(make('span','', '┊ Population'),make('span','','✓ Capture'),make('span','ci34-miss','× Miss'));
      }
      for (const r of rows) {
        const tr = table.insertRow();
        const th = make('th','',pretty(r.index)); th.scope='row'; tr.append(th);
        tr.insertCell().textContent = String(r.k);
        tr.insertCell().append(bounds(r));
        tr.insertCell().textContent = show ? (r.captured ? 'Yes' : 'No') : 'Hidden';
      }
    }
    root.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>{
      const n = Number(size.value);
      for (let i = 0; i < Number(button.dataset.add); i++) {
        const k = draw(n);
        attempts++;
        if (qualified(k,n)) counts.push(k);
      }
      render();
    }));
    function clear() {
      counts.length=0; attempts=0;
      root.querySelector('details').open=false;
      render();
    }
    level.addEventListener('change',render);
    reveal.addEventListener('change',render);
    size.addEventListener('change',clear);
    get('reset').addEventListener('click',()=>{size.value='200'; level.value='95'; reveal.checked=false; clear();});
    clear();
    ready(root);
  }

  for (const root of document.querySelectorAll('.u3lab:not([data-ready])')) {
    if (root.dataset.lab==='claim') claim(root);
    if (root.dataset.lab==='coverage') coverage(root);
  }
})();
