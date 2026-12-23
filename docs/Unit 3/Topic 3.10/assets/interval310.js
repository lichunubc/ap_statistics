/* Topic 3.10. Each alternative study changes one feature of the original audit. */
(() => {
  'use strict';
  const root = document.querySelector('[data-lab="twointerval"]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-' + key + ']');
  const val = (name, ...args) => math('i310' + name, ...args);
  const signed = (x, places) => val(x < 0 ? 'neg' : 'num', Math.abs(x).toFixed(places));
  const critical = {90: 1.645, 95: 1.960, 99: 2.576};
  const design = get('design'), level = get('level'), swap = get('swap'), build = get('build');
  const range = get('range'), checks = get('checks'), result = get('result');
  const axis = root.querySelector('.i310-axis');
  let reversed = false, built = false;

  // Use the same horizontal scale in every case, including the reflected interval.
  const percent = x => (x + .20) * 250 + '%';
  for (const tick of [-.2, -.1, 0, .1, .2]) {
    axis.append(make('span', '', signed(tick, tick ? 1 : 0)));
  }

  function centre(name, long, size, population) {
    const p = long / size;
    return {name, long, size, other:size - long, limit:population / 10, p, variance:p * (1 - p) / size};
  }

  function samples(g) {
    return make('div', 'i310-group',
      make('strong', '', g.name),
      make('div', '', val('prop', g.long, g.size, g.p.toFixed(2))),
      make('div', '', val('num', g.long), ' long · ', val('num', g.other), ' other'));
  }

  function check(pass, heading, ...parts) {
    const box = make('div', 'u3-check', make('strong', '', heading + (pass ? ' · Pass' : ' · Stop')), ...parts);
    box.dataset.pass = String(pass);
    return box;
  }

  function render() {
    const study = design.value;
    const multiple = study === 'double' ? 2 : 1;
    const harbour = centre('Harbour', 42 * multiple, 200 * multiple, 100000);
    const ridge = centre('Ridge', study === 'sparse' ? 9 : 18 * multiple,
      150 * multiple, study === 'fraction' ? 1200 : 60000);
    const [first, second] = reversed ? [ridge, harbour] : [harbour, ridge];
    const estimate = first.p - second.p;
    const random = study !== 'voluntary';
    const fraction = [first, second].every(g => g.size <= g.limit);
    const counts = [first, second].every(g => g.long >= 10 && g.other >= 10);
    const allowed = random && fraction && counts;

    get('description').replaceChildren(random ?
      'Two independent simple random samples of visits, taken without replacement.' :
      'Visitors at both centres decide for themselves whether to submit their records.');
    if (study === 'fraction') get('description').append(' Ridge has just ', val('num', 1200), ' visits on file.');
    get('samples').replaceChildren(samples(first), samples(second));
    get('order').textContent = first.name + ' minus ' + second.name;
    get('estimate').replaceChildren(signed(estimate, 2));
    get('dot').style.left = percent(estimate);

    swap.setAttribute('aria-pressed', String(reversed));
    build.setAttribute('aria-expanded', String(built));
    build.textContent = built ? 'Hide work' : allowed ? 'Build interval' : 'Check conditions';
    checks.hidden = !built;
    result.hidden = range.hidden = !built || !allowed;
    checks.dataset.pass = String(allowed);
    checks.replaceChildren();
    if (!built) return;

    const limit = g => val(g.size <= g.limit ? 'le' : 'gt', g.size, g.limit);
    checks.append(
      check(random, 'Randomization', random ? 'The two samples were drawn independently at random.' :
        'Volunteers may have different wait times from other visitors. Draw random samples instead.'),
      check(fraction, 'Sampling fraction', first.name + ' ', limit(first), '. ', second.name + ' ', limit(second),
        fraction ? '. Both samples fit their limits.' : '. Ridge exceeds its limit.'),
      check(counts, 'Observed counts', counts ?
        'Each centre has at least ten long waits and at least ten other visits.' :
        'Ridge has only nine long waits. The other centre cannot make up the shortfall.')
    );
    if (!allowed) return;

    const se = Math.sqrt(first.variance + second.variance);
    const z = critical[level.value];
    const margin = z * se;
    const lo = estimate - margin, hi = estimate + margin;
    // Preserve MathML minus operators, even when only one endpoint is negative.
    const signs = hi < 0 ? 'negends' : lo < 0 ? 'mixedends' : 'posends';
    range.style.left = percent(lo);
    range.style.width = (hi - lo) * 250 + '%';
    get('se').replaceChildren(val('se', se.toFixed(5)));
    get('critical').replaceChildren(val('critical', z.toFixed(3)));
    get('margin').replaceChildren(val('margin', margin.toFixed(5)));
    get('confidence').replaceChildren(val('pct', level.value), ' interval');
    get('ends').replaceChildren(val(signs, Math.abs(lo).toFixed(4), Math.abs(hi).toFixed(4)));
  }

  for (const menu of [design, level]) menu.addEventListener('change', render);
  swap.addEventListener('click', () => {reversed = !reversed; render();});
  build.addEventListener('click', () => {built = !built; render();});
  get('reset').addEventListener('click', () => {
    reversed = built = false;
    design.value = 'audit';
    level.value = '95';
    render();
  });
  render();
  ready(root);
})();
