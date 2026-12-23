from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading,os,json,collections
from urllib.parse import quote

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
here=Path(__file__).resolve().parent
root=Path(os.getenv('BOOK_ROOT',here.parent.parent)).resolve()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root/'docs')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d'%server.server_port
totals=collections.Counter()
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}),args=['--no-sandbox'])
 page=browser.new_page(viewport=dict(width=390,height=860),reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_default_timeout(6000)
 for t in [f'1.{i}' for i in range(1,14)]+[f'2.{i}' for i in range(1,7)]+['3.1','3.2','3.3','3.4','3.5','3.6','3.7','3.8','3.9','3.10','3.11','3.12']:
  suffix='topic-'+t.replace('.','-')
  path=base+'/'+quote('Unit %s/Topic %s/%s.html'%(t[0],t,suffix),safe='/')
  page.goto(path)
  if t=='1.6':
   for name in ['shape-quiz','evidence']:
    h=page.locator('[data-widget='+name+']')
    for selector in ['[data-choice]','[data-action=clear]','[data-action=reveal]','[data-action=next]']:
     btn=h.locator(selector).first;btn.focus();page.keyboard.press('Enter')
     assert btn.evaluate('x=>x===document.activeElement'),selector
     totals['keyboard quiz actions']+=1
  if t=='1.11':
   for i,hdr in enumerate(page.locator('main .callout-header[role=button]').all()):
    hdr.focus()
    assert hdr.get_attribute('aria-expanded')=='false'
    page.keyboard.press('Enter');page.wait_for_timeout(400)
    assert hdr.get_attribute('aria-expanded')=='true',i
    page.keyboard.press('Space');page.wait_for_timeout(400)
    assert hdr.get_attribute('aria-expanded')=='false'
    totals['keyboard callouts']+=1
  if t=='1.5':assert page.locator('[data-widget=bin-lab] svg[role=group] [data-bin]').count()>=6
  bank=root/f'Problem Bank/original/unit-{t[0]}/{suffix}.json'
  if bank.exists():
   qs=json.loads(bank.read_text())['items']
   page.locator('.original-question-title').wait_for()
   result=page.evaluate("""items=>{
    const el=document.querySelector('.original-practice'),get=s=>el.querySelector(s),act=s=>get('[data-action='+s+']').click(),
      check=(ok,msg)=>{if(!ok)throw Error(msg);},msg=()=>get('.original-feedback').textContent,
      enter=(field,v)=>{field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}))};
    let feedback=0,wrong=0,answers=0,written=0;
    for (let [i,q] of items.entries()){
     const retry=()=>get('[data-retry="'+i+'"]');
     check(get('h3').textContent==='Question '+(i+1)+' of '+items.length,'numbering');
     check(!get(':checked')&&!msg()&&get('.original-solution').hidden&&get('.original-hint').hidden,'neutral '+q.id);
     if(q.type==='written'){
      written++;enter(get('textarea'),'My draft');act('check');check(msg().includes('Compare'),'model');
      if(i){act('previous');act('next')}else{act('next');act('previous')}
      check(get('textarea').value==='My draft','lost draft');act('reset');check(get('textarea').value==='','clear');
     }else{
      const answer=v=>q.type==='mc'?get('input[value="'+v+'"]').click():enter(get('input'),v);
      for(const o of q.type==='mc'?q.options.filter(v=>v.label!==q.answer):[{label:q.answer+1}]){
       answer(o.label);check(!msg(),'stale status '+q.id);act('check');check(msg().startsWith('Not yet')&&!!retry(),'wrong '+q.id);
       wrong++;if(o.feedback){check(msg().includes(o.feedback),'missing explanation');feedback++}
      }
      act('hint');act('solution');retry().click();check(get('.original-solution').hidden&&get('.original-hint').hidden&&!msg()&&!get(':checked'),'spoiler');
      answer(q.answer);act('check');check(msg().startsWith('Correct')&&!retry(),'accepted '+q.id);
      act('reset');answers++;
     }
     if(i+1<items.length) act('next')
    }
    window.dispatchEvent(new Event('beforeprint'));
    check(el.querySelectorAll('.original-print-question').length===items.length,'print');
    window.dispatchEvent(new Event('afterprint'));
    return {answers,written,wrong,feedback};
   }""",qs)
   totals.update(result)
   if t in ['1.9','2.1','2.2','3.1','3.2','3.3','3.4','3.5','3.6','3.7','3.8','3.9','3.10','3.11','3.12']:
    page.evaluate("window.print=()=>window.dispatchEvent(new Event('beforeprint'))")
    for label,with_key in [('Print questions only',False),('Print with solutions',True)]:
     page.get_by_role('button',name=label,exact=True).click()
     page.emulate_media(media='print')
     sheet=page.locator('.original-worksheet')
     assert sheet.is_visible() and not page.locator('main').first.is_visible()
     assert sheet.locator('.original-print-question').count()==len(qs)
     assert sheet.get_by_text('Solution',exact=True).count()==(len(qs) if with_key else 0)
     if t in ['2.1','2.2']:
      assert '24' in sheet.locator('table').inner_text() and sheet.locator('th[scope=row]').count()==3
     page.evaluate("window.dispatchEvent(new Event('afterprint'))")
     page.emulate_media(media='screen')
     assert page.locator('.original-question-title').inner_text().endswith('of '+str(len(qs)))
     assert not sheet.count()
     totals['practice print modes']+=1
   if t=='2.2':
    pattern='**/topic-2-2.json*'
    page.route(pattern,lambda route:route.fulfill(status=503,body='Unavailable'))
    page.reload()
    button=page.get_by_role('button',name='Retry loading practice')
    button.wait_for()
    rows=page.locator('.original-readonly')
    assert rows.count()==len(qs) and 'Tea' in rows.first.inner_text()
    rows.first.locator('summary').click()
    assert len(rows.first.locator('details').inner_text())>20
    page.unroute(pattern)
    button.focus()
    page.keyboard.press('Enter')
    page.locator('.original-question-title').wait_for()
    assert not rows.count() and page.locator('.original-question-title').evaluate('x=>x===document.activeElement')
    totals['bank recovery']+=1
  for width in [320,390,768,1280]:
   page.set_viewport_size(dict(width=width,height=900))
   w=page.evaluate('document.documentElement.scrollWidth')
   assert w<=width+2,(t,width,w)
   if width==320:
    # Wide Linux system fonts exposed a clipped next link on the hosted runner.
    style=page.add_style_tag(content='body,nav.page-navigation *:not(i){font-family:"DejaVu Sans",sans-serif!important}')
    page.evaluate('document.fonts.ready')
    wide=page.evaluate('document.documentElement.scrollWidth')
    assert wide<=width+2,(t,width,wide,'wide font')
    for link in page.locator('nav.page-navigation .pagination-link').all():
     box=link.bounding_box()
     assert box and box['x']>=-1 and box['x']+box['width']<=width+1,(t,box)
    style.evaluate('el=>el.remove()')
  totals['chapters']+=1
  print(t,'ok',flush=True)
 browser.close()
server.shutdown()
assert not errors,errors
assert totals['keyboard callouts']>=4
assert totals['feedback']>=84
print(json.dumps(totals))
