/* Compare the information in the commute histogram with its source observations. */
(() => {
  'use strict';
  function setup() {
    const host = document.getElementById('commute-cutoff');
    const times = window.STATS_DATA?.commute;
    if (!host || !times?.length || !host.hidden) return;
    const find = selector => host.querySelector(selector);
    const slider = find('#cutoff-minutes');
    const reveal = find('[data-toggle-times]');
    const exact = find('#cutoff-exact');
    const bins = Array.from({length: 6}, (_, i) => {
      const lo = 10 * i, hi = lo + 10;
      const values = times.filter(t => lo <= t && t < hi);
      return {lo, hi, values, count: values.length};
    });

    function draw(cutoff) {
      // Each bar stays whole even when the threshold passes through it.
      const left = 26, base = 157, width = 64;
      const boundary = left + width * cutoff / 10;
      const labels = [];
      const bars = bins.map(({lo, hi, count}, i) => {
        const fill = lo >= cutoff ? '#087378' : hi <= cutoff ? '#fff' : 'url(#cutoff-hatch)';
        const x = left + width * i, y = base - 13 * count;
        labels.push(`<text x="${x+width/2}" y="${y-6}" font-weight="650"
                           paint-order="stroke" stroke="white" stroke-width="4">${count}</text>`);
        return `<rect x="${x}" y="${y}" width="${width}" height="${base-y}"
                      fill="${fill}" stroke="#193c4b" stroke-width="1.2"/>
                <text x="${x}" y="${base+18}">${lo}</text>`;
      }).join('');
      const description = bins.map(({lo,hi,count}) => `${lo} to under ${hi} minutes, ${count} ${count === 1 ? 'student' : 'students'}`).join('. ');
      find('[data-cutoff-plot]').innerHTML = `
        <svg viewBox="0 0 436 206" width="100%" role="img"
             aria-label="Commute histogram with cutoff at ${cutoff} minutes. ${description}."
             text-anchor="middle" fill="#193c4b" font-size="15">
          <defs><pattern id="cutoff-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#fff1ca"/>
            <path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" stroke="#895110" stroke-width="2"/>
          </pattern></defs>
          <text x="218" y="17" font-weight="650">Number of students</text>
          ${bars}
          <text x="410" y="175">60</text>
          <text x="218" y="199">Commute time (minutes)</text>
          <path d="M${boundary} 30V157" stroke="white" stroke-width="5"/>
          <path d="M${boundary} 30V157" stroke="#85224a" stroke-width="2.5" stroke-dasharray="5 3"/>
          ${labels.join('')}
        </svg>`;
    }

    function update() {
      const cutoff = Number(slider.value);
      find('[data-minutes]').textContent = cutoff;
      slider.setAttribute('aria-valuetext', cutoff + ' minutes or more');
      draw(cutoff);
      const definite = bins.reduce((n, b) => n + (b.lo >= cutoff ? b.count : 0), 0);
      const split = bins.find(b => b.lo < cutoff && cutoff < b.hi);
      find('[data-bounds]').textContent = split
        ? `At least ${cutoff} minutes? Between ${definite} and ${definite + split.count} of ${times.length}. Solid bars contribute ${definite}. The striped bar spans ${split.lo} to under ${split.hi} minutes and could add anywhere from 0 to ${split.count}.`
        : `At least ${cutoff} minutes? Exactly ${definite} of ${times.length}. The cutoff is a bin boundary, so every bar counts in full or contributes zero.`;
      const actual = times.filter(t => t >= cutoff).length;
      const inBin = split?.values.filter(t => t >= cutoff).length;
      exact.textContent = (split
        ? `Times in the striped bar (minutes) · ${split.values.join(', ')}. Number meeting the cutoff · ${inBin}. `
        : '') + `The original list gives ${actual} of ${times.length} commutes of at least ${cutoff} minutes.`;
      showTimes(false);
    }

    function showTimes(visible) {
      exact.hidden = !visible;
      reveal.setAttribute('aria-expanded', String(visible));
      reveal.textContent = visible ? 'Hide the original times' : 'Check the original times';
    }
    reveal.addEventListener('click', () => showTimes(exact.hidden));
    slider.addEventListener('input', update);
    find('[data-reset-cutoff]').addEventListener('click', () => {
      slider.value = slider.defaultValue;
      update();
    });
    update();
    host.hidden = false;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup, {once:true});
  } else {
    setup();
  }
})();
