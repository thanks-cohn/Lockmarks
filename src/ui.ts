import {native,put,safe} from './native.ts'
const main=document.querySelector('main')!
const $=(id:string)=>document.getElementById(id) as HTMLInputElement
const value=(id:string)=>$(id).value
const esc=(s:unknown)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const option=(id:string,text:string)=>`<option value="${esc(id)}">${esc(text)}</option>`
function message(s:string){$('status').textContent=s}
function run(fn:()=>Promise<unknown>){return ()=>fn().catch(e=>message(e.message))}
const brand='<strong>LockMarks<span>!</span></strong>'
async function capture(){
 const key=location.hash.slice(1)
 if(key){
 const data=(await chrome.storage.session.get(key))[key] as chrome.tabs.Tab
 await chrome.storage.session.remove(key)
 return data
 }
 return (await chrome.tabs.query({active:true,currentWindow:true}))[0]
}
async function popup(){
 const tab=await capture()
 const url=safe(tab?.url||'')
 const {folders,rows}=await native()
 const matches=rows.filter(r=>r.url===url&&!r.readonly)
 main.innerHTML=`<header>${brand}<button id="graph">Open Graph ↗</button></header>
 <form><label>Title<input id="title" required value="${esc(tab.title||url)}"></label><div class="muted" title="${esc(url)}">${esc(url)}</div>
 <label>Layer 1 · Chrome<select id="match">${option('','New bookmark')+matches.map(r=>option(r.id,r.path+' / '+r.title+' · '+r.id)).join('')}</select></label>
 <label>Folder<select id="folder">${folders.map(f=>option(f.id,f.path)).join('')}</select></label>
 <footer><output id="status"></output><button class="primary">Save</button></footer></form>`
 $('graph').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('page.html')})
 const selected=()=>matches.find(r=>r.id===value('match'))
 $('match').onchange=()=>{const r=selected();$('title').value=r?.title||tab.title||url;$('folder').value=r?.parent||folders[0].id}
 document.forms[0].onsubmit=e=>{e.preventDefault();run(async()=>{message('Saving…');await put(value('title'),url,value('folder'),selected());message('Saved in Chrome.')})()}
}
main.innerHTML=brand+'<output id="status"></output>'
if(document.body.className==='popup')run(popup)()
