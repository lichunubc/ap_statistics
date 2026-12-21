/* The claim and benchmark are chosen before any results enter the page. */
(() => {
  'use strict';
  const root = document.querySelector('[data-lab="setup"]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-' + key + ']');
  const val = (key, ...args) => math('s35' + key, ...args);
  const num = x => val('number', x);
  const feedback = get('feedback'), result = get('result'), commit = get('commit');
  const plan = [
    ['parameter', 'population', 'The goal covers all visits in the reporting period. Each wait either exceeds six minutes or it does not.'],
    ['method', 'test', 'We want to test a claim about a single proportion against a benchmark.'],
    ['null', '20', 'Express one visit out of five as a percentage.'],
    ['direction', 'less', 'The manager wants fewer long waits. Would an unusually high rate support that goal?']
  ];
  // Population, sample, observed count, random selection.
  const audits = {
    audit: [100000, 200, 36, true],
    edge: [500, 50, 8, true],
    sparse: [500, 45, 12, true],
    large: [900, 100, 18, true],
    volunteer: [100000, 100, 18, false]
  };

  function check(title, pass, ...parts) {
    const row = make('div', 'u3-check', make('strong', '', title + (pass ? ' passes' : ' fails')), ...parts);
    row.dataset.pass = String(pass);
    return row;
  }
  function compare() {
    const [N, n, k, random] = audits[get('case').value];
    const yes = n / 5, no = n - yes, sizeOK = 10*n <= N, countsOK = yes >= 10 && no >= 10;
    get('design').replaceChildren(random ? 'Simple random sample of ' : 'Voluntary reports from ',
      num(n), ' of ', num(N), random ? ' visits, without replacement.' : ' visits.');
    const exact = (100*k) % n === 0;
    get('estimate').replaceChildren(val(exact ? 'exact' : 'approx', k, n, (k / n).toFixed(exact ? 2 : 4)));
    get('observed').replaceChildren(num(k), ' and ', num(n-k));
    get('expected').replaceChildren(num(yes), ' and ', num(no));
    get('checks').replaceChildren(
      check('Randomization', random, random ? 'Visits were selected at random.' : 'Volunteers chose whether to respond.'),
      check('10% condition', sizeOK, val(sizeOK ? 'ok' : 'large', n, N, N/10)),
      check('Expected count check', countsOK,
        make('div', 's35-products', val('long', n, yes), val('short', n, no)),
        countsOK ? 'Both expected counts are at least ten.' : 'Fewer than ten long waits are expected.')
    );
    const pass = random && sizeOK && countsOK;
    get('verdict').dataset.pass = String(pass);
    get('verdict').textContent = pass ? 'All three conditions support the one-proportion z-test.' :
      'The one-proportion z-test is not justified for this audit.';
  }
  function lock(done) {
    plan.forEach(([key]) => {get(key).disabled = done;});
    commit.disabled = done;
    commit.setAttribute('aria-expanded', String(done));
    commit.textContent = done ? 'Plan recorded' : 'Check plan and reveal';
    result.hidden = !done;
  }
  commit.addEventListener('click', () => {
    const errors = plan.filter(([key, answer]) => get(key).value !== answer);
    feedback.hidden = false;
    feedback.dataset.pass = String(!errors.length);
    if (errors.length) {
      const [key, , hint] = errors[0];
      feedback.replaceChildren(make('strong', '', 'Try again before opening the audit.'), hint);
      get(key).focus();
      return;
    }
    feedback.replaceChildren(make('strong', '', 'One-sample z-test for a population proportion'),
      'The claim concerns all visits with a wait over six minutes as a share of all visits in the period.',
      make('div', 's35-products', val('null'), val('less')));
    compare();
    lock(true);
    get('case').focus({preventScroll:true});
  });
  get('case').addEventListener('change', compare);
  get('reset').addEventListener('click', () => {
    lock(false);
    plan.forEach(([key]) => {get(key).value = '';});
    get('case').value = 'audit';
    feedback.hidden = true;
    feedback.replaceChildren();
    delete feedback.dataset.pass;
    get('parameter').focus();
  });
  ready(root);
})();
