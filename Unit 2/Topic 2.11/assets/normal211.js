/* The density drawing and the probability calculation use separate scales.
   A finite drawing window never truncates the probability calculation. */
(function () {
  'use strict';
  const bell = z => Math.exp(-z * z / 2);

  // Composite Simpson integration from 0 to |z|. Controls keep |z| ≤ 5.25.
  function cdf(z) {
    const n = 128, h = Math.abs(z) / n;
    let sum = 1 + bell(z);
    for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * bell(h * i);
    return 0.5 + Math.sign(z) * sum * h / (3 * Math.sqrt(2 * Math.PI));
  }

  function inverse(p) {
    let lo = -4, hi = 4;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (cdf(mid) < p) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function bounds(region, p) {
    if (region === 'left') return [p];
    if (region === 'right') return [1 - p];
    const tail = (region === 'between' ? 1 - p : p) / 2;
    return [tail, 1 - tail];
  }

  function probability(region, [fa, fb]) {
    if (region === 'left') return fa;
    if (region === 'right') return 1 - fa;
    if (region === 'between') return fb - fa;
    return 1 - (fb - fa);
  }

  function event(region, [a, b]) {
    if (region === 'left') return 'X < ' + a;
    if (region === 'right') return 'X > ' + a;
    if (region === 'between') return a + ' < X < ' + b;
    return 'X < ' + a + ' or X > ' + b;
  }

  // Keep fixed horizontal and vertical scales so the effects of μ and σ are visible.
  function draw(svg, mean, sd, region, [a, b], description) {
    const left = 444, right = 556;
    const x = v => 20 + (v - left) * 5;
    const y = v => 212 - 169 * 8 / sd * bell((v - mean) / sd);
    const line = (lo, hi) => {
      const steps = Math.max(1, Math.ceil((hi - lo) / 0.5));
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const v = lo + i * (hi - lo) / steps;
        points.push(x(v).toFixed(2) + ',' + y(v).toFixed(2));
      }
      return points.join(' L');
    };
    const intervals = {
      left: [[left, a]], right: [[a, right]],
      between: [[a, b]], outside: [[left, a], [b, right]]
    }[region];
    const ns = 'http://www.w3.org/2000/svg';
    const add = (tag, attrs, text) => {
      const node = document.createElementNS(ns, tag);
      for (const [attribute, value] of Object.entries(attrs)) node.setAttribute(attribute, value);
      if (text !== undefined) node.textContent = text;
      svg.appendChild(node);
    };
    svg.replaceChildren();
    svg.setAttribute('aria-label', description);
    for (const [lo, hi] of intervals) {
      add('path', {d: 'M' + x(lo) + ',212 L' + line(lo, hi) + ' L' + x(hi) + ',212 Z', fill: '#70c5c1'});
    }
    add('path', {d: 'M' + line(left, right), fill: 'none', stroke: '#173d4a', 'stroke-width': 3});
    add('path', {d: 'M20,212 H580', stroke: '#193c4b', 'stroke-width': 2});
    add('text', {x: 20, y: 32, fill: '#284954', 'font-size': 23}, 'Density');
    for (const v of [452, 476, 500, 524, 548]) {
      add('path', {d: 'M' + x(v) + ',212 v8', stroke: '#193c4b', 'stroke-width': 2});
      add('text', {x: x(v), y: 247, fill: '#193c4b', 'text-anchor': 'middle', 'font-size': 24}, v);
    }
    add('text', {x: 300, y: 281, fill: '#193c4b', 'text-anchor': 'middle', 'font-size': 23}, 'Fill volume (mL)');
    const cuts = b === undefined || a === b ? [a] : [a, b];
    for (const v of cuts) {
      const anchor = v === a && cuts.length > 1 ? 'end' : 'start';
      const pos = x(v), label = String(Number(v.toFixed(2)));
      const px = Math.max(20, Math.min(580 - label.length * 15, pos - (anchor === 'end' ? label.length * 15 + 5 : -5)));
      const py = Math.max(28, Math.min(142, y(v) - 18));
      add('path', {d: 'M' + pos + ',212 V' + (py + 5), stroke: '#834914', 'stroke-width': 3, 'stroke-dasharray': '7 5'});
      add('text', {x: px, y: py, fill: '#77400c', stroke: 'white', 'stroke-width': 5, 'paint-order': 'stroke', 'font-size': 23, 'font-weight': 600}, label);
    }
  }

  document.querySelectorAll('[data-normal211]').forEach(box => {
    if (box.dataset.enhanced) return;
    const field = key => box.querySelector('[data-n211="' + key + '"]');
    const inputs = ['mean', 'sd', 'a', 'b', 'pct'];
    const percent = q => Number((q * 100).toFixed(2)) + '%';
    function update() {
      const backward = field('mode').value === 'inverse';
      const region = field('region').value;
      const two = region === 'between' || region === 'outside';
      const [mean, sd, a, b, pct] = inputs.map(k => Number(field(k).value));
      for (const key of inputs) {
        const value = field(key).value + (key === 'pct' ? '%' : ' mL');
        field(key + '-display').textContent = value;
        field(key).setAttribute('aria-valuetext', value);
      }
      field('a').parentElement.hidden = backward;
      field('b').parentElement.hidden = backward || !two;
      field('pct').parentElement.hidden = !backward;
      field('region').options[2].textContent = backward ? 'Middle' : 'Between';
      field('region').options[3].textContent = backward ? 'Most extreme' : 'Outside';
      const levels = bounds(region, pct / 100);
      const cuts = backward ? levels.map(p => mean + sd * inverse(p))
        : (two ? [a, b].sort((v, w) => v - w) : [a]);
      const z = cuts.map(v => (v - mean) / sd);
      const area = backward ? pct / 100 : probability(region, z.map(cdf));
      const p = area === 0 || area === 1 ? String(area)
        : area < 0.00005 ? '< 0.0001' : area > 0.99995 ? '> 0.9999' : '≈ ' + area.toFixed(4);
      const eventText = event(region, cuts.map(v => Number(v.toFixed(2))));
      const message = backward ? eventText + ' mL (rounded)' : 'P(' + eventText + ') ' + (p.length === 1 ? '= ' : '') + p;
      const detail = backward
        ? 'Left area at each cutoff: ' + levels.map(percent).join(' and ') + '. Shaded: ' + pct + '%.'
        : 'Cutoff z: ' + z.map(v => Number(v.toFixed(3))).join(' and ') + '.';
      const model = 'Mean ' + mean + ' mL · SD ' + sd + ' mL';
      field('result').textContent = message;
      field('explain').textContent = detail;
      field('model').textContent = model;
      draw(field('chart'), mean, sd, region, cuts, 'Normal density. ' + model + '. Shaded region: ' + message + '. ' + detail);
    }
    box.addEventListener('input', update);
    field('reset').addEventListener('click', () => {
      for (const k of inputs) field(k).value = field(k).defaultValue;
      field('mode').value = 'area';
      field('region').value = 'between';
      box.querySelector('details').open = false;
      update();
    });
    update();
    box.dataset.enhanced = 'true';
  });
})();
