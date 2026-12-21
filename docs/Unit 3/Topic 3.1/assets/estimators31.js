(() => {
  'use strict';
  const root = document.querySelector('[data-lab="timers"]');
  if (!root || root.dataset.ready || !window.MHSVisitorFile) return;
  const {make, math, num, pretty, total, summary, chart, ready} = window.MHSSampling3;
  const find = s => root.querySelector(s);
  const size = find('[data-n]'), rule = find('[data-rule]');
  const plots = find('[data-plots]'), status = find('[data-status]');
  const rows = [];
  const exact = find('[data-exact]');
  const counts = window.MHSVisitorFile.counts;
  const cappedMean = total(counts.map((c, i) => c * Math.min(i + 1, 6))) / total(counts);
  let latest;

  function panel(title, values, alternative) {
    const bins = Array(61).fill(0);
    for (const t of values) bins[Math.floor(5 * t + 1e-9)]++;
    const box = make('div', 'u3-panel' + (alternative ? ' alternative' : ''));
    box.append(make('strong','',title), summary(values, 3));
    const centre = alternative && rule.value === 'cap' ? cappedMean : 4;
    if (exact.checked) {
      box.append(make('div', 'u3-meta', make('span', '', 'Exact centre ', num(centre)),
        make('span', '', 'Bias ', centre === 4 ? num(0) : math('negative', (4 - centre).toFixed(4)), ' min'),
        centre === 4 ? 'On the target' : 'Solid line below the target'));
    }
    chart(box, bins, {step:.2, hi:12.2, centre:exact.checked ? centre : undefined, ticks:[0, 3, 6, 9, 12], target:4,
      label:title + ' in minutes, lower endpoint included'});
    plots.append(box);
  }

  function render() {
    const n = Number(size.value), capped = rule.value === 'cap';
    const waits = find('[data-waits]');
    plots.replaceChildren();
    waits.replaceChildren();
    find('[data-latest]').replaceChildren();
    find('[data-record]').hidden = !rows.length;
    exact.disabled = !rows.length;
    if (!rows.length) {
      status.textContent = 'Draw a sample to compare two estimates of the same mean.';
      return;
    }
    const last = rows.at(-1);
    status.textContent = pretty(rows.length) + (rows.length === 1 ? ' sample' : ' samples') +
      ' of ' + n + ' visits each';
    waits.append('Latest waits in minutes, sorted ');
    for (const x of latest.raw) {
      const changed = capped && x > 6;
      waits.append(make('span', changed ? 'u3-over' : '', changed ? math('cap', x, 6) : num(x)));
    }
    const other = capped ? 'Timer B' : 'First draw';
    find('[data-latest]').append('Timer A gives ', num(last.mean), ' min. ', other, ' gives ',
      num(last[rule.value]), ' min.', capped ? '' : ' The first draw was recorded before sorting.');
    panel('Timer A · Full mean', rows.map(r => r.mean), false);
    panel(capped ? 'Timer B · Capped mean' : 'First draw only', rows.map(r => r[rule.value]), true);
  }

  function add(count) {
    const n = Number(size.value);
    for (let i = 0; i < count; i++) {
      latest = window.MHSVisitorFile.sample(n);
      const cap = total(latest.raw.map(x => Math.min(x, 6))) / n;
      rows.push({mean:latest.mean, cap, first:latest.first});
    }
    render();
  }
  root.querySelectorAll('[data-add]').forEach(btn =>
    btn.addEventListener('click', () => add(Number(btn.dataset.add))));
  rule.addEventListener('change', render);
  exact.addEventListener('change', render);
  size.addEventListener('change', () => {
    const reps = Math.min(rows.length, 2000);
    rows.length = 0;
    add(reps);
  });
  find('[data-reset]').addEventListener('click', () => {
    size.value = '5'; rule.value = 'cap'; exact.checked = false;
    rows.length = 0; latest = undefined;
    render();
  });
  render();
  ready(root);
})();
