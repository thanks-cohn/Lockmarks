"""Controlled publisher fixture. No external network, real packaged renderer."""
import tempfile,functools,http.server,threading,json,sys,zipfile,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from package_check import extract

historical='baseline' in sys.argv
private='private' in sys.argv
layer='1' if private else '0'
focused='focused-review' in sys.argv
fixture_ids=[0,120,440,441,470] if focused else list(range(500))

def test(p,base):
    p.set_default_timeout(30000)
    p.on('dialog',lambda d:d.accept())
    def login(first=False):
        p.goto(base+'page.html')
        p.fill('#p','fixture-only')
        if p.locator('#again').count(): p.fill('#again','fixture-only')
        p.locator('button.primary').click()
        expect(p.locator('#bookmarks')).to_be_visible(timeout=30000)
        if private:
            if first:
                p.click('#settings');p.select_option('#tier','plus')
                expect(p.locator('#tier')).to_have_count(0)
            p.click('#unlock')
            p.fill('#second','private-fixture')
            if p.locator('#repeat').count():p.fill('#repeat','private-fixture')
            p.click('#privateForm button.primary')
            expect(p.locator('.vaultline')).to_be_visible(timeout=30000)
            if not first:p.click('#closeDrawer')
    login(True)
    if not private:p.click('#bookmarks')
    p.click('#manage')
    if private:p.fill('#privatePath','Field notes')
    else:p.select_option('#destination','1')
    html=p.evaluate('''ids=>ids.map(i=>
    '<a href="'+(i>=470?'http://localhost':'https://atlas.example.org')+'/'+i+(i>=280&&i<330?'.png':'')+'"'+
    (i>=370&&i<410?' ICON="'+picture(i,32).toDataURL()+'"':'')+'>Record '+i+'</a>').join('')''',fixture_ids)
    p.set_input_files('#importFile',dict(name='fixture.html',mimeType='text/html',buffer=html.encode()))
    p.click('#importPrivate' if private else '#import')
    expect(p.locator('.leaf')).to_have_count(len(fixture_ids),timeout=90000)
    print('receipt',p.get_by_text('Get preview images',exact=True).count(),flush=True)
    assert not p.evaluate('hits.length')
    if 'offline' in sys.argv:
        p.wait_for_timeout(5000)
        assert not p.evaluate("hits.length")
        login()
        expect(p.locator('.leaf')).to_have_count(len(fixture_ids))
        p.evaluate("""()=>[...document.querySelectorAll('.leaf')].find(e=>e.__data__.point.title==='Record 370').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))""")
        expect(p.locator('#preview .constellation')).to_be_visible()
        expect(p.locator('#preview img')).to_be_visible()
        assert p.eval_on_selector('#preview img','i=>i.naturalWidth')==32
        p.screenshot(path='/tmp/icon14.png')
        p.keyboard.press('Escape');p.click('#settings');p.check('#textOnly');p.click('#closeDrawer')
        p.locator('.leaf').first.press('Enter')
        expect(p.locator('#visit')).to_be_visible()
        expect(p.locator('#preview figure')).to_have_count(0)
        assert not p.evaluate('hits.length')
        print('PASS embedded offline, fallback and text-only')
        return
    if historical:p.click('#settings')
    else:
        p.click('#getImages');expect(p.locator('#batch'+layer)).to_have_value('recent')
        if 'receipt' in sys.argv:
            p.click('#refresh'+layer);p.click('#decline');assert not p.evaluate('hits.length');return
    if 'auto' in sys.argv and not focused:
        p.check('#auto'+layer)
        status=p.locator('#progress'+layer)
        expect(status).to_contain_text('saved',timeout=600000)
        print(status.inner_text(),flush=True)
        coverage=p.locator('#coverage'+layer)
        expect(coverage).to_contain_text('370 full · 70 icons')
        print(coverage.inner_text(),flush=True)
        assert p.evaluate("prompts===1 && hits.some(x=>x.includes('cdn.')) && !hits.some(x=>x.includes('localhost'))")
        p.uncheck('#auto'+layer)
        expect(status).to_contain_text('retained')
    elif 'auto' in sys.argv:
        toggle='#auto'+layer
        p.evaluate('window.hold=true')
        p.check(toggle)
        p.evaluate('async()=>{for(let i=0;i<100&&!hits.length;i++)await new Promise(r=>setTimeout(r,50))}');assert p.evaluate('hits.length')
        if 'lock-auto' in sys.argv:
            assert private
            p.evaluate("document.querySelector('#unlock').click()")
            expect(p.locator('#unlock')).to_have_text('Unlock Private')
            count=p.evaluate('hits.length')
            assert p.evaluate('aborts')==count
            p.wait_for_timeout(600)
            assert p.evaluate('hits.length')==count
            assert 'Record 120' not in p.content()
            print('PASS private automatic lock, held fetch aborted, no late contact or title')
            return
        p.uncheck(toggle)
        assert p.evaluate('aborts>0')
        p.evaluate('window.hold=false')
        p.check(toggle)
        status=p.locator('#progress'+layer)
        expect(status).to_contain_text('saved',timeout=120000)
        print(status.inner_text(),flush=True)
        assert p.evaluate("hits.some(x=>x.includes('cdn.')) && !hits.some(x=>x.includes('localhost'))")
        coverage=p.locator('#coverage'+layer)
        expect(coverage).to_contain_text('Website pictures 3')
        expect(p.locator('#reasons'+layer)).to_contain_text('No metadata')
        p.uncheck(toggle)
        expect(status).to_contain_text('retained')
        expect(coverage).to_contain_text('Website pictures 3')
        p.check(toggle)
        expect(status).to_contain_text('saved')
        assert p.evaluate('prompts')==1
        p.click('#revoke'+layer)
        expect(p.locator(toggle)).not_to_be_checked()
        expect(coverage).to_contain_text('Website pictures 3')
        return
    else:
        p.click('#cache'+layer)
        print(p.inner_text('#imageConsent h3'),flush=True)
        p.click('#approve')
        expect(p.locator('#progress'+layer)).to_contain_text('saved',timeout=420000)
        print(p.inner_text('#progress'+layer),p.evaluate('''()=>[hits.filter(x=>!x.endsWith('.png')).length,hits.filter(x=>x.endsWith('.png')).length,JSON.parse(localStorage.grants).length,writes,deletes]'''),flush=True)
        assert not p.evaluate("hits.some(x=>x.startsWith('http:'))")
        if not historical:
            assert not p.evaluate("hits.some(x=>x.includes('cdn.'))")
            if 'reload-review' in sys.argv or focused:
                login()
                if p.locator('#drawer').is_visible(): p.click('#closeDrawer')
                p.click('#settings')
                assert not p.evaluate('hits.length'), 'Reload contacted a publisher without a new action'
                assert p.evaluate("JSON.parse(localStorage.grants).includes('https://atlas.example.org/*')")
            expect(p.locator('#hosts'+layer)).to_be_visible()
            p.click('#hosts'+layer);p.click('#selectSites');p.click('#approve')
            expect(p.locator('#progress'+layer)).to_contain_text('1 saved' if focused else '100 saved',timeout=300000)
            expected='3 full · 0 icons · 1 unavailable · 0 pending · 1 excluded' if focused else '370 full · 70 icons · 30 unavailable · 0 pending · 30 excluded'
            expect(p.locator('#coverage'+layer)).to_contain_text(expected,timeout=20000)
            if focused:
                p.evaluate('hits=[]')
                p.select_option('#batch'+layer,'generated')
                p.click('#refresh'+layer)
                expect(p.locator('#imageConsent h3')).to_contain_text('1 eligible · 1 excluded')
                p.click('#approve')
                expect(p.locator('#progress'+layer)).to_contain_text('0 saved · 1 failed')
                assert p.evaluate("hits.length===1 && hits[0].endsWith('/440')")
                p.select_option('#previewSource','artwork')
                p.click('#closeDrawer')
                p.locator('.leaf[aria-label*="Record 441"]').press('Enter')
                expect(p.locator('#preview .constellation')).to_be_visible()
                expect(p.locator('#preview img')).to_have_count(0)
                p.keyboard.press('Escape')
                p.click('#settings');p.select_option('#previewSource','website');p.click('#closeDrawer')
                p.locator('.leaf[aria-label*="Record 441"]').press('Enter')
                expect(p.locator('#preview img')).to_be_visible()
                assert p.eval_on_selector('#preview img','i=>i.naturalWidth')==320
                p.keyboard.press('Escape')
                p.click('#settings')
                p.evaluate('window.failRefresh=true')
                p.select_option('#batch'+layer,'all')
                p.click('#refresh'+layer);p.click('#approve')
                expect(p.locator('#progress'+layer)).to_contain_text('0 saved · 4 failed')
                expect(p.locator('#coverage'+layer)).to_contain_text('3 full')
                print('PASS durable host review, editorial discovery, targeted retry, preference and failed refresh preservation')
                return
            print('review',p.inner_text('#progress'+layer),flush=True)
    for offline in [False,True]:
        if offline:
            login()
            expect(p.locator('.leaf')).to_have_count(len(fixture_ids))
        else:p.click('#closeDrawer')
        stats=p.evaluate('''async historical=>{
          let visible=0,wrong=0,art=0,instant=0,firstVisual=0,firstImage=0,start=performance.now()
          const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
          for(const el of document.querySelectorAll('.leaf')){
            const i=Number(el.__data__.point.url.split('/').pop().split('.')[0])
            el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))
            if(document.querySelector('#preview .constellation')){instant++;firstVisual||=performance.now()-start}
            for(let k=0;k<(historical||i>=440?8:400)&&!document.querySelector('#preview img');k++)await new Promise(r=>setTimeout(r,5))
            const img=document.querySelector('#preview img')
            if(img&&img.getBoundingClientRect().width){
              ctx.drawImage(img,0,0)
              const [r,g]=ctx.getImageData(0,0,1,1).data
              if(i>=440||Math.abs(r-i%25*10)>5||Math.abs(g-Math.floor(i/25)*12)>5||img.naturalWidth!==(i>=370?32:320))wrong++
              visible++;firstImage||=performance.now()-start
            }
            if(document.querySelector('#preview .constellation'))art++
          }
          return {visible,wrong,art,reads,instant,firstVisual,firstImage}
        }''',historical)
        print('offline',offline,stats,flush=True)
        if not historical:
            assert stats['instant']==500 and stats['visible']==440 and stats['art']==130 and stats['wrong']==0
        if offline:assert not p.evaluate('hits.length')
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
    if historical:
        path=Path("LockMarks-dev-1.3.zip")
        assert hashlib.sha256(path.read_bytes()).hexdigest()=="7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232"
        with zipfile.ZipFile(path) as archive:archive.extractall(d)
    else:extract(d)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def end_headers(self):
            self.send_header('Content-Security-Policy',json.loads(Path(d,'manifest.json').read_text())['content_security_policy']['extension_pages'])
            super().end_headers()
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=d))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_context(viewport={'width':1366,'height':768},has_touch=True).new_page()
    p.set_default_timeout(7000)
    p.add_init_script("""
    const rows=()=>JSON.parse(localStorage.rows||"[]")
    const write=a=>localStorage.rows=JSON.stringify(a)
    window.chrome.bookmarks={getTree:async()=>[{id:'0',title:'',children:[{id:'1',title:'Field notes',parentId:'0',children:rows()}]}],
    remove:async id=>write(rows().filter(r=>r.id!==id)),create:async o=>{const a=rows(),r={...o,id:crypto.randomUUID(),dateAdded:Date.now(),index:a.length};write([...a,r]);return r}}
    window.chrome.tabs={create:()=>{throw Error('Unexpected navigation')}}
    window.aborts=0;window.allow=false;window.hits=[];window.hold=false;window.broken=false
    const openDB=indexedDB.open.bind(indexedDB)
    indexedDB.open=(name,...a)=>{if(broken&&name==='lockmarks-thumbnails')throw Error('mock');return openDB(name,...a)}
    const grants=()=>JSON.parse(localStorage.grants||'[]')
    chrome.permissions={contains:async({origins})=>origins.every(o=>grants().includes(o)||grants().includes(new URL(o).protocol+'//*/*')),request:async({origins})=>{window.prompts=(window.prompts||0)+1;if(!allow)return false;localStorage.grants=JSON.stringify([...new Set([...grants(),...origins])]);return true},getAll:async()=>({origins:grants()}),remove:async({origins})=>{localStorage.grants=JSON.stringify(grants().filter(o=>!origins.includes(o)));return true}}
    window.allow=true
    window.writes=window.reads=window.deletes=0
    for(const [method,counter] of [['get','reads'],['put','writes'],['delete','deletes']]){
      const orig=IDBObjectStore.prototype[method]
      IDBObjectStore.prototype[method]=function(...args){if(this.name==='images')window[counter]++;return orig.apply(this,args)}
    }
    window.picture=function(i,n){
      const c=document.createElement('canvas');c.width=n;c.height=n===32?32:180
      const g=c.getContext('2d');g.fillStyle='rgb('+i%25*10+','+Math.floor(i/25)*12+',100)';g.fillRect(0,0,n,n)
      return c
    }
    window.fetch=async (url,{signal}={})=>{
      hits.push(url)
      if(hold) return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>{aborts++; reject(signal.reason)},{once:true}))
      if(window.failRefresh)return new Response('',{status:410})
      const i=parseInt(new URL(url).pathname.slice(1))
      if(url.endsWith('bad.png'))return new Response('',{status:404})
      if(url.endsWith('.png'))return new Response(await new Promise(r=>picture(i,i>=370&&i<440?32:320).toBlob(r)))
      const meta='<meta property="og:image" content="'+(i>=120&&i<220?'https://cdn.example.org':'')+'/'+i+'.png">'
      if(i===441 && window.focusedReview)return new Response(
        '<head></head><main><img alt="Ad" src="/999.png" width="640" height="480"><img width="320" height="180" src="/441.png"></main>',
        {headers:{'Content-Type':'text/html'}})
      const html='<head>'+(i<370?((i>=330?'<meta property="og:image" content="/bad.png">':'')+meta):i>=410&&i<440?'<link rel="icon" href="/'+i+'.png">':'')+'</head>'
      const big=i>=220&&i<280
      return new Response(html+(big?' '.repeat(600000):''),{headers:{'Content-Type':'text/html','Content-Length':String(html.length+(big?600000:0))}})
    }
    """)
    if focused: p.add_init_script('window.focusedReview=true')
    errors=[];net=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://**/*',lambda r:(net.append(r.request.url),r.abort())[-1])
    try:
        test(p,f'http://127.0.0.1:{server.server_port}/')
        assert not net and not errors,(len(net),errors)
    except Exception:
        print(errors);p.screenshot(path='/tmp/check.png');raise
    finally:browser.close();server.shutdown()
