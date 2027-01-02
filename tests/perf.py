"""No instrumentation in the extension. Sample the extracted page through Playwright."""
from collection import collection
import os,statistics,json

def benchmark(p,load):
    size = int(os.getenv('LOCKMARKS_PERF_SIZE', '500'))
    trials = int(os.getenv('LOCKMARKS_PERF_TRIALS', '3'))
    if size not in (500, 1000) or trials < 1:
        raise ValueError('Choose 500 or 1000 records and at least one trial')
    print('workload', size, 'trials', trials)
    instrument(p)
    load(collection(size))
    print('rAF baseline ms',p.evaluate("""async()=>{
      let samples=[]; for(let i=0;i<31;i++)samples.push(await new Promise(requestAnimationFrame))
      return (samples[30]-samples[0])/30
    }"""))
    runs=[]
    for i in range(trials):
        load(collection(size))
        metrics=sample(p)
        print('frames over 50 ms', json.dumps(metrics.pop('outliers')))
        runs.append(metrics)
        print('warm',i+1,json.dumps({k:round(v,2) for k,v in metrics.items()}))
    print('medians',json.dumps({k:round(statistics.median(m[k] for m in runs),2) for k in runs[0]}))
    cdp=p.context.new_cdp_session(p)
    def count():
        cdp.send('HeapProfiler.collectGarbage')
        return cdp.send('Memory.getDOMCounters')
    p.wait_for_timeout(400)
    print('before',count())
    for i in range(10):
        p.evaluate("""async()=>{
          const frame=()=>new Promise(requestAnimationFrame)
          for(let i=0;i<10;i++){
            document.getElementById(i%2?'Website':'Tags').click()
            await frame()
            document.getElementById('bookmarks').click()
            await frame()
            document.getElementById('closeDrawer').click()
            await frame()
          }
        }""")
    p.wait_for_timeout(700)
    print('after 100 mode and drawer cycles',count())
    idle=p.evaluate("""async()=>{
      let changes=0,frames=0
      const observer=new MutationObserver(a=>changes+=a.length)
      observer.observe(document.querySelector('#map'),{attributes:true,childList:true,subtree:true})
      const raf=window.requestAnimationFrame
      window.requestAnimationFrame=f=>{frames++;return raf(f)}
      await new Promise(r=>setTimeout(r,2000))
      window.requestAnimationFrame=raf;observer.disconnect()
      return {changes,frames,worlds:document.querySelectorAll('#map .world').length}
    }""")
    print('idle 2s',idle)
    assert idle==dict(changes=0,frames=0,worlds=1)


def idle_cpu(p, load, browser):
    """Measure summed renderer CPU in a dedicated browser, normalized to one core."""
    import time

    size = int(os.getenv('LOCKMARKS_PERF_SIZE', '500'))
    seconds = int(os.getenv('LOCKMARKS_IDLE_SECONDS', '60'))
    if size not in (500, 1000) or seconds < 1:
        raise ValueError('Choose 500 or 1000 records and a positive sample duration')
    load(collection(size))
    cdp = browser.new_browser_cdp_session()

    def renderers():
        return {info['id']: info['cpuTime']
                for info in cdp.send('SystemInfo.getProcessInfo')['processInfo']
                if info['type'] == 'renderer'}

    def measure(label):
        p.wait_for_timeout(1000)
        start = time.monotonic()
        initial = renderers()
        p.wait_for_timeout(seconds * 1000)
        final = renderers()
        elapsed = time.monotonic() - start
        if not initial or initial.keys() != final.keys():
            raise RuntimeError('Renderer process set changed while measuring CPU')
        cpu = 100 * sum(final[pid] - initial[pid] for pid in initial) / elapsed
        print('idle CPU', json.dumps(dict(
            workload=size, state=label, seconds=round(elapsed, 2),
            cpu_percent=round(cpu, 2),
        )))
        return cpu

    def set_mode(mode):
        p.click('#settings')
        p.select_option('#ambient', mode)
        p.click('#closeDrawer')
        p.mouse.move(3, 3)

    set_mode('Off')
    baseline = measure('Off')
    order = ('Subtle', 'Relaxed') if size == 500 else ('Relaxed', 'Subtle')
    results = {}
    for mode in order:
        set_mode(mode)
        results[mode] = measure(mode) - baseline
    print('enabled CPU increase in percentage points', json.dumps(results))
    assert all(extra <= 5 for extra in results.values()), results


def instrument(p):
    p.add_init_script("""
    const mo=new MutationObserver(()=>{
      if(document.querySelector('#map .world[style*="transform"]')&&document.querySelector('#map [data-key]')){
        mo.disconnect()
        requestAnimationFrame(()=>requestAnimationFrame(()=>window.usable=performance.now()-window.dataAt))
      }
    })
    mo.observe(document,{childList:true,subtree:true})""")


def sample(p):
    assert p.evaluate('async()=>{for(let i=0;i<120&&!window.usable;i++)await new Promise(requestAnimationFrame);return window.usable>0}')
    metrics=p.evaluate("""async()=>{
      const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const $=s=>document.querySelector(s)
      const input=(id,s)=>{$(id).value=s;$(id).dispatchEvent(new Event('input'))}
      const svg=$('#map')
      const start=performance.now()
      input('#query','Élan');await paint()
      const search=performance.now()-start
      input('#query','');await paint()
      $('#bookmarks').click();await paint()
      input('#draft','Twin')
      const submitted=performance.now()
      $('#find').requestSubmit();await paint()
      const drawer=performance.now()-submitted
      $('#closeDrawer').click();await paint()
      const hub=$('.hub .core')
      const mouse=(el,type,x,y)=>el.dispatchEvent(new MouseEvent(type,{bubbles:true,view:window,clientX:x,clientY:y,buttons:1,cancelable:true}))
      const {x,y}=hub.getBoundingClientRect()
      mouse(hub,'mousedown',x,y)
      const begin=performance.now()
      mouse(window,'mousemove',x+55,y+22);await paint()
      const feedback=performance.now()-begin
      const release=performance.now()
      let last=release
      const observer=new MutationObserver(()=>last=performance.now())
      observer.observe(svg,{attributes:true,childList:true,subtree:true})
      mouse(window,'mouseup',x+55,y+22)
      await new Promise(r=>setTimeout(r,1300))
      while(performance.now()-last<200)await paint()
      const settle=last-release
      observer.disconnect()
      const times=[]
      mouse(svg,'mousedown',330,230)
      const t=performance.now()
      while(performance.now()-t<5000){
        const now=await new Promise(requestAnimationFrame)
        times.push(now)
        const phase=(now-t)/500
        mouse(window,'mousemove',330+Math.sin(phase)*80,230+Math.cos(phase)*45)
        if(times.length%6===0)svg.dispatchEvent(new WheelEvent('wheel',{clientX:600,clientY:380,deltaY:Math.sin(phase)*30,cancelable:true,bubbles:true,view:window}))
      }
      mouse(window,'mouseup',320,220)
      const intervals=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
      return {usable,search,drawer,feedback,settle,fps:1000*intervals.length/(times.at(-1)-times[0]),medianFrame:intervals[Math.floor(intervals.length/2)],p95:intervals[Math.floor(.95*intervals.length)],max:intervals.at(-1),stalls50:intervals.filter(v=>v>50).length,outliers:intervals.filter(v=>v>50)}
    }""")
    return metrics
