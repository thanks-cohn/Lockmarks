"""Synthetic, packaged 1.2 checks. No external site traffic."""
import tempfile,functools,http.server,threading,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from package_check import extract
shots=Path("docs/management")
shots.mkdir(exist_ok=True)
def test(p,base):
    def click(id):p.locator('#'+id).click()
    def shot(name):p.screenshot(path=shots/(name+'.png'))
    def enter():
        p.goto(base+'page.html')
        p.fill('#p','synthetic-page')
        if p.locator('#again').count():p.fill('#again','synthetic-page')
        p.locator('button.primary').click()
        expect(p.locator('#map .leaf')).to_have_count(3)
        p.wait_for_timeout(240)
    def unlock():
        click('unlock')
        p.fill('#second','synthetic-vault')
        if p.locator('#repeat').count():p.fill('#repeat','synthetic-vault')
        p.locator('#privateForm button.primary').click()
        expect(p.locator('.vaultline')).to_be_visible()
    enter()
    a,b=[p.locator(f'[data-key="chrome:{i}"] .dot') for i in (2,3)]
    hint=p.locator('.node-hint');card=p.locator('#preview')
    click('bookmarks');shot('drawer-locked')
    click('closeDrawer')
    p.focus('#query');a.hover();b.hover()
    expect(hint.locator('b')).to_have_text('Bridges')
    expect(hint.locator('span')).to_have_text('https://www.atlas.example.org/b')
    expect(card.locator('b')).to_have_text('Bridges')
    expect(p.locator('#query')).to_be_focused()
    shot('hover')
    card.hover();p.wait_for_timeout(440);expect(card).to_be_visible()
    p.keyboard.press('Escape')
    click('settings')
    expect(p.locator('#cardMode')).to_have_value('hover')
    p.select_option('#cardMode','click')
    labels=p.locator('#map .labels span')
    cam=p.locator('.world').get_attribute('style')
    shot('automatic')
    p.check('#parents');expect(labels).to_have_count(1)
    expect(labels).to_have_text('atlas.example.org')
    assert p.locator('.world').get_attribute('style')==cam
    shot('parents')
    click('closeDrawer')
    a.hover();p.wait_for_timeout(220);expect(card).to_be_hidden()
    a.click();b.hover();p.wait_for_timeout(230)
    expect(card.locator('b')).to_have_text('Atlas')
    expect(hint.locator('b')).to_have_text('Bridges')
    shot('pinned')
    p.keyboard.press('Escape')
    enter();click('settings')
    expect(p.locator('#cardMode')).to_have_value('click')
    expect(p.locator('#parents')).to_be_checked()
    p.uncheck('#parents');expect(labels).not_to_have_count(1)
    click('closeDrawer')
    unlock()
    assert p.locator('.vaultline').bounding_box()['height']<36
    assert p.locator('#list').bounding_box()['height']>500
    shot('drawer-unlocked')
    click('unlock');expect(p.locator('.vaultline')).to_have_count(0)
    print('PASS hover, click, parents, restart, compact drawer')
    if 'images' in sys.argv:
        click('settings')
        expect(p.locator('#clear1')).to_have_count(0)
        expect(p.locator('#amount')).to_have_value('100')
        assert not p.evaluate('hits.length')
        p.fill('#amount','0');click('applyLimit');expect(p.locator('#imageError')).not_to_be_empty()
        p.fill('#amount','1.25');p.select_option('#unit','GB');click('applyLimit')
        expect(p.locator('#usage')).to_contain_text('1.25 GB')
        click('resetLimit');expect(p.locator('#amount')).to_have_value('100')
        click('cache0');click('decline')
        assert not p.evaluate('hits.length')
        click('cache0');click('approve');expect(p.locator('#progress0')).to_contain_text('declined')
        p.evaluate('allow=true')
        click('cache0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('2 saved · 1 failed')
        assert p.evaluate('hits.length')==5
        click('closeDrawer');a.click();expect(card.locator('img')).to_be_visible();shot('image-on')
        p.keyboard.press('Escape');unlock()
        def add(url):
            click('manage');click('addPrivate')
            p.fill('#title','Synthetic private');p.fill('#url',url)
            click('edit button.primary');expect(p.locator('#edit')).to_have_count(0)
        add('https://www.atlas.example.org/d')
        click('settings');expect(p.locator('#cache1')).not_to_be_checked()
        click('cache1');click('approve')
        expect(p.locator('#progress1')).to_contain_text('1 saved')
        click('clear1')
        expect(p.locator('#cache1')).to_be_checked()
        p.locator('#clear1').scroll_into_view_if_needed();shot('image-settings')
        p.set_viewport_size({'width':390,'height':780});p.locator('#clear1').scroll_into_view_if_needed();shot('image-narrow')
        p.set_viewport_size({'width':1366,'height':768})
        def restart():
            p.goto(base+'page.html');p.fill('#p','synthetic-page');p.locator('button.primary').click()
            expect(p.locator('#map .leaf')).to_have_count(3)
            assert not p.evaluate('hits.length')
            unlock();click('settings')
        restart()
        expect(p.locator('#cache1')).to_be_checked()
        expect(p.locator('#progress1')).to_contain_text('1 skipped')
        assert not p.evaluate('hits.length')
        click('closeDrawer');p.locator('.leaf:not([data-key^="chrome:"]) .dot').first.click()
        expect(card.locator('img')).to_be_visible()
        p.keyboard.press('Escape');click('bookmarks')
        add('https://www.atlas.example.org/new')
        click('settings');expect(p.locator('#progress1')).to_contain_text('1 saved')
        p.evaluate('hold=true;allow=true')
        click('refresh1');click('approve')
        for _ in range(80):
            if p.evaluate('hits.length>2'):break
            p.wait_for_timeout(50)
        assert p.evaluate('hits.length>2')
        p.on('dialog',lambda d:d.accept())
        p.evaluate('broken=true')
        click('clear1');expect(p.locator('#progress1')).to_contain_text('Retry')
        p.evaluate('broken=false')
        click('clear1');expect(p.locator('#progress1')).to_contain_text('Images cleared')
        expect(p.locator('#cache1')).not_to_be_checked()
        expect(p.locator('#cache0')).to_be_checked()
        expect(p.locator('#usage')).to_contain_text('Layer 2 0 MB')
        restart();expect(p.locator('#cache1')).not_to_be_checked()
        expect(p.locator('#map .leaf')).to_have_count(5)
        click('closeDrawer');a.click();expect(card.locator('img')).to_be_visible()
        assert not p.evaluate('hits.length')
        p.keyboard.press('Escape');click('settings');click('cache0')
        expect(p.locator('#progress0')).to_contain_text('Images cleared')
        p.evaluate('allow=true');click('cache1');click('approve')
        expect(p.locator('#progress1')).to_contain_text('2 saved')
        expect(p.locator('#cache0')).not_to_be_checked()
        print('PASS opt-in, isolation, private restart, cancellation and clear retry')

with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
    extract(d)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def end_headers(self):
            self.send_header('Content-Security-Policy',json.loads(Path(d,'manifest.json').read_text())['content_security_policy']['extension_pages'])
            super().end_headers()
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=d))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport={'width':1366,'height':768},has_touch=True)
    p.set_default_timeout(7000)
    p.add_init_script("""
    const rows=()=>JSON.parse(localStorage.rows||'null')||['Atlas','Bridges','Coast'].map((title,i)=>({title,id:String(i+2),url:'https://'+(i===2?'docs.coast.example.org':'www.atlas.example.org')+'/'+['a','b','c'][i],parentId:'1',dateAdded:1700000000000+i,index:i}))
    const write=a=>localStorage.rows=JSON.stringify(a)
    window.chrome.bookmarks={getTree:async()=>[{id:'0',title:'',children:[{id:'1',title:'Field notes',parentId:'0',children:rows()}]}],
    remove:async id=>write(rows().filter(r=>r.id!==id)),create:async o=>{const a=rows(),r={...o,id:crypto.randomUUID(),dateAdded:Date.now(),index:a.length};write([...a,r]);return r}}
    window.chrome.tabs={create:()=>{throw Error('Unexpected navigation')}}
    window.allow=false;window.hits=[];window.hold=false;window.broken=false
    const openDB=indexedDB.open.bind(indexedDB)
    indexedDB.open=(name,...a)=>{if(broken&&name==='lockmarks-thumbnails')throw Error('mock');return openDB(name,...a)}
    const grants=()=>JSON.parse(localStorage.grants||'[]')
    chrome.permissions={contains:async({origins})=>origins.every(o=>grants().includes(o)),request:async({origins})=>{if(!allow)return false;localStorage.grants=JSON.stringify([...new Set([...grants(),...origins])]);return true},getAll:async()=>({origins:grants()}),remove:async({origins})=>{localStorage.grants=JSON.stringify(grants().filter(o=>!origins.includes(o)));return true}}
    window.fetch=async(url,opts)=>{
      hits.push(url)
      if(hold)return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('aborted'))))
      if(!url.endsWith('.png'))return new Response(url.endsWith('/c')?'': '<meta property="og:image" content="/image.png">',{headers:{'Content-Type':'text/html'}})
      const c=document.createElement('canvas');c.width=320;c.height=180
      const g=c.getContext('2d');g.fillStyle='#244452';g.fillRect(0,0,320,180);g.fillStyle='#e6c283';g.font='40px serif';g.fillText('Atlas',110,100)
      return new Response(await new Promise(r=>c.toBlob(r)))
    }
    """)
    errors=[];net=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://**/*',lambda r:(net.append(r.request.url),r.abort())[-1])
    try:
        test(p,f'http://127.0.0.1:{server.server_port}/')
        assert not net and not errors,(len(net),errors)
    except Exception:
        print(errors);p.screenshot(path='/tmp/check.png');raise
    finally:browser.close();server.shutdown()
