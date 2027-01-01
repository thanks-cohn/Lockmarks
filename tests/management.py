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
