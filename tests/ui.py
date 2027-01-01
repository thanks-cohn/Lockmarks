"""Serve extracted static UI on loopback with synthetic Chrome APIs only."""
from pathlib import Path
import tempfile,zipfile,http.server,threading,functools
from playwright.sync_api import sync_playwright,expect
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Content-Security-Policy',"script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; connect-src 'none'; base-uri 'none'")
  super().end_headers()
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
 with zipfile.ZipFile('LockMarks-dev.zip') as z:z.extractall(d)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=d))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}/'
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
 ctx=browser.new_context(viewport={'width':1360,'height':860})
 ctx.add_init_script("""
 const read=()=>JSON.parse(localStorage.tree||'[]'),save=rows=>localStorage.tree=JSON.stringify(rows)
 window.chrome.bookmarks={
 getTree:async()=>[{id:'0',title:'',children:[{id:'1',parentId:'0',title:'Bookmarks bar',children:read()}]}],
 create:async obj=>{const r={...obj,id:String(Date.now()),dateAdded:Date.now()};save([...read(),r]);return r},
 remove:async id=>save(read().filter(r=>r.id!==id))}
 window.chrome.tabs={query:async()=>[{title:'Synthetic coast',url:'https://example.org/'}]}
 """)
 p=ctx.new_page()
 errors=[];requests=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:requests.append(r.url))
 p.on('dialog',lambda dialog:dialog.accept())
 p.set_default_timeout(4500)
 def click(id):p.locator('#'+id).click()
 def fill(id,s):p.locator('#'+id).fill(s)
 def shot(name):
  Path('docs/screens').mkdir(exist_ok=True)
  p.screenshot(path=f'docs/screens/{name}.png')
 try:
  p.goto(base+'popup.html')
  fill('tags','Coast, research')
  p.locator('main').screenshot(path='docs/screens/popup.png')
  p.locator('button.primary').click()
  expect(p.locator('#status')).to_contain_text('Saved')
  p.goto(base+'page.html')
  fill('p','SyntheticOne');fill('again','SyntheticOne');p.locator('button.primary').click()
  def views(state):
   for m in ['Tags','History','Website']:
    click(m)
    assert p.locator('svg').count()==1
    shot(state+'-'+m)
  views('ordinary')
  click('unlock');fill('second','SyntheticTwo');fill('repeat','SyntheticTwo');p.locator('button.primary').click()
  p.locator('article input').first.check();click('move')
  expect(p.locator('#status')).to_contain_text('1 Chrome removals')
  views('combined')
  click('unlock')
  expect(p.locator('#unlock')).to_have_text('Unlock Private')
  views('relocked')
  assert 'Synthetic coast' not in p.locator('body').aria_snapshot()
  expect(p.locator('body')).not_to_contain_text('Synthetic coast')
  p.reload()
  expect(p.locator('#p')).to_be_visible()
  shot('locked')
  fill('p','SyntheticOne');p.locator('button.primary').click()
  click('unlock');fill('second','SyntheticTwo');p.locator('button.primary').click()
  expect(p.locator('body')).to_contain_text('Synthetic coast')
  assert not errors and all(x.startswith(base) for x in requests)
  print('PASS bundled simulated core',browser.version)
 finally:
  if errors:print(errors)
  print(p.locator('body').inner_text()[:200])
  browser.close();server.shutdown()
