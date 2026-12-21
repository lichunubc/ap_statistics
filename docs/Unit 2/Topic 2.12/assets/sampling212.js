// Topic 2.12. Every observation, sample summary and assignment stays on the page.
(() => {
  'use strict';
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  const mean = xs => sum(xs) / xs.length;
  const sd = xs => {
    const m = mean(xs);
    return Math.sqrt(xs.reduce((s, v) => s + (v - m) ** 2, 0) / xs.length);
  };
  const number = n => n.toLocaleString('en-US');
  const element = (tag, content, name) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (name) node.className = name;
    return node;
  };
  function svgElement(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  // Fixed-width bins use all observations in the denominator, even in clipped tails.
  // The table exposes frequencies and both tails in text at every screen width.
  function plot(host, values, {label, lo, hi, count, ticks, mark, curve, discrete = false}) {
    const step = (hi - lo) / count;
    const bins = Array(count).fill(0);
    let left = 0, right = 0;
    for (const value of values) {
      if (value < lo) left++;
      else if (value >= hi) right++;
      else bins[Math.floor((value - lo) / step)]++;
    }
    const freq = bins.map(c => c / values.length);
    const maxFreq = Math.max(...freq, curve ? curve(10) * step : 0);
    const ceiling = Math.min(1, Math.max(1, Math.ceil(maxFreq * 10)) / 10);
    const x = v => 1000 * (v - lo) / (hi - lo);
    const y = p => 100 * (1 - p / ceiling);
    const panel = element('div', undefined, 's212-panel');
    const title = element('strong', label);
    const caption = element('p',
      'Mean ' + mean(values).toFixed(2) + ' · SD ' + sd(values).toFixed(2) +
      (left + right ? ' · Outside axis range ' + number(left + right) : ''), 's212-metrics');
    panel.append(title, caption);
    const chart = element('div', undefined, 's212-chart');
    chart.setAttribute('aria-hidden', 'true');
    const svg = svgElement('svg', {viewBox:'0 0 1000 100', preserveAspectRatio:'none'});
    const line = (x1, y1, x2, y2, cls) => svg.append(svgElement('line',
      {x1, y1, x2, y2, class:cls, 'vector-effect':'non-scaling-stroke'}));
    for (const ratio of [0, 0.5, 1]) {
      line(0, y(ratio * ceiling), 1000, y(ratio * ceiling), 's212-grid');
      const tick = element('span', Math.round(100 * ratio * ceiling) + '%', 's212-y');
      tick.style.top = (100 - 100 * ratio) + '%';
      chart.append(tick);
    }
    const width = 1000 / count;
    freq.forEach((p, i) => {
      const bar = svgElement('rect', {
        x: width * (i + (discrete ? 0.12 : 0)), width: width * (discrete ? 0.76 : 1),
        y: y(p), height: 100 - y(p), class:'s212-bar', 'vector-effect':'non-scaling-stroke'
      });
      svg.append(bar);
    });
    line(x(mark), 0, x(mark), 100, 's212-ref');
    if (curve) {
      const points = Array.from({length: 401}, (_, i) => {
        const value = lo + i / 400 * (hi - lo);
        return x(value) + ',' + y(curve(value) * step);
      });
      svg.append(svgElement('polyline', {points:points.join(' '), class:'s212-curve',
        'vector-effect':'non-scaling-stroke'}));
    }
    for (const value of ticks) {
      const tick = element('span', String(value).replace('-', '−'), 's212-x');
      tick.style.left = x(value) / 10 + '%';
      chart.append(tick);
    }
    chart.append(svg);
    const details = element('details');
    details.append(element('summary', 'Frequency table for ' + label.toLowerCase()));
    const table = element('table', undefined, 'compact-table');
    table.append(element('caption', discrete ? 'Number of allocations at each difference' :
      'Each interval includes its lower endpoint and excludes its upper endpoint.'));
    const top = table.createTHead().insertRow();
    [discrete ? 'Difference' : 'Interval', 'Count', 'Percent'].forEach(text => {
      const th = element('th', text);
      th.scope = 'col';
      top.append(th);
    });
    const body = table.createTBody();
    function row(name, amount) {
      const tr = body.insertRow();
      const th = element('th', name);
      th.scope = 'row';
      tr.append(th, element('td', number(amount)), element('td', (100 * amount / values.length).toFixed(2) + '%'));
    }
    if (left) row('Below ' + lo, left);
    bins.forEach((c, i) => {
      const a = lo + step * i;
      row(discrete ? String(a + step / 2) : a + ' to ' + (a + step), c);
    });
    if (right) row(hi + ' or above', right);
    details.append(table);
    panel.append(chart, details);
    host.append(panel);
  }

  // Whole-minute waits 1 through 12 from the classroom's 100,000-record file.
  const counts = [16810,18000,16000,14000,10000,8500,5600,4000,2900,2000,1390,800];
  const ends = counts.map((_, i) => sum(counts.slice(0, i + 1)));
  function sample(n) {
    const ids = new Set();
    while (ids.size < n) ids.add(Math.floor(Math.random() * ends[ends.length - 1]));
    const raw = Array.from(ids, id => 1 + ends.findIndex(end => id < end));
    const first = raw[0];
    raw.sort((a, b) => a - b);
    return {raw, first, mean:mean(raw), median:(raw[Math.floor((n - 1) / 2)] + raw[Math.floor(n / 2)]) / 2};
  }

  // A single visitor file and SRS procedure for the follow-up investigations in Unit 3.
  window.MHSVisitorFile = Object.freeze({sample, counts: Object.freeze(counts)});

  function builder(root, find, status, output) {
    const size = find('[data-size]'), column = find('[data-column]');
    const body = find('tbody');
    const n = () => Number(size.value);
    // Keep the two statistics for every sample, plus the individual waits for the latest one.
    const rows = [];
    let last;
    function render() {
      const key = column.value, measure = key === 'mean' ? 'mean' : 'median';
      body.replaceChildren();
      output.replaceChildren();
      find('[data-results]').hidden = !rows.length;
      if (!rows.length) {
        status.textContent = 'Draw ' + n() + ' records for the first row.';
        return;
      }
      for (let i = Math.max(0, rows.length - 4); i < rows.length; i++) {
        const row = body.insertRow();
        const id = element('th', number(i + 1));
        id.scope = 'row';
        row.append(id);
        for (const k of ['mean', 'median']) {
          const cell = row.insertCell();
          cell.textContent = String(rows[i][k]);
          if (key === k) cell.className = 's212-selected';
        }
      }
      find('[data-raw]').textContent = 'Latest sample in minutes, sorted • ' + last.join(', ');
      status.textContent = number(rows.length) + (rows.length === 1 ? ' row' : ' rows') +
        ' of ' + n() + ' waits each. Latest ' + measure + ' in minutes is ' + rows[rows.length - 1][key] +
        '. The dashed line marks the population ' + measure + ' of ' + (key === 'mean' ? 4 : 3) + ' minutes.';
      plot(output, rows.map(r => r[key]), {label:'Sample ' + measure + 's in minutes',
        lo:0, hi:12.5, count:25, ticks:[0,3,6,9,12], mark:key === 'mean' ? 4 : 3});
    }
    root.querySelectorAll('[data-rows]').forEach(btn => btn.addEventListener('click', () => {
      for (let i = 0; i < Number(btn.dataset.rows); i++) {
        const s = sample(n());
        rows.push({mean:s.mean, median:s.median});
        last = s.raw;
      }
      render();
    }));
    function clear() { rows.length = 0; last = undefined; find('[data-raw]').textContent = ''; render(); }
    column.addEventListener('change', render);
    size.addEventListener('change', clear);
    find('[data-reset]').addEventListener('click', () => {
      size.value = '5'; column.value = 'mean'; clear();
    });
    clear();
  }

  const normal = () => Math.sqrt(-2 * Math.log1p(-Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const models = {
    skew: {draw:() => -10 * Math.log1p(-Math.random()), sigma:10,
      ticks:[0,10,20,30,40], count:80, units:'minutes'},
    flat: {draw:() => 20 * Math.random(), sigma:20 / Math.sqrt(12),
      ticks:[0,5,10,15,20], count:80, units:'units'},
    peaks: {draw:() => (Math.random() < 0.5 ? 4 : 16) + normal(), sigma:Math.sqrt(37),
      ticks:[0,5,10,15,20], count:80, units:'units'},
    normal: {draw:() => 10 + 4 * normal(), sigma:4,
      ticks:[-6,2,10,18,26], count:64, units:'units'}
  };
  function compare(root, find, status, output) {
    const model = find('[data-model]'), runs = find('[data-runs]'), size = find('[data-size]');
    const overlay = find('[data-overlay]');
    let groups;
    function clear() {
      groups = [];
      output.replaceChildren();
      status.textContent = 'Predict the shape for sample sizes 1, 5 and ' + size.value + '. Then simulate.';
    }
    function draw() {
      const m = models[model.value], ticks = m.ticks;
      output.replaceChildren();
      if (!groups.length) return;
      status.textContent = model.selectedOptions[0].textContent + ' model. Population mean 10 and SD ' +
        Number(m.sigma.toFixed(2)) + '. Each graph uses ' + number(Number(runs.value)) +
        ' sample means.' + (overlay.checked ? ' The solid line shows the matching normal model.' : '');
      for (const {n, values} of groups) {
        const spread = m.sigma / Math.sqrt(n);
        const density = v => Math.exp(-0.5 * ((v - 10) / spread) ** 2) / (Math.sqrt(2 * Math.PI) * spread);
        plot(output, values, {label:'Sample means in ' + m.units + ' · n = ' + n, lo:ticks[0],
          hi:ticks[ticks.length - 1], ticks, count:m.count, mark:10, curve:overlay.checked ? density : null});
      }
    }
    find('[data-run]').addEventListener('click', () => {
      const generate = models[model.value].draw;
      groups = [1, 5, Number(size.value)].map(n => ({
        n, values:Array.from({length:Number(runs.value)}, () => {
          let total = 0;
          for (let i = 0; i < n; i++) total += generate();
          return total / n;
        })
      }));
      draw();
    });
    [model, size, runs].forEach(control => control.addEventListener('change', clear));
    overlay.addEventListener('change', draw);
    find('[data-reset]').addEventListener('click', () => {
      model.value = 'skew'; size.value = '30'; runs.value = '2000'; overlay.checked = false;
      clear();
    });
    clear();
  }

  function allocation(a) {
    const b = [1,2,3,4,5,6,7,8].filter(score => !a.includes(score));
    return {a, b, d:mean(a) - mean(b)};
  }
  function shuffle(root, find, status, output) {
    const scores = find('[data-raw]');
    let exact = false, rows = [];
    function render() {
      output.replaceChildren();
      if (!rows.length) {
        status.textContent = 'Shuffle four A and four B labels. Record one difference in means.';
        scores.textContent = 'Observed groups • A (5, 6, 7, 8) and B (1, 2, 3, 4).';
        return;
      }
      const diffs = rows.map(r => r.d);
      const tail = diffs.filter(d => d >= 4).length;
      const last = rows[rows.length - 1];
      scores.textContent = exact ? 'Each possible group of four appears once as group A.' :
        'Latest shuffle • A (' + last.a.join(', ') + ') averaged ' + mean(last.a) +
        ' and B (' + last.b.join(', ') + ') averaged ' + mean(last.b) + '. Difference ' + last.d + ' points.';
      status.textContent = (exact ? 'Exact enumeration. ' : 'Simulation. ') + 'Differences of at least 4 points • ' +
        number(tail) + ' of ' + number(diffs.length) + ' (' + (100 * tail / diffs.length).toFixed(2) + '%).';
      plot(output, diffs, {label:'Difference in mean improvement (A − B), points', lo:-4.25, hi:4.25,
        count:17, mark:4, ticks:[-4,-2,0,2,4], discrete:true});
    }
    root.querySelectorAll('[data-draw]').forEach(button => button.addEventListener('click', () => {
      if (exact) { rows = []; exact = false; }
      for (let k = 0; k < Number(button.dataset.draw); k++) {
        const ids = new Set();
        while (ids.size < 4) ids.add(1 + Math.floor(8 * Math.random()));
        rows.push(allocation([...ids].sort((a, b) => a - b)));
      }
      render();
    }));
    find('[data-exact]').addEventListener('click', () => {
      exact = true;
      rows = [];
      for (let a = 1; a <= 5; a++)
        for (let b = a + 1; b <= 6; b++)
          for (let c = b + 1; c <= 7; c++)
            for (let d = c + 1; d <= 8; d++) rows.push(allocation([a,b,c,d]));
      render();
    });
    find('[data-reset]').addEventListener('click', () => { rows = []; exact = false; render(); });
    render();
  }

  // The shared book script opens and restores all disclosures for printing.
  for (const root of document.querySelectorAll('[data-sampling212]')) {
    if (root.dataset.enhanced) continue;
    const find = selector => root.querySelector(selector);
    const initialize = {build:builder, compare, shuffle}[root.dataset.sampling212];
    initialize(root, find, find('[data-status]'), find('[data-plot]'));
    find('.s212-live').hidden = false;
    root.dataset.enhanced = 'true';
  }
})();
