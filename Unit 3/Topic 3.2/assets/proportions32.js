(() => {
  'use strict';
  if (!window.MHSVisitorFile) return;
  const {make, total, math, num, pretty, chart, summary, ready} = window.MHSSampling3;
  const file = window.MHSVisitorFile.counts;
  const visitorRate = total(file.slice(6)) / total(file);
  const decimal = x => Number(x.toFixed(4));
  function validSize(input) {
    return input.value !== '' && input.validity.valid;
  }

  function simulate(root) {
    const get = s => root.querySelector(s);
    const nBox = get('[data-n]'), slide = get('[data-slide]'), population = get('[data-p]');
    const overlay = get('[data-overlay]'), tail = get('[data-tail]');
    const pin = get('[data-pin]'), clear = get('[data-clear]');
    const status = get('[data-status]');
    // Use basis points for comparisons to avoid rounding away a boundary of 10.
    population.querySelector('[selected]').value = String(Math.round(visitorRate * 10000));
    let n = Number(nBox.value), basis = Number(population.value);
    let kCounts = Array(n + 1).fill(0), last = [], B = 0, saved = null;
    const p = () => basis / 10000;

    function graph(n, basis, counts, isSaved) {
      const rate = basis / 10000, sd = Math.sqrt(rate * (1 - rate) / n);
      const title = make('strong','', isSaved ? 'Saved · ' : 'Sample proportions · ',
        math('p', rate), ' · ', math('n', n));
      const panel = make('div', 'u3-panel' + (isSaved ? ' saved' : ''), title);
      const values = [];
      counts.forEach((count, k) => {
        for (let j = 0; j < count; j++) values.push(k / n);
      });
      const line = summary(values, 4);
      line.append(make('span', '', pretty(values.length) + (values.length === 1 ? ' sample' : ' samples')));
      panel.append(line);
      // Scale the normal density by the spacing 1/n of possible proportions.
      const normal = v => Math.exp(-.5 * ((v - rate) / sd) ** 2) / (n * sd * Math.sqrt(2 * Math.PI));
      chart(panel, counts, {step:1/n, hi:1, ticks:[0,.25,.5,.75,1], target:rate, discrete:true,
        curve:overlay.checked && normal(rate) <= 1 ? normal : null, cutoff:tail.checked ? Math.ceil(28 * n / 100) : undefined,
        label:'Long waits per sample, out of ' + n + ' visits'});
      if (overlay.checked) {
        const model = make('p', 'u3-meta', 'Model ', math('mu', rate), ' · ', math('sd', sd.toFixed(4)));
        panel.append(model);
        if (normal(rate) > 1) panel.append(make('p', 'u3-note',
          'Curve hidden. Almost all samples fall at one end, and a scaled normal curve would exceed the percentage scale.'));
        else if (isSaved) panel.append(make('p', 'u3-note',
          n * Math.min(basis, 10000 - basis) >= 100000 ? 'Both expected counts reach ten.' :
          'Comparison only. An expected count is below ten.'));
      }
      if (tail.checked) {
        const count = total(counts.slice(Math.ceil(28 * n / 100)));
        panel.append(make('p', 'u3-meta', 'At least 0.28 in ', pretty(count), ' of ', pretty(values.length),
          ' samples (', (100 * count / values.length).toFixed(2), '%).'));
      }
      return panel;
    }
    function render() {
      const record = get('[data-record]'), strip = get('[data-strip]'), latest = get('[data-latest]');
      const checks = get('[data-counts]'), event = get('[data-tail-result]');
      pin.disabled = !B;
      clear.hidden = !saved;
      record.hidden = !B;
      latest.replaceChildren();
      strip.replaceChildren();
      get('[data-plots]').replaceChildren();
      get('[data-saved]').replaceChildren();
      status.textContent = B ? pretty(B) + (B === 1 ? ' sample' : ' samples') +
        ' · Latest group has ' + total(last) + ' long ' + (total(last) === 1 ? 'wait' : 'waits') + ' (filled dots)' :
        'Draw a group of ' + n + ' visits. How many long waits do you expect?';
      if (B) {
        const k = total(last);
        strip.classList.toggle('dense', n > 100);
        for (const bit of last) strip.append(make('i', bit ? 'long' : ''));
        latest.append(k + ' long ' + (k === 1 ? 'wait' : 'waits') + ' in ' + n + ' visits. ',
          math((10000 * k) % n === 0 ? 'equal' : 'fraction', k, n, (k / n).toFixed(4)));
        get('[data-plots]').append(graph(n, basis, kCounts, false));
      }
      if (saved) get('[data-saved]').append(graph(saved.n, saved.basis, saved.counts, true));
      checks.hidden = !overlay.checked;
      const large = n * basis >= 100000 && n * (10000 - basis) >= 100000;
      checks.dataset.pass = large;
      checks.replaceChildren(make('strong', '', large ? 'Both counts reach ten. ' : 'Use the curve only for comparison. '),
        'Expected long waits ', math('success', decimal(n * p())), ' and other visits ',
        math('failure', decimal(n * (1 - p()))), '. ',
        large ? 'A normal approximation is reasonable for these independent draws.' :
        'At least one expected count is too small for the normal approximation.');
      event.hidden = !tail.checked;
      event.replaceChildren('The solid line separates samples with at least ', num(Math.ceil(28*n/100)),
        ' long waits from the rest. Their share estimates ', math('event'), ' for the current model.');
    }
    function draw(reps) {
      const probability = p();
      for (let j = 0; j < reps; j++) {
        const bits = Array.from({length:n}, () => Number(Math.random() < probability));
        kCounts[total(bits)]++;
        last = bits;
      }
      B += reps;
      render();
    }
    function change() {
      if (!validSize(nBox)) {
        status.textContent = 'Enter a whole number of visits from 5 to 500.';
        return;
      }
      if (Number(nBox.value) === n && basis === Number(population.value)) return;
      n = Number(nBox.value); slide.value = String(n);
      basis = Number(population.value);
      const reps = Math.min(B, 2000);
      kCounts = Array(n + 1).fill(0); B = 0; last = [];
      draw(reps);
    }
    // Avoid redrawing thousands of groups during each intermediate range event.
    slide.addEventListener('input', () => {nBox.value = slide.value;});
    slide.addEventListener('change', change);
    nBox.addEventListener('change', () => {
      if (!validSize(nBox)) {
        nBox.value = String(n);
        status.textContent = 'Use a whole number from 5 to 500. The previous size has been restored.';
      } else change();
    });
    population.addEventListener('change', change);
    root.querySelectorAll('[data-add]').forEach(btn =>
      btn.addEventListener('click', () => draw(Number(btn.dataset.add))));
    for (const input of [overlay, tail]) input.addEventListener('change', render);
    pin.addEventListener('click', () => {
      saved = {n, basis, counts:kCounts.slice()};
      render(); status.textContent = 'Graph saved below. Try a different sample size or population.';
    });
    clear.addEventListener('click', () => {saved = null; render(); pin.focus({preventScroll:true});});
    get('[data-reset]').addEventListener('click', () => {
      population.value = String(Math.round(visitorRate * 10000));
      basis = Number(population.value);
      n = 20; nBox.value = slide.value = '20'; B = 0; last = []; saved = null;
      overlay.checked = tail.checked = false;
      kCounts = Array(n + 1).fill(0);
      render();
    });
    render();
    ready(root);
  }

  function conditions(root) {
    const get = s => root.querySelector(s);
    const design = get('[data-design]'), population = get('[data-pop]');
    const percent = get('[data-percent]'), size = get('[data-n]');
    const checks = get('[data-checks]'), status = get('[data-status]');
    const buttons = root.querySelectorAll('[data-size]');
    function resetAnswers() {
      checks.replaceChildren();
      buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size.value));
      status.textContent = 'Predict which checks will pass, then test the design.';
    }
    function row(label, pass, ...description) {
      const title = make('strong', '', label + (pass ? ' · Pass' : ' · Check again'));
      const item = make('div', 'u3-check', title, ...description);
      item.dataset.pass = pass;
      checks.append(item);
    }
    function check() {
      checks.replaceChildren();
      if (!validSize(size)) {
        status.textContent = 'Enter a whole number of members from 1 to 500.';
        size.focus(); return;
      }
      const n = Number(size.value), N = Number(population.value), a = parseInt(percent.value, 10);
      const random = design.value === 'srs', small = 10 * n <= N;
      const enough = n * a >= 1000 && n * (100 - a) >= 1000;
      row('Random selection', random, random ? 'Every group of this size has the same chance of selection.' :
        'Members choose whether to participate. Their delivery habits might differ from those of all members.');
      row('Sampling fraction', small, math('share', n, N, decimal(100*n/N)),
        small ? '. This is at most 10% of the list.' : '. The sample exceeds 10% of the list.');
      row('Expected counts', enough, math('success', n*a/100), ' and ', math('failure', n*(100-a)/100),
        enough ? '. Both reach ten.' : n * Math.max(a, 100 - a) < 1000 ? '. Both counts are below ten.' :
        '. The expected number of ' + (n*a < 1000 ? 'users' : 'nonusers') + ' is below ten.',
        random ? '' : ' These counts assume random sampling.');
      status.textContent = !random ? 'Use a random sample before applying this population model.' :
        !small ? 'The usual standard deviation needs a smaller sampling fraction.' :
        !enough ? 'The usual spread is reasonable, but the normal shape is not justified.' :
        'All checks pass. A normal model with the usual approximate spread is reasonable.';
    }
    for (const input of [design,population,percent,size]) input.addEventListener('input', resetAnswers);
    buttons.forEach(btn => btn.addEventListener('click', () => {size.value = btn.dataset.size;resetAnswers();}));
    get('[data-check]').addEventListener('click', check);
    get('[data-reset]').addEventListener('click', () => {
      design.value = 'srs'; population.value = '1000'; percent.value = '10%'; size.value = '99';
      resetAnswers();
    });
    resetAnswers();
    ready(root);
  }

  for (const root of document.querySelectorAll('.u3lab:not([data-ready])')) {
    if (root.dataset.lab === 'proportions') simulate(root);
    if (root.dataset.lab === 'conditions') conditions(root);
  }
})();
