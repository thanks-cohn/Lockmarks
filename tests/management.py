"""Synthetic, packaged 1.4 checks. No external site traffic."""
import tempfile,functools,http.server,threading,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from package_check import extract
shots=Path("docs/phase14")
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
        expect(p.locator('.vaultline')).to_be_visible(timeout=30000)
    enter()
    a,b=[p.locator(f'[data-key="chrome:{i}"] .dot') for i in (2,3)]
    hint=p.locator('.node-hint');card=p.locator('#preview')
    if 'scanload' in sys.argv:
        for n in (500,1000):
            p.evaluate("""n=>localStorage.rows=JSON.stringify(Array.from({length:n},(_,i)=>({title:'Record '+i,id:String(i+2),url:(i?'http':'https')+'://atlas.example.org/'+i,parentId:'1',dateAdded:1700000000000,index:i})))""",n)
            p.reload();p.fill('#p','synthetic-page');p.locator('button.primary').click()
            expect(p.locator('.leaf')).to_have_count(n,timeout=20000)
            click('settings')
            p.evaluate("""()=>{
              allow=true
              const orig=fetch
              window.ticks=0;window.stopped=false
              window.fetch=async (u,o)=>{
                if(u.endsWith('.png'))return orig(u,o)
                window.started=true
                return new Response(new ReadableStream({
                  async pull(c){
                    await new Promise(r=>setTimeout(r,5))
                    c.enqueue(new Uint8Array(16384).fill(32))
                  },cancel(){stopped=true}
                }),{headers:{'Content-Length':'12','Content-Type':'text/html'}})
              }
              setInterval(()=>{if(window.started&&!stopped)ticks++},10)
            }""")
            click('refresh0');click('selectSites');click('approve')
            expect(p.locator('#progress0')).to_contain_text('Scan limit',timeout=25000)
            print(n,p.evaluate('[ticks,stopped]'))
            assert p.evaluate('stopped&&ticks>2')
        return
    if 'live' in sys.argv:
        click('settings')
        p.evaluate("""()=>{
          allow=true
          const orig=fetch
          const latch=new Promise(r=>window.finishBatch=r)
          window.fetch=async(u,o)=>{await latch;return orig(u,o)}
        }""")
        click('cache0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('Checking')
        click('closeDrawer')
        p.locator('[data-key="chrome:2"]').press('Enter')
        expect(card.locator('canvas')).to_be_visible()
        expect(card.locator('img')).to_have_count(0)
        p.evaluate('finishBatch()')
        expect(card.locator('img')).to_be_visible(timeout=15000)
        expect(card).to_contain_text('Atlas')
        p.keyboard.press('Escape')
        click('settings')
        expect(p.locator('#progress0')).to_contain_text('2 saved',timeout=15000)
        print('PASS pinned artwork upgraded without hover or reopening')
        return
    if 'resume' in sys.argv:
        click('settings');p.evaluate('allow=true;hold=true')
        click('cache0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('Checking')
        click('pause0');expect(p.locator('#resume0')).to_be_visible()
        enter();click('settings');expect(p.locator('#resume0')).to_be_visible()
        assert not p.evaluate('hits.length')
        p.evaluate('allow=true');click('resume0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('2 saved')
        expect(p.locator('#resume0')).to_be_hidden()
        p.evaluate('hold=true');p.select_option('#batch0','all')
        click('refresh0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('Checking')
        click('stop0');expect(p.locator('#progress0')).to_contain_text('canceled')
        enter();click('settings');expect(p.locator('#cache0')).to_be_checked()
        expect(p.locator('#resume0')).to_be_hidden()
        assert not p.evaluate('hits.length')
        print('PASS pause, reload, renewed consent, resume and cancellation')
        return
    if 'jobs' in sys.argv:
        p.evaluate("""()=>{
          const data=Array.from({length:10},(_,i)=>({title:'Demo',id:String(i+2),url:'https://host'+(i%6)+'.example.org/'+(i===9?3:i),parentId:'1',dateAdded:1700000000000,index:i}))
          localStorage.rows=JSON.stringify(data)
        }""")
        p.reload();p.fill('#p','synthetic-page');p.locator('button.primary').click()
        expect(p.locator('.leaf')).to_have_count(10)
        p.evaluate("""()=>{
          const orig=fetch, active=new Set()
          window.maxJobs=0;window.collisions=0;window.allow=true
          window.fetch=async(u,o)=>{
            const site=new URL(u).origin
            if(active.has(site))collisions++
            active.add(site);maxJobs=Math.max(maxJobs,active.size)
            await new Promise(r=>setTimeout(r,120))
            try{return await orig(u,o)}finally{active.delete(site)}
          }
        }""")
        click('settings');click('cache0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('10 saved',timeout=30000)
        print('peak, collisions, requests',p.evaluate('[maxJobs,collisions,hits.length]'))
        assert p.evaluate('maxJobs<=4&&maxJobs>=2&&collisions===0&&hits.length===18')
        return
    if 'scan' in sys.argv:
        click('settings');expect(p.locator('#scanOn')).not_to_be_checked()
        p.press('#scanOn','Space');expect(p.locator('#scanKB')).to_have_value('2000')
        p.fill('#scanKB','9000');p.press('#scanKB','Tab')
        expect(p.locator('#scanValue')).to_contain_text('whole number')
        p.fill('#scanKB','750');p.press('#scanKB','Tab')
        click('scanOn');enter();click('settings')
        expect(p.locator('#scanKB')).to_have_value('750')
        click('scanOn');expect(p.locator('#scanValue')).to_contain_text('750')
        other=p.context.new_page();other.goto(base+'page.html')
        other.evaluate("localStorage.scanBudget='bad'")
        expect(p.locator('#scanOn')).not_to_be_checked()
        other.close();click('scanReset')
        expect(p.locator('#scanValue')).to_contain_text('512')
        assert not p.evaluate('hits.length')
        print('PASS scan settings, invalid input, keyboard, reload, tab sync, reset')
        return
    if 'cross' in sys.argv:
        unlock()
        click('manage');click('addPrivate')
        p.fill('#title','Local canary');p.fill('#url','https://www.atlas.example.org/local')
        click('edit button.primary');expect(p.locator('.leaf.secret')).to_have_count(1)
        click('settings');p.evaluate('allow=true')
        click('cache1');click('approve');expect(p.locator('#progress1')).to_contain_text('1 saved')
        other=p.context.new_page()
        other.add_init_script('window.chrome.bookmarks={getTree:async()=>[]}')
        other.goto(base+'page.html')
        other.fill('#p','synthetic-page');other.locator('button.primary').click()
        other.locator('#settings').click()
        other.select_option('#placement','Top right')
        expect(p.locator('#placement')).to_have_value('Top right')
        assert not other.locator('#cache1').count()
        other.locator('#unlock').click()
        other.fill('#second','synthetic-vault');other.locator('#privateForm button.primary').click()
        expect(other.locator('.leaf.secret')).to_have_count(1)
        click('closeDrawer')
        p.evaluate("""()=>{
         window.revoked=0
         const revoke=URL.revokeObjectURL.bind(URL)
         URL.revokeObjectURL=u=>{revoked++;revoke(u)}
         HTMLImageElement.prototype.decode=()=>new Promise(r=>window.finishDecode=r)
        }""")
        p.locator('.leaf.secret').press('Enter')
        for _ in range(100):
            if p.evaluate("typeof finishDecode==='function'"):break
            p.wait_for_timeout(40)
        assert p.evaluate("typeof finishDecode==='function'")
        other.locator('#unlock').click()
        expect(p.locator('.leaf.secret')).to_have_count(0)
        assert p.evaluate("revoked>0")
        unlock();expect(p.locator('.leaf.secret')).to_have_count(1)
        p.evaluate('finishDecode()')
        p.wait_for_timeout(250)
        expect(p.locator('#preview img')).to_have_count(0)
        expect(card).to_be_hidden()
        p.fill('#draft','website:at')
        other.locator('#lock').click()
        expect(p.locator('#p')).to_be_visible()
        expect(p.locator('.options,.leaf,aside,svg')).to_have_count(0)
        other.close()
        print('PASS two dashboards, synchronized placement, full and private lock broadcasts, delayed image decode across unlock')
        return
    if 'review' in sys.argv:
        unlock();click('closeDrawer')
        p.fill('#query','website:atlas.example.org')
        def review():
            p.locator('.hub:not(.dim)').first.press('Shift+F10')
            p.locator('#context button').filter(has_text='Move 2 matching').click()
            expect(p.locator('#reviewCount')).to_have_text('2')
        review()
        p.evaluate("""()=>{const q=document.querySelector('#query');q.value='title:Atlas';q.dispatchEvent(new Event('input'))}""")
        click('confirmReview');expect(p.locator('#problem')).to_contain_text('changed')
        click('abortReview');click('closeDrawer')
        p.fill('#query','website:atlas.example.org');review()
        p.evaluate("""async()=>{const a=(await chrome.bookmarks.getTree())[0].children[0].children
          localStorage.rows=JSON.stringify(a.filter(x=>x.id!=='3'))}""")
        click('confirmReview');expect(p.locator('#problem')).to_contain_text('changed')
        click('abortReview');click('closeDrawer')
        assert p.evaluate('JSON.parse(localStorage.rows).length')==2
        click('unlock');expect(p.locator('.leaf')).to_have_count(2)
        unlock();expect(p.locator('.leaf.secret')).to_have_count(0)
        print('PASS scope change and source deletion prevent stale writes')
        return
    if 'privacy' in sys.argv:
        unlock();click('manage');click('addPrivate')
        p.fill('#title','HiddenCanary');p.fill('#url','https://canary.example.org/one')
        p.fill('#tags','SecretTag');p.fill('#folder','HiddenFolder')
        click('edit button.primary');expect(p.locator('.leaf.secret')).to_have_count(1)
        click('settings');p.check('#parents');click('closeDrawer')
        p.fill('#query','layer:2 tag:sec')
        expect(p.locator('.options')).not_to_have_count(0)
        expect(p.locator('.searchbar .options')).to_contain_text('secrettag')
        p.fill('#query','layer:2');expect(p.locator('.leaf:not(.dim)')).to_have_count(1)
        p.locator('.leaf.secret').press('Enter')
        p.evaluate("window.staleOpen=document.querySelector('#visit').onclick")
        p.keyboard.press('Escape')
        p.locator('.leaf.secret').press('Shift+F10')
        p.locator('#context button').filter(has_text='Move 1').click()
        expect(p.locator('#review')).to_be_visible()
        p.evaluate("""()=>{window.staleMove=document.querySelector('#confirmReview').onclick;document.querySelector('#unlock').click()}""")
        expect(p.locator('.leaf')).to_have_count(3)
        p.evaluate('async()=>{await staleMove();await staleOpen()}')
        def clean():
            assert not p.input_value('#query') and not p.input_value('#draft')
            text=(p.content()+p.locator('body').aria_snapshot()).lower()
            assert all(s not in text for s in ['hiddencanary','secrettag','hiddenfolder','canary.example.org'])
            expect(p.locator('.secret,#context,#review')).to_have_count(0)
        clean()
        p.fill('#query','-layer:2');expect(p.locator('.leaf:not(.dim)')).to_have_count(0)
        expect(p.locator('.searchbar .searchError')).to_contain_text('Unlock Private')
        p.fill('#query','');unlock();expect(p.locator('.leaf.secret')).to_have_count(1)
        p.evaluate('async()=>{await staleMove();await staleOpen()}')
        expect(p.locator('.leaf.secret')).to_have_count(1)
        p.fill('#draft','folder:hid');expect(p.locator('#drawer .options')).to_contain_text('HiddenFolder')
        p.evaluate("""()=>{const bc=new BroadcastChannel('locks');bc.postMessage('private');bc.close()}""")
        expect(p.locator('.leaf')).to_have_count(3);clean()
        click('lock');expect(p.locator('#p')).to_be_visible()
        p.fill('#p','wrong');click('status + button')
        expect(p.locator('#status')).to_contain_text('Incorrect')
        p.locator('main form').evaluate('e=>e.remove()')
        expect(p.locator('main')).to_be_empty()
        expect(p.locator('svg,canvas,aside,dialog')).to_have_count(0)
        enter();clean()
        assert not p.evaluate("JSON.stringify(localStorage).toLowerCase().includes('canary')")
        assert not p.evaluate('hits.length')
        print('PASS stale review and preview, relock, broadcast, wrong password, prompt removal and restart')
        return
    if 'placement' in sys.argv:
        leaf=p.locator('[data-key="chrome:2"]')
        def pin():
            leaf.press('Enter')
            expect(card).to_be_visible()
        def rect():
            p.wait_for_timeout(95)
            b=card.bounding_box()
            right=p.locator('#drawer').bounding_box()
            assert b and b['x']>=0 and b['y']>=0 and b['x']+b['width']<=(right['x'] if right else p.viewport_size['width'])+1 and b['y']+b['height']<=p.viewport_size['height'],b
            return [round(b['x']),round(b['y'])]
        pin();orig=rect()
        cam=p.locator('.world').get_attribute('style')
        click('settings');expect(p.locator('#placement')).to_have_value('Auto')
        choices=p.locator('#placement option').all_text_contents()[1:10]
        positions=[]
        for value in choices:
            p.select_option('#placement',value)
            positions.append(rect())
        assert len(set(x for x,y in positions))==3 and len(set(y for x,y in positions))==3 and len(set(map(tuple,positions)))==9
        shot('anchors');click('resetPlacement');click('closeDrawer')
        assert rect()==orig
        handle=p.locator('#grip')
        def drag(dx,dy):
            b=handle.bounding_box();x=b['x']+8;y=b['y']+9
            p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=5);p.mouse.up()
        drag(2,1);assert p.evaluate('localStorage.getItem("previewPlacement")') is None
        drag(135,-155);moved=rect();assert moved!=orig
        assert p.locator('.world').get_attribute('style')==cam
        handle.press('ArrowLeft');assert rect()[0]==moved[0]-12
        saved=rect();shot('custom')
        enter();pin();assert rect()==saved
        p.set_viewport_size({'width':390,'height':700});rect()
        p.locator('[id="+"]').click();rect();shot('placement-narrow')
        p.set_viewport_size({'width':1366,'height':768});rect()
        drag(-2000,2000);rect()
        handle.press('Home');assert rect()==orig
        p.evaluate("localStorage.previewPlacement='{broken'")
        enter();pin();assert rect()==orig
        click('settings');rect();click('closeDrawer')
        click('lock');expect(p.locator('#p')).to_be_visible();expect(card).to_have_count(0)
        assert not p.evaluate('hits.length')
        print('PASS Auto, nine anchors, threshold, drag, keyboard, reload, narrow, reset, invalid and lock')
        return
    if 'edges' in sys.argv:
        from geometry import names
        p.evaluate("""()=>localStorage.rows=JSON.stringify(['a','b','c'].map((title,i)=>({id:String(i+2),index:i,parentId:'1',title,dateAdded:1700000000000,url:'https://www.'+(i===2?'x'.repeat(60)+'.'+'y'.repeat(60):'atlas')+'.example.org/'+i})))""")
        enter()
        hub=p.locator('.hub[aria-label^="atlas"]').first
        def pan(x,y):
            hub.evaluate("""(n,[x,y])=>{
             const root=document.querySelector('#map'),b=n.querySelector('.core').getBoundingClientRect()
             const mouse=(target,type,a,c)=>target.dispatchEvent(new MouseEvent(type,{view:window,bubbles:true,cancelable:true,clientX:a,clientY:c,buttons:1}))
             mouse(root,'mousedown',120,140)
             mouse(window,'mousemove',120+x-b.x-b.width/2,140+y-b.y-b.height/2)
             mouse(window,'mouseup',120,140)
            }""",[x,y])
            p.wait_for_timeout(180)
        pan(8,9);shot('edge-auto')
        click('settings');p.check('#parents');click('closeDrawer')
        p.wait_for_timeout(230)
        for x,y in [(8,9),(680,5),(1359,7),(1359,380),(1359,758),(680,758),(8,758),(-5,380)]:
            pan(x,y);assert names(p)>0
            if y==9:shot('edge-on')
            if x==1359 and y==758:shot('corner')
        pan(-2000,-2000);assert names(p)==0
        click('Fit');assert names(p)==2
        click('bookmarks');assert names(p)==2
        click('closeDrawer');p.set_viewport_size({'width':390,'height':780})
        click('Fit');assert names(p)>0;shot('edge-narrow')
        p.set_viewport_size({'width':1366,'height':768});click('Fit');p.locator('[id="+"]').click()
        names(p)
        hub.press('Enter');p.fill('#query','title:a')
        expect(hub.locator('text')).to_have_text('1')
        assert hub.get_attribute('aria-expanded')=='false'
        hub.press('Enter');names(p)
        p.fill('#query','');shot('normal')
        before=p.locator('.world').get_attribute('style')
        order=p.locator('.leaf').evaluate_all('a=>a.map(n=>n.dataset.key)')
        p.evaluate("""()=>{const [a,b]=document.querySelectorAll('.leaf'); b.setAttribute('transform',a.getAttribute('transform'))}""")
        p.fill('#query','title:a');shot('foreground')
        assert p.locator('.world').get_attribute('style')==before
        assert p.locator('.leaf').last.get_attribute('data-key')=='chrome:2'
        a.click();expect(card.locator('b')).to_have_text('a')
        p.keyboard.press('Escape')
        p.fill('#query','');expect(p.locator('.dim')).to_have_count(0)
        assert p.locator('.leaf').evaluate_all('a=>a.map(n=>n.dataset.key)')==order
        shot('cleared')
        print('PASS measured edges, corners, drawer, narrow, collapse, overlap hit and order')
        return
    if 'search' in sys.argv:
        q=p.locator('#query');d=p.locator('#draft')
        for field in ['Folder','Website','Tags','Title','URL','Layer 1']:
            q.fill('');click('queryFilters')
            p.locator('.searchbar .pills').get_by_text(field,exact=True).click()
            assert q.input_value().startswith({'Tags':'tag:','Layer 1':'layer:1'}.get(field,field.lower()+':'))
        q.fill('');click('queryFilters')
        p.locator('.searchbar .pills').get_by_text('History').click()
        p.locator('.searchbar .period button').first.click()
        expect(q).to_have_value('date:today ')
        for s,n in [('folder:"Field notes" -title:Coast',2),('date:2023-11 layer:1 has:folder is:untagged',3),('url:atlas -website:atlas.example.org',0),('tag:no',0),('website:atlas.example.org bridges',1),('after:2024-03-10 before:2024-02-01',0),('-layer:2',0)]:
            q.fill(s);expect(p.locator('.leaf:not(.dim)')).to_have_count(n)
        expect(p.locator('.searchbar .searchError')).to_contain_text('Unlock Private')
        q.fill('website:at');q.press('ArrowDown');q.press('Enter')
        expect(p.locator('.leaf:not(.dim)')).to_have_count(2)
        click('bookmarks');d.fill('folder:Fi');d.press('ArrowDown');d.press('Enter')
        expect(p.locator('#list article')).to_have_count(0)
        d.press('Enter');expect(p.locator('#list article')).to_have_count(3)
        d.fill('title:Coast');expect(p.locator('#list article')).to_have_count(3)
        d.press('Enter');expect(p.locator('#list article')).to_have_count(1)
        expect(p.locator('.leaf:not(.dim)')).to_have_count(2)
        click('draftFilters');shot('search')
        d.fill('layer:2');d.press('Enter');expect(p.locator('#results')).to_contain_text('Unlock Private')
        expect(p.locator('#list article')).to_have_count(0)
        click('clear')
        q.fill('title:Atlas');p.locator('.hub[aria-label^="atlas"]').press('Shift+F10')
        expect(p.locator('#context')).to_contain_text('Move 1 matching')
        p.keyboard.press('Escape')
        p.locator('[data-key="chrome:3"]').press('Control+Space');expect(p.locator('.picked')).to_have_count(0)
        assert not p.evaluate('hits.length')
        print('PASS pills, operators, autocomplete, pending draft, scope, locked denial')
        return
    if 'preview' in sys.argv:
        p.evaluate("""()=>{
          let data=JSON.parse(localStorage.rows||'null')||[...document.querySelectorAll('.leaf')].map((e,i)=>({id:String(i+2),parentId:'1',dateAdded:1700000000000,index:i,url:'https://www.atlas.example.org/'+i,title:'Page '+i}))
          data[0].title="Long synthetic title · "+"A".repeat(70)
          data[0].url='https://www.atlas.example.org/'+('x'.repeat(240))
          localStorage.rows=JSON.stringify(data)
        }""")
        enter()
        leaf=p.locator('[data-key="chrome:2"]')
        p.locator('[id="+"]').click()
        leaf.focus()
        expect(hint.locator('span')).to_have_text('https://www.atlas.example.org/'+'x'*240)
        expect(hint.locator('b')).to_have_text('Long synthetic title · '+'A'*70)
        assert hint.evaluate('e=>{const b=e.getBoundingClientRect();return b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth}')
        leaf.press('Space');expect(p.locator('#visit')).to_be_focused()
        p.keyboard.press('Escape');expect(leaf).to_be_focused()
        expect(card).to_be_hidden()
        p.focus('#query')
        p.evaluate("""()=>{document.querySelector('.leaf').focus();document.querySelector('#Tags').click()}""")
        p.wait_for_timeout(430);expect(hint).to_be_hidden();expect(card).to_be_hidden()
        p.evaluate("""()=>{document.querySelector('.leaf').focus();document.querySelector('#lock').click()}""")
        expect(p.locator('#p')).to_be_visible();p.wait_for_timeout(450)
        expect(p.locator('#preview,.node-hint')).to_have_count(0)
        assert not p.evaluate('hits.length')
        print('PASS long wrapped hint, zoom, keyboard restoration, pending timer on mode and lock')
        return
    if 'races' in sys.argv:
        def until(expr):
            for _ in range(100):
                if p.evaluate(expr):return
                p.wait_for_timeout(60)
            raise AssertionError((expr, p.evaluate("({aborts, requests: hits.length})")))
        def start(l, requests):
            p.evaluate('hits=[];allow=true;hold=true')
            p.select_option('#batch'+l,'all');click('refresh'+l);click('approve')
            until(f'hits.length==={requests}')
            return p.evaluate('aborts') + requests
        p.on('dialog',lambda d:d.accept())
        unlock();click('settings')
        p.evaluate("navigator.storage.estimate=async()=>({quota:50000,usage:1000});allow=true")
        click('cache0');click('approve')
        expect(p.locator('#progress0')).to_contain_text('Storage low')
        assert not p.evaluate('hits.length')
        p.evaluate("navigator.storage.estimate=undefined")
        aborted = start('0', 2)
        p.fill('#amount','0.000001');click('applyLimit')
        expect(p.locator('#usage')).to_contain_text('0.000001 MB')
        click('closeDrawer');a.click(button='right')
        p.locator('#context button').filter(has_text='Move 1').click()
        click('confirmReview')
        expect(p.locator('#status')).to_contain_text('1 Chrome removals')
        until(f'aborts==={aborted}')
        click('settings');click('resetLimit')
        expect(p.locator('#amount')).to_have_value('100')
        aborted = start('1', 1)
        click('unlock');expect(p.locator('.leaf')).to_have_count(2)
        until(f'aborts==={aborted}')
        click('settings')
        expect(p.locator('#clear1')).to_have_count(0)
        expect(p.locator('#usage')).not_to_contain_text('Layer 2')
        p.evaluate('hold=false;hits=[]')
        unlock();click('settings');assert not p.evaluate('hits.length');click('refresh1');click('approve')
        expect(p.locator('#progress1')).to_contain_text('1 saved')
        click('manage');click('addPrivate')
        p.fill('#title','New publisher');p.fill('#url','https://new.example.org/no')
        click('edit button.primary');expect(p.locator('#edit')).to_have_count(0)
        click('settings')
        expect(p.locator('#progress1')).to_contain_text('2 skipped')
        assert p.evaluate("hits.every(u=>!u.includes('new.example.org'))")
        aborted = start('1', 1)
        p.select_option('#tier','plus')
        expect(p.locator('.leaf')).to_have_count(2)
        until(f'aborts==={aborted}')
        click('settings')
        p.fill('#amount','0.000001');click('applyLimit')
        expect(p.locator('#usage')).to_have_text('0 MB of 0.000001 MB')
        expect(p.locator('#cache0')).to_be_checked()
        click('resetLimit');expect(p.locator('#amount')).to_have_value('100')
        aborted = start('0', 2)
        click('lock');expect(p.locator('#p')).to_be_visible()
        assert p.evaluate("Number(sessionStorage.fixtureAborts)") == aborted
        assert not p.evaluate('hits.length')
        print('PASS low/missing estimates, move, lock and tier aborts, new origins, locked trim')
        return
    if 'menus' in sys.argv:
        unlock();click('unlock');expect(p.locator('.vaultline')).to_have_count(0)
        expect(p.locator('#map .leaf')).to_have_count(3)
        def command(text):p.locator('#context button').filter(has_text=text).first.click()
        def context(loc):loc.press('Shift+F10');expect(p.locator('#context')).to_be_visible()
        leaf=p.locator('[data-key="chrome:2"]')
        hub=p.locator('.hub[aria-label^="atlas"]').first
        for x,y in [(4,4),(1360,4),(4,760),(1360,760)]:
            p.mouse.click(x,y,button='right')
            r=p.locator('#context').bounding_box()
            assert r and r['x']>=0 and r['y']>=0 and r['x']+r['width']<=1366 and r['y']+r['height']<=768
            p.keyboard.press('Escape')
        a.tap();expect(card).to_be_visible();p.keyboard.press('Escape')
        a.click(button='right');shot('node-menu')
        p.keyboard.press('ArrowDown');expect(p.locator('#context button').nth(1)).to_be_focused()
        p.keyboard.press('Escape');expect(leaf).to_be_focused()
        a.click(modifiers=['Control']);p.locator('[data-key="chrome:3"]').press('Control+Space')
        context(leaf);expect(p.locator('#context')).to_contain_text('Selected · 2')
        command('Clear selection')
        hub.press('Enter');context(hub);shot('hub-menu')
        command('Move 2')
        p.fill('#second','wrong-pass');click('privateForm button.primary')
        expect(p.locator('#status')).to_contain_text('Incorrect')
        assert p.evaluate('JSON.parse(localStorage.rows||"[0,1,2]").length')==3
        click('cancel');expect(p.locator('#privateForm')).to_have_count(0)
        expect(p.locator('#map .leaf')).to_have_count(3)
        p.fill('#query','Bridges')
        context(hub);command('Move 1 matching')
        p.fill('#second','synthetic-vault');click('privateForm button.primary')
        expect(p.locator('#reviewCount')).to_have_text('1')
        expect(p.locator('#review')).to_contain_text('Bridges')
        shot('transfer-review');click('confirmReview')
        expect(p.locator('#status')).to_contain_text('1 Chrome removals')
        shot('completion')
        click('closeDrawer');p.fill('#query','')
        p.mouse.move(80,85);p.keyboard.down('Shift');p.mouse.down();p.mouse.move(1300,690,steps=5);p.mouse.up();p.keyboard.up('Shift')
        expect(p.locator('.picked')).to_have_count(3)
        context(leaf);expect(p.locator('#context')).to_contain_text('Move 1 to Layer 1')
        expect(p.locator('#context')).to_contain_text('Move 2 to Layer 2')
        command('Clear selection')
        for mode in ['Tags','History','Days / months','Website']:
            p.locator('[id="'+mode+'"]').click()
            p.wait_for_timeout(360)
            context(p.locator('.hub.secret').first);command('Move 1')
            expect(p.locator('#review select')).to_have_value('1')
            click('confirmReview');expect(p.locator('#status')).to_contain_text('1 completed')
            click('closeDrawer')
            target=p.locator('.hub[aria-label^="atlas"]').first if mode=='Website' else p.locator('.hub').first
            context(target);command('Move ')
            expect(p.locator("#members input").first).to_be_visible()
            p.locator('#members input').evaluate_all("a=>a.slice(1).forEach(i=>i.click())")
            expect(p.locator("#reviewCount")).to_have_text("1")
            expect(p.locator("#members input:checked")).to_have_count(1)
            click('confirmReview');expect(p.locator('#status')).to_contain_text('1 Chrome removals')
            click('closeDrawer')
        context(p.locator('.hub.secret').first);command('Assign tags')
        p.fill('#batchTags','red,blue');click('confirmReview')
        expect(p.locator('#status')).to_contain_text('Tags assigned')
        click('closeDrawer');click('Tags')
        expect(p.locator('.hub.secret')).to_have_count(2)
        context(p.locator('.hub.secret').first);command('Select members')
        context(p.locator('.hub.secret').last);command('Select members')
        expect(p.locator('.picked')).to_have_count(1)
        click('unlock');expect(p.locator('.secret,.picked,#context')).to_have_count(0)
        shot('relock')
        assert not p.evaluate('hits.length')
        print('PASS menu edges, keyboard, box, auth and four directional group round trips')
        return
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
    p.check('#parents');expect(labels).to_have_count(2)
    assert set(labels.all_text_contents())=={'atlas.example.org','docs.coast.example.org'}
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
    p.uncheck('#parents');expect(p.locator('.labels.parents')).to_have_count(0)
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
        click('settings');assert not p.evaluate('hits.length');p.evaluate('allow=true');click('refresh1');click('approve');expect(p.locator('#progress1')).to_contain_text('1 saved')
        p.evaluate('hold=true;allow=true');p.select_option('#batch1','all')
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
    p=browser.new_context(viewport={'width':1366,'height':768},has_touch=True).new_page()
    p.set_default_timeout(7000)
    p.add_init_script("""
    const rows=()=>JSON.parse(localStorage.rows||'null')||['Atlas','Bridges','Coast'].map((title,i)=>({title,id:String(i+2),url:'https://'+(i===2?'docs.coast.example.org':'www.atlas.example.org')+'/'+['a','b','c'][i],parentId:'1',dateAdded:1700000000000+i,index:i}))
    const write=a=>localStorage.rows=JSON.stringify(a)
    window.chrome.bookmarks={getTree:async()=>[{id:'0',title:'',children:[{id:'1',title:'Field notes',parentId:'0',children:rows()}]}],
    remove:async id=>write(rows().filter(r=>r.id!==id)),create:async o=>{const a=rows(),r={...o,id:crypto.randomUUID(),dateAdded:Date.now(),index:a.length};write([...a,r]);return r}}
    window.chrome.tabs={create:()=>{throw Error('Unexpected navigation')}}
    window.aborts=0;window.allow=false;window.hits=[];window.hold=false;window.broken=false
    const openDB=indexedDB.open.bind(indexedDB)
    indexedDB.open=(name,...a)=>{if(broken&&name==='lockmarks-thumbnails')throw Error('mock');return openDB(name,...a)}
    const grants=()=>JSON.parse(localStorage.grants||'[]')
    chrome.permissions={contains:async({origins})=>origins.every(o=>grants().includes(o)),request:async({origins})=>{if(!allow)return false;localStorage.grants=JSON.stringify([...new Set([...grants(),...origins])]);return true},getAll:async()=>({origins:grants()}),remove:async({origins})=>{localStorage.grants=JSON.stringify(grants().filter(o=>!origins.includes(o)));return true}}
    window.fetch=async(url,opts)=>{
      hits.push(url)
      if(hold)return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>{
        aborts++
        sessionStorage.fixtureAborts=String(Number(sessionStorage.fixtureAborts||0)+1)
        reject(Error('aborted'))
      }))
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
