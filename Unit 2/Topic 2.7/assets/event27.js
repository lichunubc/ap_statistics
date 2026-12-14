/* Recovered die-event explorer and linked deck diagram. All calculations are local. */
(() => {
  'use strict';
  const cases = {
    evenmultiple: {name: 'Even and multiple of 3', a: [2,4,6], b: [3,6]},
    evenodd: {name: 'Even and odd', a: [2,4,6], b: [1,3,5]},
    evengreater: {name: 'Even and at least 4', a: [2,4,6], b: [4,5,6]},
    lowhigh: {name: '1–2 and 5–6', a: [1,2], b: [5,6]}
  };
  const cardEvents = {
    either: {name:'Heart or king', regions:['heart','shared','king']},
    both: {name:'Both', regions:['shared']},
    one: {name:'Exactly one', regions:['heart','king']},
    neither: {name:'Neither', regions:['outside']}
  };

  function show(root, key) {
    const x = cases[key];
    const inter = x ? x.a.filter(v => x.b.includes(v)) : [];
    const union = x ? [...new Set([...x.a,...x.b])] : [];
    const independent = x && inter.length*6 === x.a.length*x.b.length;
    root.querySelectorAll('[data-event27-face]').forEach(li => {
      const v = Number(li.dataset.event27Face);
      const inA = x && x.a.includes(v), inB = x && x.b.includes(v);
      const type = inA && inB ? 'both' : inA ? 'a' : inB ? 'b' : 'neither';
      const labels = {both: 'Both', a: 'A only', b: 'B only', neither: 'Neither'};
      li.className = x ? 'event27-'+type : '';
      li.querySelector('small').textContent = x ? labels[type] : 'Choose events';
    });
    const fields = {
      marginal: x && x.a.length+'/6',
      conditional: x && inter.length+'/'+x.b.length,
      intersection: inter.length ? '{'+inter.join(', ')+'}' : '∅ (empty)',
      joint: inter.length+'/6',
      product: x && '('+x.a.length+'/6) × ('+x.b.length+'/6) = '+x.a.length*x.b.length+'/36',
      independent: independent ? 'Yes' : 'No',
      union: union.length+'/6',
      disjoint: inter.length ? 'No' : 'Yes'
    };
    for (const [field,value] of Object.entries(fields)) {
      root.querySelector('[data-event27-'+field+']').textContent = x ? value : '—';
    }
    root.querySelector('[data-event27-status]').textContent = x
      ? x.name+'. The chance of A '+(independent ? 'stays the same' : 'changes')+
        ' ('+fields.marginal+' before the clue, '+fields.conditional+' given B). The events are '+
        (independent ? 'independent' : 'dependent')+' and '+(inter.length ? 'overlap' : 'are disjoint')+
        '. The chance of at least one is '+fields.union+'.'
      : 'No pair selected. Choose a pair to compare independence and overlap.';
  }

  function showCards(root,key) {
    const current = cardEvents[key];
    const counts = [];
    root.querySelectorAll('[data-cards27-region]').forEach(region => {
      const selected = Boolean(current && current.regions.includes(region.dataset.cards27Region));
      region.classList.toggle('event27-marked', selected);
      if (selected) counts.push(Number(region.querySelector('text').textContent));
    });
    const total = counts.reduce((a,b) => a+b, 0);
    root.querySelector('[data-cards27-status]').textContent = current
      ? current.name+'. '+counts.join(' + ')+(counts.length>1 ? ' = '+total : '')+
        (total===1 ? ' card' : ' cards')+' out of 52. Probability '+total+'/52.'
      : 'Choose an event to mark the counts that belong to it.';
  }

  function install(root, prefix, render) {
    if (root.dataset.enhanced === 'true') return;
    const choices = root.querySelectorAll('[data-'+prefix+'-choice]');
    function change(key) {
      choices.forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-'+prefix+'-choice') === key)));
      render(root, key);
    }
    choices.forEach(b => b.addEventListener('click', () => change(b.getAttribute('data-'+prefix+'-choice'))));
    root.querySelector('[data-'+prefix+'-reset]').addEventListener('click', () => change(null));
    change(null);
    root.dataset.enhanced = 'true';
  }

  function start() {
    document.querySelectorAll('[data-event27]').forEach(root => install(root, 'event27', show));
    document.querySelectorAll('[data-cards27]').forEach(root => install(root, 'cards27', showCards));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
