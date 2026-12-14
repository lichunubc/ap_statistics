/* Maple Hill School, Topic 2.10. The trial stream matches the classroom slides. */
(() => {
  'use strict';

  const sim = document.querySelector('[data-b210-sim]');
  const model = document.querySelector('[data-b210-model]');
  if (!sim || !model) return;

  function masses(n, p) {
    // Each new trial adds either zero or one success to the previous count.
    const values = Array(n + 1).fill(0);
    values[0] = 1;
    for (let trial = 1; trial <= n; ++trial) {
      for (let k = trial; k > 0; --k) {
        values[k] = values[k] * (1 - p) + values[k - 1] * p;
      }
      values[0] *= 1 - p;
    }
    return values;
  }

  function prob(x) {
    if (x > 0 && x < 0.000005) return x.toExponential(2);
    if (x > 0.999995 && x < 1 - 1e-14) return '> 0.99999';
    return x.toFixed(5);
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function tableRow(body, cells) {
    const tr = document.createElement('tr');
    const th = element('th', cells[0]);
    th.scope = 'row';
    tr.append(th);
    for (const cell of cells.slice(1)) tr.append(element('td', cell));
    body.append(tr);
  }

  // HTML scales with text and viewport. The adjacent native table carries
  // the same information, including every individual count, for nonvisual use.
  function draw(parent, values, included, markers = []) {
    const chart = parent.querySelector('[data-chart]');
    const max = Math.max(...values, ...markers);
    const ceiling = max > 0.6 ? 1 : max > 0.4 ? 0.6 : 0.4;
    chart.replaceChildren();
    chart.classList.toggle('b210-dense', values.length > 11);
    for (let i = 0; i <= 4; i++) {
      const tick = element('span', '', 'b210-tick');
      tick.style.bottom = (i * 25) + '%';
      tick.append(element('span', Math.round(i * 25 * ceiling) + '%'));
      chart.append(tick);
    }
    values.forEach((v, k) => {
      const column = element('div', '', 'b210-column');
      if (included(k)) column.classList.add('b210-in');
      const bar = element('span', '', 'b210-bar');
      bar.style.height = 100 * v / ceiling + '%';
      column.append(bar, element('span', k, 'b210-x'));
      if (markers.length) {
        const mark = element('span', '', 'b210-mark');
        mark.style.bottom = 100 * markers[k] / ceiling + '%';
        column.append(mark);
      }
      chart.append(column);
    });
  }

  // Mulberry32 with the same seed as the free-throw lesson.
  let state, sets, counts;
  const target = masses(5, 0.7);
  const compare = sim.querySelector('[data-compare]');
  const last = sim.querySelector('[data-last]');
  function digit() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor(10 * ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  }

  function renderRun() {
    const values = counts.map(f => sets ? f / sets : 0);
    const show = compare.checked;
    draw(sim, values, k => k === 3, show ? target : []);
    const body = sim.querySelector('tbody');
    body.replaceChildren();
    sim.querySelector('[data-exact]').hidden = !show;
    counts.forEach((f, k) => {
      const cells = [k, f, sets ? prob(values[k]) : '—'];
      if (show) cells.push(prob(target[k]));
      tableRow(body, cells);
    });

    let result = 'No sets yet. Try one set of five shots.';
    if (sets) {
      const mean = values.reduce((a, v, k) => a + k * v, 0);
      const variance = values.reduce((a, v, k) => a + (k - mean) ** 2 * v, 0);
      result = 'Exactly three makes in ' + counts[3] +
        ' of ' + sets + ' sets. Estimate ' + prob(values[3]) + '. ' +
        'Mean ' + mean.toFixed(3) + ' and empirical SD ' +
        Math.sqrt(variance).toFixed(3) + ' makes.';
    }
    if (show) result += ' Model probability of exactly three makes is 0.30870.';
    const output = sim.querySelector('[data-result]');
    output.replaceChildren();
    if (sets) output.append(element('span', last.textContent + ' ', 'visually-hidden'));
    output.append(result);
  }

  function run(amount) {
    const digits = [];
    let makes;
    for (let i = 0; i < amount; ++i) {
      makes = 0;
      for (let j = 0; j < 5; ++j) {
        digits[j] = digit();
        if (digits[j] < 7) ++makes;
      }
      counts[makes]++;
    }
    sets += amount;
    last.replaceChildren();
    digits.forEach((d, i) => {
      const shot = element('span', d + ' · ' + (d < 7 ? 'S' : 'F') + ' ', 'b210-shot');
      shot.style.setProperty('--shot', i);
      if (d < 7) shot.classList.add('b210-make');
      last.append(shot);
    });
    last.append(element('span', ' Last set had ' + makes + (makes === 1 ? ' make.' : ' makes.')));
    renderRun();
  }

  function resetRun() {
    state = 20261130;
    sets = 0;
    counts = Array(6).fill(0);
    compare.checked = false;
    last.textContent = 'Digits 0–6 mean S. Digits 7–9 mean F.';
    sim.querySelector('details').open = false;
    renderRun();
  }
  for (const b of sim.querySelectorAll('[data-add]')) {
    b.addEventListener('click', () => run(Number(b.dataset.add)));
  }
  sim.querySelector('[data-reset]').addEventListener('click', resetRun);
  compare.addEventListener('change', renderRun);
  resetRun();
  sim.hidden = false;

  const get = key => model.querySelector('[data-' + key + ']');
  const nField = get('n'), pField = get('p'), event = get('event');
  const start = get('k'), end = get('b');
  for (let n = 1; n <= 20; ++n) nField.add(new Option(n, n));
  for (let i = 0; i <= 20; ++i) pField.add(new Option((i / 20).toFixed(2), i / 20));

  function options(field, min, max, preferred) {
    field.replaceChildren();
    for (let k = min; k <= max; ++k) field.add(new Option(k, k));
    field.value = Math.max(min, Math.min(max, preferred));
  }

  function renderModel() {
    const n = Number(nField.value), p = Number(pField.value);
    const k = Number(start.value), b = Number(end.value);
    const mode = event.value;
    get('end').hidden = mode !== 'range';

    const [first, final, command] = {
      eq: [k, k, 'D.pdf(' + k + ')'],
      le: [0, k, 'D.cdf(' + k + ')'],
      lt: [0, k - 1, k ? 'D.cdf(' + (k - 1) + ')' : '0'],
      ge: [k, n, k ? '1-D.cdf(' + (k - 1) + ')' : '1'],
      gt: [k + 1, n, '1-D.cdf(' + k + ')'],
      range: [k, b, 'D.cdf(' + b + ')' + (k ? '-D.cdf(' + (k - 1) + ')' : '')]
    }[mode];

    const included = x => x >= first && x <= final;
    const values = masses(n, p);
    draw(model, values, included);
    const body = model.querySelector('tbody');
    body.replaceChildren();
    let chance = 0, total = 0;
    values.forEach((v, i) => {
      total += v;
      if (included(i)) chance += v;
      tableRow(body, [i, included(i) ? 'Yes' : 'No', prob(v), prob(total)]);
    });
    const names = first > final ? 'none' : first === final ? first : first + ' through ' + final;
    const sd = Math.sqrt(n * p * (1 - p));
    get('result').textContent = 'Included counts: ' + names + '. Probability ' +
      prob(chance) + '. Mean ' + (n * p).toFixed(2) + ' and SD ' + sd.toFixed(4) + ' successes.';
    get('desmos').textContent = 'D=binomialdist(' + n + ',' + p + ')\n' + command;
  }

  function resetModel() {
    nField.value = 5;
    pField.value = 0.7;
    event.value = 'ge';
    options(start, 0, 5, 3);
    options(end, 3, 5, 4);
    model.querySelector('details').open = false;
    renderModel();
  }
  model.addEventListener('change', e => {
    if (e.target === nField) options(start, 0, Number(nField.value), Number(start.value));
    if (e.target === start || e.target === nField) {
      options(end, Number(start.value), Number(nField.value), Number(end.value));
    }
    renderModel();
  });
  get('reset').addEventListener('click', resetModel);
  resetModel();
  model.hidden = false;
})();
