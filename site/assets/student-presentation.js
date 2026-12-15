(()=>{'use strict';function init(){let active=null;const d=document.createElement('dialog');d.className='exam-zoom';d.setAttribute('aria-label','Enlarged exam question');const bar=document.createElement('div');bar.className='zoom-bar';const title=document.createElement('strong');title.textContent='Exam question';const close=document.createElement('button');close.type='button';close.textContent='Close';const img=document.createElement('img');bar.append(title,close);d.append(bar,img);document.body.append(d);close.addEventListener('click',()=>d.close());d.addEventListener('close',()=>{if(active)active.focus({preventScroll:true});});document.querySelectorAll('a.exam-enlarge').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof d.showModal!=='function')return;e.preventDefault();active=a;img.src=a.href;img.alt=a.querySelector('img').alt;title.textContent=a.closest('figure').querySelector('figcaption').textContent;d.showModal();close.focus({preventScroll:true});}));}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();

// Quarto renders collapsible callout headers as divs. Keep Bootstrap's own
// click handler and aria-expanded state while providing keyboard activation.
(() => {
  function init() {
    for (const header of document.querySelectorAll('main div.callout-header[data-bs-toggle="collapse"]')) {
      header.setAttribute('role', 'button');
      header.tabIndex = 0;
      const title = header.querySelector('.callout-title-container');
      if (title) {
        header.removeAttribute('aria-label');
      }
      header.addEventListener('keydown', event => {
        if (event.target !== header || !['Enter',' '].includes(event.key)) return;
        event.preventDefault();
        if (!event.repeat) header.click();
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
