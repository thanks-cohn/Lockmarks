"""Isolated sequential Free Map trials, rotating the starting mode each round."""
from contextlib import ExitStack
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
from collection import collection
from package_check import extract
from perf import instrument, sample

historical = {
    '1.2': '97117110f89de7a65103a3599d1acba3fa40b25199ad63d0c7544e80f9ab3b65',
    '1.3': '7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232',
}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ExitStack() as stack:
    pw = stack.enter_context(sync_playwright())
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    stack.callback(browser.close)
    print(browser.version)
    servers = {}
    for version in [*historical, '1.4']:
        path = stack.enter_context(TemporaryDirectory())
        if version in historical:
            archive = Path(f'LockMarks-dev-{version}.zip')
            assert sha256(archive.read_bytes()).hexdigest() == historical[version]
            with ZipFile(archive) as z:
                z.extractall(path)
        else:
            extract(path)
        server = stack.enter_context(ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=path)))
        Thread(target=server.serve_forever,daemon=True).start()
        stack.callback(server.shutdown)
        servers[version] = f'http://127.0.0.1:{server.server_port}/page.html'

    def trial(name,size):
        page=browser.new_page(viewport={'width':1366,'height':768})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            instrument(page)
            page.add_init_script("""window.chrome.bookmarks={getTree:async()=>{
              const children=JSON.parse(localStorage.tree||'[]')
              window.dataAt=performance.now()
              return [{id:'0',title:'',children:[{id:'1',parentId:'0',title:'Field notes',children}]}]}}
              window.chrome.tabs={create:()=>{throw Error('Unexpected open')}}""")
            for warmup in [True,False]:
                page.goto(servers.get(name,servers['1.4']))
                page.evaluate('rows=>localStorage.tree=JSON.stringify(rows)',collection(size))
                page.fill('#p','Map-Test')
                if page.locator('#again').count():
                    page.fill('#again','Map-Test')
                page.locator('button.primary').click()
                expect(page.locator('#map .leaf')).to_have_count(size,timeout=20000)
                if warmup and name not in historical:
                    page.click('#settings')
                    page.select_option('#ambient',name)
                    page.click('#closeDrawer')
                page.wait_for_timeout(130)
            if name not in historical:
                expect(page.locator('.ambient-light')).to_have_count(0 if name=='Off' else 8)
            if trace:
                page.evaluate("""()=>{
                    window.framesOverBudget=[]
                    new PerformanceObserver(list=>{
                      for(const frame of list.getEntries()){
                        framesOverBudget.push({
                          start:frame.startTime, duration:frame.duration,
                          blocking:frame.blockingDuration,
                          styleStart:frame.styleAndLayoutStart,
                          renderStart:frame.renderStart,
                          scriptMs:frame.scripts.reduce((n,s)=>n+s.duration,0),
                          forcedLayoutMs:frame.scripts.reduce((n,s)=>n+s.forcedStyleAndLayoutDuration,0)
                        })
                      }
                    }).observe({type:'long-animation-frame'})
                }""")
            metrics=sample(page)
            if trace:
                page.wait_for_timeout(250)
                metrics['longAnimationFrames']=page.evaluate("framesOverBudget")
            assert not errors, errors
            return metrics
        finally:
            page.close()

    trace='--trace-subtle' in sys.argv
    modes=[*historical,'Off','Subtle','Relaxed']
    if trace:
        for i in range(3):
            print(json.dumps(dict(size=1000,trial=i+1,mode='Subtle',**trial('Subtle',1000))),flush=True)
        sys.exit(0)
    for size in [500,1000]:
        for i in range(5):
            for mode in modes[i:]+modes[:i]:
                print(json.dumps(dict(size=size,trial=i+1,mode=mode,**trial(mode,size))),flush=True)
