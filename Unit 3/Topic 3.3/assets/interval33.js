/* Topic 3.3. Audit comparisons use a constant observed proportion of 18%. */
(() => {
  'use strict';
  const root = document.querySelector('[data-lab="interval"]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-' + key + ']');
  const val = (name, ...args) => math('i33' + name, ...args);
  const critical = {90: 1.645, 95: 1.96, 99: 2.576};
  const size = get('n'), level = get('level'), goal = get('goal'), prior = get('prior');
  const rule = get('range'), panel = get('result'), status = get('status');
  const report = get('required');
  const estimate = 0.18;
  let built = false, planned = false;

  // Fixed scale for every comparison. Label positions never depend on the CI width.
  const axis = root.querySelector('.i33-axis');
  for (const percent of [0, 9, 18, 27, 36]) {
    axis.append(make('span', '', val('pct', percent)));
  }

  function normalPicture(confidence, z) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 640 108');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const x = t => 320 + 320 * t / 3.5;
    const y = t => 103 - 98 * Math.exp(-t * t / 2);
    function path(d, name) {
      const p = document.createElementNS(svg.namespaceURI, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', name);
      p.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.append(p);
    }
    function points(a, b) {
      return Array.from({length: 201}, (_, i) => {
        const t = a + (b - a) * i / 200;
        return x(t) + ',' + y(t);
      }).join(' L');
    }
    path('M0,103 L' + points(-3.5, 3.5) + ' L640,103 Z', 'i33-tail');
    path('M' + x(-z) + ',103 L' + points(-z, z) + ' L' + x(z) + ',103 Z', 'i33-middle');
    path('M' + points(-3.5, 3.5), 'i33-outline');
    for (const t of [-z,z]) path('M' + x(t) + ',103 V3', 'i33-cutoff');
    path('M0,103 H640', 'i33-baseline');
    const picture = make('div', 'i33-picture', svg, make('b', '', val('pct', confidence)));
    picture.setAttribute('aria-hidden', 'true');
    for (const t of [-z,0,z]) {
      const tick = make('span', '', t < 0 ? val('negative', z) : val('num', t));
      tick.style.left = x(t) / 6.4 + '%';
      picture.append(tick);
    }
    get('bell').replaceChildren(picture);
    get('area').replaceChildren('On the standard normal curve, ', val('z', z),
      ' encloses the middle ', val('pct', confidence), ' between ', val('negative', z),
      ' and ', val('num', z), '. Each tail has area ', val('pct', (100 - confidence) / 2), '.');
  }

  function audit() {
    const n = Number(size.value), wins = 18 * n / 100, losses = n - wins;
    const confidence = Number(level.value), z = critical[confidence];
    get('sample').replaceChildren(val('num', wins), ' long waits and ', val('num', losses),
      ' other visits. ', val('estimate', wins, n));
    const allowed = wins >= 10 && losses >= 10 && n <= 10000;
    panel.hidden = rule.hidden = !(built && allowed);
    get('build').textContent = allowed ? (built ? 'Hide interval' : 'Build interval') :
      (built ? 'Hide explanation' : 'Check conditions');
    get('build').setAttribute('aria-controls', allowed ? 'i33-result' : 'i33-status');
    get('build').setAttribute('aria-expanded', String(built));
    if (!built) {
      status.textContent = 'The dot shows the point estimate. Predict where the two endpoints will fall.';
      return;
    }
    if (!allowed) {
      status.replaceChildren('Only ', val('num', wins), ' long waits. At least ten of each outcome are needed. Try a larger audit.');
      return;
    }
    const se = Math.sqrt(estimate * (1 - estimate) / n);
    const margin = z * se, lo = estimate - margin, hi = estimate + margin;
    rule.style.left = 100 * lo / .36 + '%';
    rule.style.width = 100 * (hi - lo) / .36 + '%';
    get('se').replaceChildren(val('se', se.toFixed(5)));
    get('margin').replaceChildren(val('margin', margin.toFixed(5)));
    get('ends').replaceChildren(val('pct', confidence), ' interval ', val('ends', lo.toFixed(4), hi.toFixed(4)));
    normalPicture(confidence, z);
    status.replaceChildren('From the estimate of ', val('pct', 18), ', move ',
      val('num', (100 * margin).toFixed(2)), ' percentage points in each direction.');
  }

  function plan() {
    report.hidden = !planned;
    if (!planned) {
      report.replaceChildren();
      return;
    }
    const z = critical[level.value], points = Number(goal.value);
    const pilot = prior.value === 'pilot', pct = pilot ? 18 : 50;
    // Use thousandths for z* and integer percentages to avoid rounding an integer bound up twice.
    const numerator = Math.round(1000 * z) ** 2 * pct * (100 - pct);
    const denominator = 1000000 * points ** 2;
    const minimum = Math.ceil(numerator / denominator);
    const params = make('div', 'i33-metrics', val('z', z), val('prior', (pct / 100).toFixed(2)),
      val('m', (points / 100).toFixed(2)));
    const answer = make('p', '', 'Minimum planned sample ', val('size', minimum), ' visits.');
    const note = make('p', 'u3-note', pilot ?
      'The achieved margin depends on how well the pilot describes the new period.' :
      'Using one half gives the largest required sample for this confidence level and margin.');
    report.replaceChildren(params, answer, note);
  }

  get('build').addEventListener('click', () => {
    built = !built;
    audit();
  });
  get('plan').addEventListener('click', () => {planned = true; plan();});
  size.addEventListener('change', audit);
  level.addEventListener('change', () => {audit(); plan();});
  prior.addEventListener('change', plan);
  goal.addEventListener('change', plan);
  get('reset').addEventListener('click', () => {
    size.value = '200'; level.value = '95'; prior.value = 'none'; goal.value = '3';
    built = false; planned = false;
    root.querySelector('.i33-reveal').open = false;
    audit(); plan();
  });
  audit(); plan();
  ready(root);
})();
