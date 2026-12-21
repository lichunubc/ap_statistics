// Small plotting and MathML helpers shared by the two investigations.
(() => {
  'use strict';
  const make = (tag, cls, ...children) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.append(...children);
    return el;
  };
  const total = xs => xs.reduce((s, x) => s + x, 0);
  const pretty = x => x.toLocaleString('en-US');
  // Clone the LaTeX rendered by Pandoc. Keep semantics and TeX annotation in sync.
  const formulae = new Map();
  for (const template of document.querySelectorAll('template.u3-formulae')) {
    for (const entry of template.content.querySelectorAll('span[class^="u3-"]')) {
      formulae.set(entry.className.slice(3), entry.querySelector('math'));
    }
  }
  function math(name, ...values) {
    const node = formulae.get(name).cloneNode(true);
    const data = {'11': values[0], '22': values[1], '33': values[2]};
    for (const mn of node.querySelectorAll('mn')) {
      if (data[mn.textContent] !== undefined) mn.textContent = data[mn.textContent];
    }
    const tex = node.querySelector('annotation');
    if (tex) tex.textContent = tex.textContent.replace(/11|22|33/g, k => data[k] ?? k);
    return node;
  }
  const num = value => math('value', value);
  const svgNode = (tag, cls, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    el.setAttribute('class', cls);
    el.setAttribute('vector-effect', 'non-scaling-stroke');
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    return el;
  };
  function summary(values, digits) {
    const mean = total(values) / values.length;
    const sd = Math.sqrt(total(values.map(x => (x - mean) ** 2)) / values.length);
    const meta = make('div', 'u3-meta');
    meta.append(make('span', '', 'Mean ', num(mean.toFixed(digits))));
    if (values.length > 1) meta.append(make('span', '', 'SD ', num(sd.toFixed(digits))));
    return meta;
  }

  // Bins are centred at (i * step) for discrete values, or start there for intervals.
  // HTML ticks stay legible when the drawing area is resized.
  function chart(panel, counts, {step, hi, ticks, target, discrete, cutoff, curve, centre, label}) {
    const B = total(counts);
    const freq = counts.map(c => c / B);
    const pad = discrete ? step / 2 : 0;
    const limit = Math.max(...freq, curve ? curve(target) : 0);
    const top = Math.max(.02, Math.ceil(limit * 50) / 50);
    const x = v => 1000 * (v + pad) / (hi + 2 * pad);
    const y = f => 100 * (1 - f / top);
    const chart = make('div', 'u3-chart');
    chart.setAttribute('aria-hidden', 'true');
    const svg = svgNode('svg', '', {viewBox:'0 0 1000 100', preserveAspectRatio:'none'});
    function line(cls, x1, y1, x2, y2) {svg.append(svgNode('line', cls, {x1,y1,x2,y2}));}
    for (const q of [0, .5, 1]) {
      const f = top * q;
      line('u3-grid', 0, y(f), 1000, y(f));
      const tick = make('span', 'u3-y', Math.round(f * 100) + '%');
      tick.style.top = y(f) + '%';
      chart.append(tick);
    }
    for (const t of ticks) {
      const tick = make('span', 'u3-x', String(t));
      tick.style.left = x(t) / 10 + '%';
      chart.append(tick);
    }
    const width = x(step) - x(0);
    const ratio = discrete && counts.length < 75 ? .8 : 1;
    freq.forEach((f, i) => {
      if (!f) return;
      const centre = x(i * step + (discrete ? 0 : step / 2));
      const bar = svgNode('rect', 'u3-bar' + (i >= cutoff ? ' tail' : ''), {
        x:centre - width * ratio / 2, y:y(f), width:width * ratio, height:100 - y(f)
      });
      svg.append(bar);
    });
    if (curve) {
      const points = Array.from({length:801}, (_, i) => {
        const v = (hi + 2 * pad) * i / 800 - pad;
        return x(v) + ',' + y(curve(v));
      });
      svg.append(svgNode('polyline', 'u3-curve', {points:points.join(' ')}));
    }
    if (centre !== undefined && centre !== target) line('u3-actual', x(centre), 0, x(centre), 100);
    line('u3-centre', x(target), 0, x(target), 100);
    if (cutoff !== undefined) {
      const edge = x((cutoff - .5) * step);
      line('u3-cut', edge, 0, edge, 100);
    }
    chart.append(svg);
    const detail = make('details', '', make('summary', '', 'Frequency table'));
    // A text alternative gives all bins, including those with zero observations.
    const table = make('table', 'compact-table', make('caption','',label));
    const tr = table.createTHead().insertRow();
    for (const h of discrete ? ['Count','Proportion','Samples','Share'] : ['Minutes','Samples','Share']) {
      const th = make('th', '', h); th.scope = 'col'; tr.append(th);
    }
    const body = table.createTBody();
    counts.forEach((c, i) => {
      const row = body.insertRow();
      const text = discrete ? String(i) : (i * step).toFixed(1) + ' to <' + ((i + 1) * step).toFixed(1);
      const th = make('th', '', text); th.scope = 'row'; row.append(th);
      if (discrete) row.insertCell().textContent = (i * step).toFixed(4);
      row.insertCell().textContent = pretty(c);
      row.insertCell().textContent = (100 * c / B).toFixed(2) + '%';
    });
    const wrap = make('div', 'u3-freq', table);
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', label);
    detail.append(wrap);
    panel.append(chart, detail);
  }
  function ready(root) {
    root.querySelector('.u3-live').hidden = false;
    root.dataset.ready = 'true';
  }
  window.MHSSampling3 = Object.freeze({make, total, pretty, num, math, summary, chart, ready});
})();
