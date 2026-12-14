(() => {
  'use strict';

  function coins(root) {
    const rows = [...root.querySelectorAll('tbody tr')];
    const status = root.querySelector('[data-trials]');
    const counts = [0, 0, 0, 0];
    const tracks = rows.map(row => {
      const track = document.createElement('div');
      track.className = 'r28-track';
      track.setAttribute('aria-hidden', 'true');
      track.style.setProperty('--exact', 100 * Number(row.cells[2].textContent) + '%');
      row.cells[3].append(track);
      return track;
    });
    const proportion = number => number.toFixed(3);
    function add(n) {
      if (!n) counts.fill(0);
      let sequence, heads;
      for (let i = 0; i < n; i++) {
        sequence = '';
        heads = 0;
        for (let toss = 0; toss < 3; toss++) {
          const head = Math.random() < 0.5;
          sequence += head ? 'H' : 'T';
          if (head) heads++;
        }
        counts[heads]++;
      }
      const total = counts.reduce((a, b) => a + b);
      rows.forEach((row, x) => {
        row.cells[1].textContent = counts[x];
        const fraction = total ? counts[x] / total : 0;
        row.cells[3].firstChild.nodeValue = total ? proportion(fraction) : '—';
        tracks[x].style.setProperty('--estimate', 100 * fraction + '%');
      });
      const latest = total
        ? 'Latest set of three — ' + sequence + ' gives ' + heads + (heads === 1 ? ' head.' : ' heads.')
        : 'Each trial records one head count.';
      const successes = counts[2] + counts[3];
      status.textContent = total
        ? total + (total === 1 ? ' trial. ' : ' trials. ') + successes +
          ' with at least two heads. Estimated probability ' + proportion(successes / total) + '. ' + latest
        : '0 trials. Run a trial to start.';
    }
    root.querySelectorAll('[data-add]').forEach(button => {
      button.addEventListener('click', () => add(Number(button.dataset.add)));
    });
    root.querySelector('[data-reset]').addEventListener('click', () => add(0));
    add(0);
  }

  function days(root) {
    const low = root.querySelector('[data-low]');
    const high = root.querySelector('[data-high]');
    const left = root.querySelector('[data-left]');
    const right = root.querySelector('[data-right]');
    const result = root.querySelector('[data-interval]');
    const bars = [...root.querySelectorAll('[data-pmf] td')];
    const cumulative = [...root.querySelectorAll('[data-cdf] td')];
    const F = x => x < 0 ? 0 : Number(cumulative[x].textContent);
    function clear() {
      bars.forEach(bar => bar.classList.remove('r28-selected'));
      cumulative.forEach(cell => cell.classList.remove('r28-endpoint'));
      result.textContent = 'No bars selected. Choose endpoints and shade the interval.';
    }
    function shade() {
      clear();
      if (Number(low.value) > Number(high.value)) {
        result.textContent = 'The lower end must be at or below the upper end.';
        return;
      }
      const first = Number(low.value) + (left.checked ? 0 : 1);
      const last = Number(high.value) - (right.checked ? 0 : 1);
      if (first > last) {
        result.textContent = 'No whole day count is in this interval. Its probability is 0.';
        return;
      }
      const values = [];
      for (let x = first; x <= last; x++) {
        bars[x].classList.add('r28-selected');
        values.push(x);
      }
      cumulative[last].classList.add('r28-endpoint');
      if (first > 0) cumulative[first - 1].classList.add('r28-endpoint');
      const p = F(last) - F(first - 1);
      result.textContent = 'Included counts — ' + values.join(', ') + '. ' +
        'Cumulative probability through ' + last + ' is ' + F(last).toFixed(2) + '. ' +
        (first ? 'Subtract ' + F(first - 1).toFixed(2) + ' through ' + (first - 1) + '. ' : 'Keep every bar from 0. ') +
        'Interval probability ' + p.toFixed(2) + '.';
    }
    root.querySelectorAll('select, input').forEach(control => control.addEventListener('change', clear));
    root.querySelector('[data-shade]').addEventListener('click', shade);
    root.querySelector('[data-reset]').addEventListener('click', () => {
      low.value = '2';
      high.value = '5';
      left.checked = right.checked = false;
      clear();
    });
    result.hidden = false;
    clear();
  }

  document.querySelectorAll('[data-random28]').forEach(root => {
    if (root.dataset.enhanced) return;
    if (root.dataset.random28 === 'coins') coins(root);
    else days(root);
    root.dataset.enhanced = 'true';
    root.querySelector('.r28-live').hidden = false;
  });
})();
