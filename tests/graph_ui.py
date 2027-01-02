"""Real pointer and keyboard input against the extracted package."""
from pathlib import Path
import tempfile,threading,http.server,functools,sys
from playwright.sync_api import sync_playwright,expect
from package_check import extract
from collection import collection

def run(p,base,browser):
    def load(data):
        p.goto(base+'page.html')
        p.evaluate('rows=>localStorage.tree=JSON.stringify(rows)',data)
        p.fill('#p','Map-Test')
        if p.locator('#again').count():p.fill('#again','Map-Test')
        p.locator('button.primary').click()
        expect(p.locator('#map .leaf')).to_have_count(len(data),timeout=15000)
        p.wait_for_timeout(130)
    def view(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(150)
    def shot(name):
        p.wait_for_timeout(390)
        p.screenshot(path='docs/phase14/'+name+'.png')
    def click(id):p.locator('#'+id).click()
    def transform():return p.locator('#map .world').evaluate('e=>e.style.transform')
    def fitcheck():
        assert p.evaluate("""()=>{
          const a=[...document.querySelectorAll('#map .boundary')].map(e=>e.getBoundingClientRect())
          return a.every(r=>r.x>=0&&r.y>=70&&r.right<=innerWidth&&r.bottom<=innerHeight)
        }""")
    if 'inactive' in sys.argv:
        state=sys.argv[-1]
        assert state in ('Off','hidden','reduced','locked')
        p.add_init_script('''{
          const start=window.setInterval
          window.motionTicks=0
          window.setInterval=(fn,ms,...args)=>start(ms===3000?()=>{motionTicks++;fn(...args)}:fn,ms,...args)
        }''')
        load(collection(500))
        if state!='Off':
            click('settings')
            p.select_option('#ambient','Subtle')
            click('closeDrawer')
            expect(p.locator('.ambient-light')).to_have_count(8)
        if state=='reduced':p.emulate_media(reduced_motion='reduce')
        if state=='hidden':p.evaluate("Object.defineProperty(document,'hidden',{value:true});document.dispatchEvent(new Event('visibilitychange'))")
        if state=='locked':click('lock')
        expect(p.locator('.ambient-light')).to_have_count(0)
        p.wait_for_timeout(1300)
        sample=p.evaluate('''async()=>{
            let changes=0,frames=0
            const observe=new MutationObserver(a=>changes+=a.length)
            observe.observe(document.querySelector('#map')||document.body,{subtree:true,attributes:true,childList:true})
            const raf=window.requestAnimationFrame
            window.requestAnimationFrame=f=>{frames++;return raf(f)}
            window.motionTicks=0
            await new Promise(resolve=>setTimeout(resolve,60000))
            observe.disconnect()
            return {changes,frames,ticks:window.motionTicks}
        }''')
        print(state,sample)
        assert sample==dict(changes=0,frames=0,ticks=0)
        return
    if 'dense-drag' in sys.argv:
        for n in (500,1000):
            load(collection(n))
            cam=transform()
            hub=p.locator('#map .hub').first
            core=hub.locator('.core')
            def center():
                box=core.bounding_box()
                return box['x']+box['width']/2,box['y']+box['height']/2
            x,y=center()
            p.mouse.move(x,y)
            p.mouse.down()
            p.mouse.move(x+60,y+35,steps=5)
            a,b=center()
            assert abs(a-x-60)<4 and abs(b-y-35)<4 and transform()==cam,(a,b,x,y)
            assert p.evaluate("""()=>[...document.querySelectorAll('.leaf')].every(el=>{
              const l=el.__data__,m=el.transform.baseVal.consolidate().matrix
              return Math.hypot(m.e-l.home.x-l.x,m.f-l.home.y-l.y)<0.1
            })""")
            p.mouse.up()
            p.wait_for_timeout(1500)
            assert not p.locator('[transform*="NaN"]').count()
            print('PASS dense drag coordinates',n)
        return
    if 'dense-motion' in sys.argv:
        load(collection(500))
        click('settings')
        p.select_option('#ambient','Subtle')
        click('closeDrawer')
        p.mouse.move(3,3)
        lights=p.locator('.ambient-light')
        expect(lights).to_have_count(8)
        lit=p.locator('.ambient-light:not([hidden])').first
        expect(lit).to_be_visible()
        a=lit.evaluate('e=>e.style.transform')
        p.wait_for_timeout(3400)
        assert lit.evaluate('e=>e.style.transform')!=a
        click('settings')
        a=lit.evaluate('e=>e.style.transform')
        p.wait_for_timeout(3200)
        assert lit.evaluate('e=>e.style.transform')==a
        p.emulate_media(reduced_motion='reduce')
        expect(lights).to_have_count(0)
        p.emulate_media(reduced_motion='no-preference')
        expect(lights).to_have_count(8)
        click('closeDrawer')
        click('lock')
        expect(lights).to_have_count(0)
        print('PASS dense motion, drawer freeze, reduced motion and lock')
        return
    if 'motion' in sys.argv:
        load(collection(60))
        def pos():return p.locator('.hub').first.get_attribute('transform')
        def rest():
            a=pos();p.wait_for_timeout(290);assert pos()==a
        def motion(value):
            click('settings')
            p.select_option('#ambient',value)
            click('closeDrawer');p.mouse.move(3,3)
        rest()
        for value in ['Subtle','Relaxed']:
            motion(value)
            p.wait_for_timeout(300)
            a=pos();p.wait_for_timeout(420);assert a!=pos(),value
            p.locator('.hub .core').first.hover(force=True)
            p.wait_for_timeout(100);rest()
            p.mouse.move(3,3)
            p.emulate_media(reduced_motion='reduce')
            p.wait_for_timeout(200);rest()
            p.emulate_media(reduced_motion='no-preference')
        p.evaluate("""()=>{
          const native=Object.getOwnPropertyDescriptor(Document.prototype,'hidden')
          for(let i=0;i<100;i++){
            Object.defineProperty(document,'hidden',{configurable:true,value:i%2===0})
            document.dispatchEvent(new Event('visibilitychange'))
          }
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
        }""")
        rest()
        p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
        load(collection(60))
        click('settings');expect(p.locator('#ambient')).to_have_value('Relaxed')
        p.select_option('#ambient','Off');click('closeDrawer');rest()
        click('lock');expect(p.locator('.world')).to_have_count(0)
        print('PASS motion settings, freeze, reduced motion, 100 visibility events, reload, Off and lock')
        return
    if 'views' in sys.argv:
        rows=collection(36)
        load(rows)
        ids={'chrome:'+r['id'] for r in rows}
        click('layoutPicker');shot('chooser')
        names=p.locator("#layouts [data-layout]").evaluate_all('a=>a.map(x=>x.dataset.layout)')
        assert len(names)==8
        p.keyboard.press('Escape')
        p.fill('#query','atlas')
        for i,name in enumerate(names):
            click('layoutPicker')
            p.locator("#layouts [data-layout]").nth(i).click()
            expect(p.locator('#layoutPicker')).to_contain_text(name)
            for group in ('Folder','History','Tags','Website'):
                click(group)
                assert p.input_value('#query')=='atlas'
                assert set(p.locator('.leaf').evaluate_all('a=>a.map(x=>x.dataset.key)'))==ids
                assert not p.locator('[transform*="NaN"]').count()
            p.fill('#query','')
            click('Fit');shot('layout'+str(i))
            if i>=3:
                target='.leaf' if name=='Synapse' else '.hub'
                p.locator(target).first.press('Enter')
                expect(p.locator('#chartInfo')).to_contain_text('Back')
                shot('focus'+str(i))
                p.locator('#chartInfo button').first.click()
                expect(p.locator('.leaf')).to_have_count(len(rows))
            p.fill('#query','atlas')
        load(rows)
        expect(p.locator('#layoutPicker')).to_contain_text('Pulsar')
        view(390,844);shot('narrow-chart')
        print('PASS 32 combinations, search retention, focus return, reload')
        return
    if 'advanced' in sys.argv:
        for n in [500,1000]:
            load(collection(n))
            result=p.evaluate("""async n=>{
                const graph=document.querySelector('#query'),world=document.querySelector('.world')
                const signature=()=>[world.style.transform,...[...document.querySelectorAll('.leaf,.hub')].map(e=>e.getAttribute('transform')).sort()].join('|')
                const initial=signature()
                const type=(input,value)=>{input.value=value;input.dispatchEvent(new Event('input'))}
                const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
                const pattern='layer:1 has:folder is:untagged date:2023 -title:missing url:/'+(n-1)
                let start=performance.now()
                type(graph,pattern);await paint()
                const live=performance.now()-start
                for(const value of ['folder:','layer:2','date:2023-02-29','-has:tag','url:never','',pattern])type(graph,value)
                await paint()
                const visible=()=>[...document.querySelectorAll('.leaf:not(.dim)')].map(x=>x.dataset.key)
                const hits=visible()
                const stable=signature()===initial
                document.querySelector('#bookmarks').click();await paint()
                type(document.querySelector('#draft'),'title:Twin is:untagged')
                start=performance.now()
                document.querySelector('#find').requestSubmit();await paint()
                const drawer=performance.now()-start
                const rows=document.querySelectorAll('#list article').length
                const independent=visible().join()===hits.join()
                type(graph,'');await paint()
                return {hits,stable,live,drawer,rows,independent,restored:visible().length}
            }""",n)
            print('advanced',n,result)
            assert result['hits']==['chrome:'+str(n+999)] and result['stable'] and result['independent'] and result['rows']==2 and result['restored']==n
        print('PASS advanced dense, rapid input, overlay independence and stable coordinates')
        return
    if 'dense' in sys.argv:
        data=collection(1000,'unique')
        for i,r in enumerate(data):
            r['url']=f'https://www.site-{i%500}.example.org/{i}'
        load(data);click('settings');p.wait_for_timeout(180);click('Fit')
        cam=transform()
        shot('dense-auto');p.check('#parents')
        labels=p.locator('.labels span')
        expect(labels).to_have_count(500)
        assert set(labels.all_text_contents())=={f'site-{i}.example.org' for i in range(500)}
        assert transform()==cam
        shot('dense-all')
        from geometry import names
        assert names(p)==500
        click('closeDrawer');p.locator('.hub').first.press('Enter')
        p.locator('[id="−"]').click()
        expect(labels).to_have_count(500)
        click('Tags');expect(labels).not_to_have_count(500)
        click('History');expect(labels).not_to_have_count(500)
        click('Website');expect(labels).to_have_count(500)
        print('PASS 500 paired domains, camera, collapse, zoom and mode scope')
        return
    if 'idle-cpu' in sys.argv:
        from perf import idle_cpu
        idle_cpu(p, load, browser)
        return
    if 'perf' in sys.argv:
        from perf import benchmark
        benchmark(p,load)
        return
    load(collection())
    expect(p.locator('#drawer')).to_be_hidden()
    expect(p.locator('#Website')).to_have_attribute('aria-pressed','true')
    for mode in ('Website','Tags','History'):
        click(mode);shot('after-'+mode);fitcheck()
    p.locator('[id="Days / months"]').click()
    view(1920,1080);click('Website');shot('wide');fitcheck()
    assert p.evaluate("new Set([...document.querySelectorAll('#map .hub')].map(h=>Math.round(h.getBoundingClientRect().x))).size")>50
    view(1366,768);click('Reset');fitcheck()
    p.evaluate("window.original=document.querySelector('#map svg')")
    start=transform()
    p.mouse.move(250,110);p.mouse.down();p.mouse.move(325,157,steps=6);p.mouse.up()
    assert transform()!=start
    click('Reset')
    hub=p.locator('#map .hub').first
    core=hub.locator('.core')
    def center():
        b=core.bounding_box()
        return b['x']+b['width']/2,b['y']+b['height']/2
    x,y=center();p.mouse.move(x,y);p.mouse.wheel(0,-530);p.wait_for_timeout(220)
    zoomed=transform()
    assert zoomed!=start
    a,b=center()
    assert abs(x-a)<3 and abs(y-b)<3
    shot('detail')
    p.mouse.down();p.mouse.move(x+100,y+55,steps=7)
    a,b=center()
    assert abs(x+100-a)<5 and abs(y+55-b)<5 and transform()==zoomed,(a,b,x,y)
    p.mouse.up();p.wait_for_timeout(900)
    assert hub.get_attribute('aria-expanded')=='true'
    p.mouse.click(*center())
    expect(hub).to_have_attribute('aria-expanded','false')
    hub.press('Enter')
    expect(hub).to_have_attribute('aria-expanded','true')
    assert transform()==zoomed
    click('Fit');fitcheck()
    leaf=p.locator('#map .leaf').first
    leaf.press('Enter');expect(p.locator('#visit')).to_be_visible()
    p.keyboard.press('Escape');expect(p.locator('#preview')).to_be_hidden()
    camera=transform()
    p.fill('#query','Élan')
    assert transform()==camera
    p.fill('#query','')
    assert transform()==camera
    p.fill('#query','not-a-bookmark');expect(p.locator('.caption')).to_contain_text('No matching')
    click('Tags');assert p.input_value('#query')=='not-a-bookmark'
    click('Website');click('Reset')
    assert p.evaluate("original===document.querySelector('#map svg')")
    p.evaluate('delete window.original')
    for size in ('desktop','narrow'):
        if size=='narrow':
            view(390,844);click('Fit');fitcheck();click('Reset');fitcheck();shot('narrow')
            click('compact')
        click('bookmarks');shot(size+'-collapsed')
        camera=transform()
        assert p.locator('#list article').count()==0
        for l in ('0–9','#','日','A','E'):
            expect(p.locator(f'[data-letter="{l}"]')).to_have_count(1)
        for l in ('A','E'):
            head=p.locator(f'[data-letter="{l}"]')
            if head.get_attribute('aria-expanded')=='false':head.press('Enter')
        p.locator('#list').evaluate('el=>el.scrollTop=0')
        shot(size+'-expanded')
        text=p.locator('#list').inner_text()
        assert 'Élan' in text and text.index('Apple 2')<text.index('Apple 11')
        old=p.locator('#list article').count()
        p.locator('#list').evaluate('el=>el.scrollTop=110')
        scroll=p.locator('#list').evaluate('el=>el.scrollTop')
        p.fill('#draft','Twin')
        assert p.locator('#list article').count()==old
        p.locator('#draft').dispatch_event('compositionstart')
        p.locator('#draft').press('Enter')
        assert p.locator('#list article').count()==old
        p.locator('#draft').dispatch_event('compositionend')
        p.locator('#draft').press('Enter')
        expect(p.locator('#list article')).to_have_count(2)
        shot(size+'-submitted')
        assert transform()==camera
        p.fill('#draft','missing-title');p.locator('#find button[aria-label="Search drawer"]').click()
        expect(p.locator('#results')).to_contain_text('No bookmarks')
        click('clear')
        assert p.locator('#list').evaluate('el=>el.scrollTop')==scroll
        assert p.locator('#list article').count()==old
        p.locator('.more').first.click();p.keyboard.press('Escape')
        expect(p.locator('.rowmenu')).to_have_count(0)
        click('manage')
        p.locator('#list input').first.check()
        expect(p.locator('#count')).to_have_text('1 selected')
        p.locator('[data-letter="A"]').click()
        expect(p.locator('#count')).to_have_text('0 selected')
        p.locator('[data-letter="E"]').click()
        p.keyboard.press('Escape');expect(p.locator('#drawer')).to_be_hidden()
    view(1366,768)
    for n,kind in [(0,'mixed'),(1,'one'),(500,'one'),(500,'unique'),(206,'mixed'),(1000,'mixed')]:
        load(collection(n,kind))
        if n==206:click('Tags')
        elif n==1000:click('Website')
        p.wait_for_timeout(400)
        fitcheck()
        if n:
            assert p.locator('#map .hub').count()==(1 if kind=='one' or n==206 else 500 if kind=='unique' else 85)
            before=transform();p.locator('[id="+"]').click()
            assert transform()!=before
        print('PASS dataset',n,kind)
    print('PASS pointer, drawer, responsive and stress checks')

with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
    extract(d)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    print(browser.version)
    p=browser.new_page(viewport={'width':1366,'height':768})
    p.add_init_script("""window.chrome.bookmarks={getTree:async()=>{
      const children=JSON.parse(localStorage.tree||'[]')
      window.dataAt=performance.now()
      return [{id:'0',title:'',children:[{id:'1',parentId:'0',title:'Bookmarks bar',children}]}]}}
      window.chrome.tabs={create:()=>{throw Error('Unexpected open')}}""")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(6500)
    try:
        run(p,f'http://127.0.0.1:{server.server_port}/',browser)
        assert not errors,errors
    except Exception:
        print(errors)
        p.screenshot(path='/tmp/failure.png')
        raise
    finally:browser.close();server.shutdown()
