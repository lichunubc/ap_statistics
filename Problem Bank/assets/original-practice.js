/* Public original practice; editorial metadata stays in the structured source. */
(function(){
'use strict';
const build=(tag,klass,text)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e;};
document.querySelectorAll('[data-original-practice]').forEach(async host=>{
 const topic=host.dataset.originalPractice,url=host.dataset.bankUrl;
 const template=host.querySelector('template[data-practice-rich]'),rich=template?.content;
 let items=[],at=0;
 // Keep a short retry list only while the lesson is open. No answer is
 // persisted or sent. A retry starts with a clean question and hidden hints.
 const revisit=new Set(),drafts=new Map();
 const again=build('div','original-retry');
 again.hidden=true;
 function refreshReview(){
  again.hidden=!revisit.size;
  again.replaceChildren();
  if(!revisit.size)return;
  again.append(build('strong','','Try again without help'));
  for(const i of [...revisit].sort((a,b)=>a-b)){
   const b=build('button','original-retry-button','Question '+(i+1));
   b.type='button';b.dataset.retry=String(i);
   b.setAttribute('aria-label','Retry question '+(i+1)+' with a blank answer');
   b.addEventListener('click',()=>{
    at=i;render();
    const h=shell.querySelector('.original-question-title');
    h.focus({preventScroll:true});h.scrollIntoView({block:'start'});
   });
   again.append(b);
  }
 }
 function fieldContent(q,field,tag='div',klass=''){
  const node=build(tag,klass),compiled=rich?.querySelector(`[data-practice-id="${CSS.escape(q.id)}"] [data-field="${field}"]`);
  if(compiled){const source=tag==='span'&&compiled.children.length===1&&compiled.firstElementChild.tagName==='P'?compiled.firstElementChild:compiled;node.append(...[...source.childNodes].map(child=>child.cloneNode(true)));}
  else{const value=field.startsWith('option-')?q.options?.find(o=>o.label===field.slice(7))?.text:q[field];node.textContent=value||'';}
  return node;
 }
 const status=build('p','original-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const shell=build('div','original-shell');host.replaceChildren(shell,again,status);
 function change(index,action){
  const x=scrollX,y=scrollY;
  if(action==='reset')drafts.delete(index);
  at=index;render();
  const b=shell.querySelector(`[data-action="${action}"]`);
  const target=(!b||b.disabled)?shell.querySelector('.original-question-title'):b;
  target.focus({preventScroll:true});window.scrollTo(x,y);
 }
 function render(){
  const q=items[at],heading=build('h3','original-question-title','Question '+(at+1)+' of '+items.length),question=fieldContent(q,'prompt','div','original-prompt');
  heading.tabIndex=-1;
  let assisted=false;
  const answerArea=build('div','original-answer');let field;
  if(q.type==='mc'){
   const f=build('fieldset');f.append(build('legend','','Choose one answer'));
   for(const opt of q.options){const label=build('label','original-choice'),radio=build('input');radio.type='radio';radio.name='original-'+q.id;radio.value=opt.label;label.append(radio,document.createTextNode(' '+opt.label+'. '),fieldContent(q,'option-'+opt.label,'span'));f.append(label);}
   answerArea.append(f);field=f;
  }else{
   const label=build('label','original-response-label',q.type==='number'?'Your numerical answer':'Your written justification');
   if(q.type==='number'){field=build('input');field.type='number';field.step='any';field.autocomplete='off';field.setAttribute('aria-label','Numerical answer for question '+(at+1));}
   else{field=build('textarea');field.rows=4;field.value=drafts.get(at)||'';field.addEventListener('input',()=>drafts.set(at,field.value));field.placeholder='Explain your reasoning in context.';}
   label.append(field);answerArea.append(label);
  }
  const feedback=build('p','original-feedback','');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  const hint=fieldContent(q,'hint','div','original-hint'),solution=build('div','original-solution');hint.hidden=true;solution.hidden=true;hint.id='practice-hint-'+q.id;solution.id='practice-solution-'+q.id;
  solution.append(build('strong','',q.type==='written'?'Model answer and self-check':'Worked solution'),fieldContent(q,'solution'));if(q.rubric)solution.append(fieldContent(q,'rubric'));
  const controls=build('div','original-controls');
  function make(label,act,handler){const b=build('button','original-button',label);b.type='button';b.dataset.action=act;b.addEventListener('click',handler);controls.append(b);return b;}
  make('Previous','previous',()=>change(at-1,'previous')).disabled=at===0;
  make('Next question','next',()=>change(at+1,'next')).disabled=at===items.length-1;
  // Editing an answer invalidates the previous correctness message.
  answerArea.addEventListener('input',()=>{feedback.textContent='';});
  make('Check answer','check',()=>{
   if(q.type==='written'){
    feedback.textContent=field.value.trim()?'Compare your reasoning with the model answer and self-check.':'Write a justification first, then compare it with the model answer.';
    return;
   }
   let correct,diagnosis;
   if(q.type==='mc'){
    const v=field.querySelector('input:checked');
    if(!v){feedback.textContent='Choose an answer before checking.';return;}
    correct=v.value===q.answer;
    diagnosis=q.options.find(o=>o.label===v.value)?.feedback;
   }else{
    const v=field.value.trim(),n=Number(v);
    if(!v||!Number.isFinite(n)){feedback.textContent='Enter a numerical answer before checking.';return;}
    correct=Math.abs(n-q.answer)<=q.tolerance;
   }
   if(correct){
    const message=q.type==='mc'?'Correct.':'Correct, within rounding tolerance.';
    if(!assisted)revisit.delete(at);
    feedback.textContent=message+(revisit.has(at)?' Try this question again later with the solution hidden.':' Explain how you know in one sentence.');
   }else{
    assisted=true;
    revisit.add(at);
    feedback.textContent='Not yet. '+(diagnosis||(q.type==='number'?'Check the formula, units and rounding.':'Use the hint to check your reasoning.'));
   }
   refreshReview();
  });
  function disclosure(label,act,target){const b=make('Show '+label,act,()=>{target.hidden=!target.hidden;if(!target.hidden&&q.type!=='written'){assisted=true;revisit.add(at);refreshReview();}b.textContent=(target.hidden?'Show ':'Hide ')+label;b.setAttribute('aria-expanded',String(!target.hidden));});b.setAttribute('aria-controls',target.id);b.setAttribute('aria-expanded','false');}
  disclosure('hint','hint',hint);disclosure('solution','solution',solution);make('Reset question','reset',()=>change(at,'reset'));
  shell.replaceChildren(heading,question,answerArea,feedback,controls,hint,solution);refreshReview();status.textContent='Showing question '+(at+1)+' of '+items.length+'.';
 }
 // Browser Print includes the whole lesson. The two practice actions instead
 // build a worksheet from the same typeset fields, without editing the attempt.
 const printControls=build('div','original-print-actions');
 printControls.hidden=true;
 let mode=null;
 for (const [key,label] of [['questions','Print questions only'],['worked','Print with solutions']]) {
  const b=build('button','original-retry-button',label);
  b.type='button';
  b.addEventListener('click',()=>{mode=key;window.print();});
  printControls.append(b);
 }
 host.append(printControls);
 function clearPrint(){
  host.querySelector('.original-print-set')?.remove();
  document.querySelector('.original-worksheet')?.remove();
  document.body.classList.remove('printing-practice');
  mode=null;
 }
 function printAll(){
  if(!items.length)return;
  host.querySelector('.original-print-set')?.remove();
  document.querySelector('.original-worksheet')?.remove();
  const print=build('section','original-print-set');
  print.append(build('h3','','Practice: Topic '+topic));
  if(mode && ['2.1','2.2'].includes(topic)){
   const table=document.querySelector('main table');
   if(table){
    const copy=table.cloneNode(true);
    copy.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
    print.append(build('p','','Reference table for the first café · 24 orders'),copy);
   }
  }
  items.forEach((q,i)=>{
   const article=build('article','original-print-question');
   article.append(build('h4','','Question '+(i+1)),fieldContent(q,'prompt'));
   for(const o of q.options||[]){
    const line=build('div','original-print-option');
    line.append(build('strong','',o.label+'. '),fieldContent(q,'option-'+o.label,'span'));
    article.append(line);
   }
   if(mode!=='questions'){
    article.append(build('strong','','Solution'),fieldContent(q,'solution'));
    if(q.rubric)article.append(fieldContent(q,'rubric'));
   }else if(q.type!=='mc'){
    article.append(build('div',q.type==='written'?'response-long':'response-short'));
   }
   print.append(article);
  });
  if(mode){
   print.classList.add('original-worksheet');
   document.body.classList.add('printing-practice');
   document.body.append(print);
  }else host.append(print);
 }
 window.addEventListener('beforeprint',printAll);
 window.addEventListener('afterprint',clearPrint);
 // The rendered lesson already carries the original questions and solutions.
 // Offer an ungraded version if the separate answer file cannot be loaded.
 function offline(){
  const retry=build('button','original-retry-button','Retry loading practice');
  retry.type='button';
  retry.addEventListener('click',()=>{retry.disabled=true;loadBank(true);});
  shell.replaceChildren(retry);
  for(const [index,record] of [...(rich?.querySelectorAll('[data-practice-id]')||[])].entries()){
   const q={id:record.dataset.practiceId};
   const article=build('article','original-readonly');
   article.append(build('h4','','Question '+(index+1)),fieldContent(q,'prompt'));
   for(const opt of record.querySelectorAll('[data-field^="option-"]')){
    const line=build('div');
    line.append(build('strong','',opt.dataset.field.slice(7)+'. '),fieldContent(q,opt.dataset.field,'span'));
    article.append(line);
   }
   const detail=build('details');
   detail.append(build('summary','','Show solution'),fieldContent(q,'solution'),fieldContent(q,'rubric'));
   article.append(detail);shell.append(article);
  }
  status.textContent='Automatic checking is unavailable. Retry when connected or use the worked solutions.';
  host.prepend(status);
  host.dataset.loadError='true';
 }
 async function loadBank(retry){
 try{
  const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw Error('Unable to load the questions.');const pack=await response.json();
  if(pack.schema_version!==1||pack.topic!==topic||!Array.isArray(pack.items)||!pack.items.length)throw Error('The question file is not valid for this topic.');
  if(template&&Number(template.dataset.bankRevision)!==Number(pack.revision||1))throw Error('The questions have been updated. Please reload this page.');
  const ids=new Set();for(const q of pack.items){
   if(!q.id||ids.has(q.id)||typeof q.prompt!=='string'||!['mc','number','written'].includes(q.type)||typeof q.solution!=='string')throw Error('Invalid practice question.');
   if(q.type==='mc'&&(!Array.isArray(q.options)||q.options.length<2||!q.options.some(o=>o.label===q.answer)))throw Error('Invalid answer choices.');
   if(q.type==='number'&&(!Number.isFinite(q.answer)||!Number.isFinite(q.tolerance)||q.tolerance<0))throw Error('Invalid numerical answer.');ids.add(q.id);
  }
  items=pack.items;
  delete host.dataset.loadError;
  host.insertBefore(status,printControls);
  printControls.hidden=false;
  render();
  if(retry)shell.querySelector('.original-question-title').focus();
 }catch(error){
  offline();
  if(retry)shell.querySelector('button').focus();
 }
 }
 await loadBank(false);
});
})();
