// Topic 3.12. Formulate a question, open the results and check the null model.
(() => {
  'use strict';
  const root = document.querySelector('[data-lab=pooled]');
  if (!root || root.dataset.ready || !window.MHSSampling3) return;
  const {make, math, ready} = window.MHSSampling3;
  const get = key => root.querySelector('[data-'+key+']');
  const expr = (key,...values) => math('p312'+key,...values);
  const study=get('study'), question=get('question'), swap=get('swap');
  const open=get('open'), check=get('check'), report=get('report');
  const designs = {
    audit:    [42,200,18,150],
    sparse:   [10,200,10,150],
    boundary: [12,200,8,200],
    fraction: [42,200,18,150],
    voluntary:[42,200,18,150],
    maps:     [64,100,48,100]
  };
  let reversed=false, opened=false, checked=false;
  for (const x of [0,25,50,75,100]) {
    root.querySelector('.p312-axis').append(make('span','',expr('pct',x)));
  }
  function bar(g,p) {
    const line=make('div','p312-track');
    line.setAttribute('aria-hidden','true');
    const fill=make('div','p312-fill');
    fill.style.width=(100*g.x/g.n)+'%';
    line.append(fill);
    if (checked) {
      const marker=make('span','p312-marker');
      marker.style.left=(100*p)+'%';
      line.append(marker);
    }
    return make('div','p312-row',make('div','p312-label',
      make('span','',g.name),expr('rate',g.x,g.n,(g.x/g.n).toFixed(4))),line);
  }
  function reason(label,pass,...parts) {
    const box=make('div','u3-check',make('strong','',label+(pass?' · Pass':' · Stop')),...parts);
    box.dataset.pass=String(pass);
    get('reasons').append(box);
  }
  function render() {
    const s=study.value, maps=s==='maps', voluntary=s==='voluntary';
    const [x,n,y,m]=designs[s], total=x+y, size=n+m, p=total/size;
    const rows=[
      {key:maps?'N':'H',name:maps?'New map':'Harbour',x,n,limit:10000},
      {key:maps?'O':'R',name:maps?'Old map':'Ridge',x:y,n:m,limit:s==='fraction'?120:6000}
    ];
    const focus=rows[0].name;
    question.options[0].textContent=focus+' higher?';
    question.options[1].textContent=focus+' lower?';
    if (reversed) rows.reverse();
    const [a,b]=rows, pair=a.key+b.key;
    const side=question.value==='different' ? 'different' :
      (question.value==='greater')!==reversed ? 'higher' : 'lower';
    get('description').replaceChildren(maps ?
      'Volunteers are randomly assigned to maps. Compare the proportions finding the exit in under two minutes.' :
      (voluntary?'Visitors choose whether to report their waits. ':
        'The centres take independent simple random samples of visits without replacement. ')+
        'Compare the proportions waiting more than six minutes.');
    if (s==='fraction') get('description').append(' Ridge has only ',expr('num',1200),' visits on file.');
    get('plan').replaceChildren(make('strong','',a.name+' minus '+b.name),
      make('div','p312-math',expr(pair+'null'),expr(pair+side)));
    swap.setAttribute('aria-pressed',String(reversed));
    open.textContent=opened?'Hide results':'Open results';
    open.setAttribute('aria-expanded',String(opened));
    get('evidence').hidden=!opened;
    report.hidden=!checked;
    check.textContent=checked?'Hide checks':'Check the plan';
    check.setAttribute('aria-expanded',String(checked));
    if (!opened) return;
    get('outcome').textContent=maps?'Sample success rates':'Sample long-wait rates';
    get('rates').replaceChildren(...rows.map(g=>bar(g,p)));
    get('prompt').textContent=checked?
      'The dashed lines mark the same pooled rate on both bars.' :
      'If both groups share one rate, where would you draw its line on this scale?';
    if (!checked) return;
    get('pool').replaceChildren(expr((total*10000)%size===0?'exact':'pool',total,size,p.toFixed(4)));
    get('yes').textContent=maps?'Success':'Long';
    const cells=get('cells');
    cells.replaceChildren();
    let large=true;
    for (const g of rows) {
      const th=make('th','',g.name);
      th.scope='row';
      const tr=make('tr','',th);
      // Compare whole-number products before dividing or rounding for display.
      for (const numerator of [g.n*total,g.n*(size-total)]) {
        const ok=numerator>=10*size;
        large=large && ok;
        const td=make('td',ok?'':'p312-low',expr('num',(numerator/size).toFixed(2)));
        tr.append(td);
      }
      cells.append(tr);
    }
    const fraction=maps || rows.every(g=>g.n<=g.limit);
    get('reasons').replaceChildren();
    reason('Randomization',!voluntary,voluntary?
      'Visitors with long waits may be more likely to respond. Select random samples instead.':
      maps?'The two maps were randomly assigned.':'Each centre drew its own independent random sample.');
    if (maps) {
      get('reasons').append(make('p','u3-note','Random assignment requires no sampling-fraction check.'));
    } else {
      const limit=g=>expr(g.n<=g.limit?'le':'gt',g.n,g.limit);
      reason('Sampling fractions',fraction,a.name+' ',limit(a),'. ',b.name+' ',limit(b),
        fraction?'. Both fit their limits.':'. Ridge exceeds its limit.');
    }
    reason('Expected counts',large,!large?'Ridge expects fewer than ten long waits under equal rates.':
      s==='boundary'?'Both groups expect exactly ten long waits. Ten qualifies.':
      'All four pooled expected counts are at least ten.');
    const ok=!voluntary && fraction && large;
    report.dataset.pass=String(ok);
    get('verdict').textContent=ok?'The conditions support a two-sample z-test. The evidence still needs to be evaluated.':
      'Stop here. This study does not meet all conditions for the two-sample z-test.';
  }
  function plan() { opened=checked=false; render(); }
  for (const control of [study,question]) control.addEventListener('change',plan);
  open.addEventListener('click',()=>{opened=!opened;checked=false;render();});
  check.addEventListener('click',()=>{checked=!checked;render();});
  swap.addEventListener('click',()=>{reversed=!reversed;render();});
  get('reset').addEventListener('click',()=>{
    reversed=false; study.value='audit'; question.value='greater'; plan();
  });
  render();
  ready(root);
})();
