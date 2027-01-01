"""No instrumentation in the extension. Sample the extracted page through Playwright."""
from collection import collection
import statistics,json

def benchmark(p,load):
    p.add_init_script("""
    const mo=new MutationObserver(()=>{
      if(document.querySelector('#map .world[style*="transform"]')&&document.querySelector('#map [data-key]')){
        mo.disconnect()
        requestAnimationFrame(()=>requestAnimationFrame(()=>window.usable=performance.now()-window.dataAt))
      }
    })
    mo.observe(document,{childList:true,subtree:true})""")
    load(collection())
    print('rAF baseline ms',p.evaluate("""async()=>{
      let samples=[]; for(let i=0;i<31;i++)samples.push(await new Promise(requestAnimationFrame))
      return (samples[30]-samples[0])/30
    }"""))
    runs=[]
    for i in range(3):
        load(collection())
        p.wait_for_function('window.usable>0')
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
          return {usable,search,drawer,feedback,settle,fps:1000*intervals.length/(times.at(-1)-times[0]),medianFrame:intervals[Math.floor(intervals.length/2)],p95:intervals[Math.floor(.95*intervals.length)],max:intervals.at(-1),stalls50:intervals.filter(v=>v>50).length}
        }""")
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
