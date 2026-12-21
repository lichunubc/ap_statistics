/* Two separate questions. What happened in one audit? How does a design perform? */
(() => {
  'use strict';
  if (!window.MHSSampling3) return;
  const {math,make,ready} = window.MHSSampling3;
  const val=(key,...args)=>math(key+'38',...args);
  const cell=(name,scope,...parts)=>{
    const c=make(name,'',...parts);
    if (scope) c.scope=scope;
    return c;
  };

  function errors(root) {
    const get = name=>root.querySelector('[data-'+name+']');
    const truth=get('truth'), feedback=get('feedback');
    const actions=root.querySelectorAll('[data-action]');
    const outcomes={
      'reject-null':['Type I error','The rate is still 20%. Moving the staff member could leave the desk short of help.'],
      'reject-alternative':['Correct decision','The rate really is below the target. The audit detected that improvement.'],
      'retain-null':['Correct decision','The benchmark holds. The manager avoided making an unsupported announcement.'],
      'retain-alternative':['Type II error','The rate is below the target, but the audit missed it. The other team loses a chance to get help.']
    };
    const cells = new Map();
    const table = make('table','compact-table');
    table.append(make('caption','','Outcomes you have checked'));
    const head=table.createTHead().insertRow();
    head.append(cell('th','col','Decision'),cell('th','col',val('p','0.20')),cell('th','col',val('p','0.14')));
    const body=table.createTBody();
    for (const [key,label] of [['reject','Reject'],['retain','Fail to reject']]) {
      const tr=body.insertRow();
      tr.append(cell('th','row',label));
      for (const state of ['null','alternative']) {
        const td=tr.insertCell();
        cells.set(key+'-'+state,td);
      }
    }
    get('matrix').append(table);
    let decision;
    function choose(key) {
      decision=key;
      const reject=key==='reject';
      actions.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.action===key)));
      get('audit').replaceChildren(
        make('div','e38-equations',val('phat',reject?30:36,reject?'0.15':'0.18'),
          val('pvalue',reject?'0.0385':'0.2398'),val('alpha','0.05')),
        make('strong','',reject?'Reject ':'Fail to reject ',val('null'),'. '),
        reject?'Move the staff member to another team.':'Keep the staff member at the desk.');
      for (const td of cells.values()) td.classList.remove('e38-current');
      feedback.replaceChildren();
    }
    function reset() {
      for (const td of cells.values()) {td.className='';td.textContent='?';}
      truth.value='null';
      choose('retain');
    }
    actions.forEach(button=>button.addEventListener('click',()=>choose(button.dataset.action)));
    truth.addEventListener('change',()=>choose(decision));
    get('reveal').addEventListener('click',()=>{
      const key=decision+'-'+truth.value;
      const [label,explanation]=outcomes[key];
      const correct=label==='Correct decision';
      const detail=make('div','u3-check',make('strong','',label),explanation);
      detail.dataset.pass=String(correct);
      feedback.replaceChildren(detail);
      const td=cells.get(key);
      td.className='e38-current '+(correct?'e38-good':'e38-error');
      td.textContent=correct?'Correct':label;
    });
    get('reset').addEventListener('click',reset);
    reset();
    ready(root);
  }

  const nullRate=.20;
  const quantile={'0.01':-2.3263478740408408,'0.05':-1.6448536269514729,'0.10':-1.2815515655446004};
  const spread=(p,n)=>Math.sqrt(p*(1-p)/n);
  // Simpson integration of the standard normal density from 0 to z.
  // Probabilities use the full model, independent of the displayed axis range.
  function cdf(z) {
    const steps=320, h=z/steps;
    let sum=0;
    for (let i=0;i<=steps;i++) {
      const t=i*h;
      const weight=i===0 || i===steps ? 1 : i%2 ? 4 : 2;
      sum+=weight*Math.exp(-t*t/2);
    }
    return .5+h*sum/(3*Math.sqrt(2*Math.PI));
  }
  function design(n,level,rate) {
    const s0=spread(nullRate,n), s1=spread(rate,n);
    const cutoff=nullRate+quantile[level]*s0;
    const power=cdf((cutoff-rate)/s1);
    return {n,level,rate,s0,s1,cutoff,power,beta:1-power};
  }
  // Use an inequality when rounding could suggest an impossible miss or certainty.
  function chance(d,key) {
    if (d.beta<.0001) return val(key==='power'?'high':'tiny');
    return val(key,d[key].toFixed(4));
  }
  function shape(tag,attrs) {
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,v] of Object.entries(attrs)) node.setAttribute(key,v);
    node.setAttribute('vector-effect','non-scaling-stroke');
    return node;
  }
  // Identical x and density scales for both sampling distributions in a pair.
  function graph(d,underNull) {
    const centre=underNull?nullRate:d.rate,sd=underNull?d.s0:d.s1;
    const x=v=>2500*v;
    const y=v=>110-105*Math.min(d.s0,d.s1)/sd*Math.exp(-.5*((v-centre)/sd)**2);
    const svg=shape('svg',{viewBox:'0 0 1000 110',preserveAspectRatio:'none','aria-hidden':'true'});
    const line=(at,style)=>svg.append(shape('line',{x1:x(at),x2:x(at),y1:0,y2:110,class:style}));
    for (const tick of [0,.1,.2,.3,.4]) line(tick,'e38-guide');
    function trace(lo,hi,cls) {
      const points=Array.from({length:301},(_,i)=>{
        const t=lo+(hi-lo)*i/300;
        return x(t)+','+y(t);
      }).join(' L');
      const path=cls==='e38-curve'?'M'+points:'M'+x(lo)+',110 L'+points+' L'+x(hi)+',110 Z';
      svg.append(shape('path',{d:path,class:cls}));
    }
    trace(0,d.cutoff,underNull?'e38-wrong':'e38-correct');
    trace(d.cutoff,.4,underNull?'e38-correct':'e38-wrong');
    trace(0,.4,'e38-curve');
    line(d.cutoff,'e38-cut');
    const label=make('div','e38-caption',
      make('strong','',underNull?'Null model':'Lower rate'),' ',val('p',centre.toFixed(2)));
    const frame=make('div','e38-frame',label,svg);
    if (!underNull) {
      const axis=make('div','e38-ticks');
      for (const t of [0,.1,.2,.3,.4]) axis.append(make('span','',val('v',t.toFixed(2))));
      frame.append(axis);
    }
    const notes = underNull ? ['Type I error','Correct'] : ['Power','Type II error'];
    const key=make('div','e38-regions',
      make('span',underNull?'bad':'good',notes[0]), make('span',underNull?'good':'bad',notes[1]));
    frame.append(key);
    return frame;
  }

  function powerLab(root) {
    const get=name=>root.querySelector('[data-'+name+']');
    const size=get('n'),level=get('level'),rate=get('rate'),panel=get('results');
    let current=null, saved=null, shown=false;
    function compare() {
      const slot=get('saved');
      slot.hidden=get('clear').hidden=!saved;
      slot.replaceChildren();
      get('pin').textContent=saved?'Replace comparison':'Save comparison';
      if (!saved) return;
      const table=make('table','compact-table');
      const header=table.createTHead().insertRow();
      header.append(cell('th','col','Design'),cell('th','col','Saved'),cell('th','col','Current'));
      const body=table.createTBody();
      for (const [name,fmt] of [
        ['Visits',d=>val('v',d.n)],
        ['Level',d=>val('v',d.level)],
        ['Lower rate',d=>val('v',d.rate.toFixed(2))],
        ['Power',d=>d.beta<.0001?val('nearone'):val('v',d.power.toFixed(4))],
        ['Type II',d=>d.beta<.0001?val('nearzero'):val('v',d.beta.toFixed(4))]
      ]) {
        body.insertRow().append(cell('th','row',name),cell('td',null,fmt(saved)),cell('td',null,fmt(current)));
      }
      slot.append(table);
    }
    function render() {
      panel.hidden=!shown;
      get('prompt').hidden=shown;
      get('show').textContent=shown?'Hide the models':'Show the two models';
      get('show').setAttribute('aria-expanded',String(shown));
      if (!shown) return;
      current=design(Number(size.value),level.value,Number(rate.value));
      get('boundary').replaceChildren('Decision boundary ',val('cut',current.cutoff.toFixed(4)));
      const scale=root.querySelector('.e38-scale');
      scale.replaceChildren(make('span','','Reject ',val('left')),make('span','','Fail to reject ',val('right')));
      get('curves').replaceChildren(graph(current,true),graph(current,false));
      get('alpha').replaceChildren(val('alpha',current.level));
      get('power').replaceChildren(chance(current,'power'));
      get('beta').replaceChildren(chance(current,'beta'));
      compare();
    }
    for (const el of [size,level,rate]) el.addEventListener('change',render);
    get('show').addEventListener('click',()=>{shown=!shown;render();});
    get('pin').addEventListener('click',()=>{saved=current;compare();});
    get('clear').addEventListener('click',()=>{saved=null;compare();});
    get('reset').addEventListener('click',()=>{
      saved=null; shown=false; size.value='200'; level.value='0.05'; rate.value='0.14';
      compare();render();
    });
    render();
    ready(root);
  }
  for (const root of document.querySelectorAll('.u3lab:not([data-ready])')) {
    if (root.dataset.lab==='errors') errors(root);
    if (root.dataset.lab==='power') powerLab(root);
  }
})();
