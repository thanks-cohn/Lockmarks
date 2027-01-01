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
import {read,commit,serial} from './store.ts'
import {verifier,matches,type Gate} from './password.ts'
let generation=0,gate:Gate|undefined
const channel=new BroadcastChannel('locks')
function lockPage(){
 generation++;gate=undefined
 main.replaceChildren()
 location.reload()
}
let timer:number
function activity(){clearTimeout(timer);timer=window.setTimeout(lockPage,300000)}
for(const ev of ['pointerdown','keydown','wheel'])addEventListener(ev,activity)
addEventListener('pagehide',()=>{generation++;main.replaceChildren()})
addEventListener('pageshow',e=>{if(e.persisted)lockPage()})
channel.onmessage=e=>{if(e.data==='page'&&gate)lockPage()}
const password=(id:string,text:string)=>`<label>${text}<input type="password" autocomplete="off" id="${id}" maxlength="1024" required></label>`
async function start(){
 const stored=await read<Gate>('gate')
 main.innerHTML=`<form class="card">${brand}<h2>${stored?'Open your map':'Set up your map'}</h2>
 <p>This page lock is for casual privacy. Chrome bookmarks, sync and local tags stay visible. Password 2 protects the private vault.</p>
 ${password('p','Password 1')}${stored?'':password('again','Confirm Password 1')}
 <p>Forgot it? Back up private data from the toolbar before reinstalling. Reinstall can erase the vault and tags.</p>
 <footer><output id="status"></output><button class="primary">${stored?'Unlock':'Create'}</button></footer></form>`
 $('p').focus()
 document.forms[0].onsubmit=e=>{e.preventDefault();const token=generation,p=value('p'),again=stored?'':value('again');document.forms[0].reset()
 run(async()=>{
 message('Checking…')
 const result=await serial(async()=>{
 if(stored){
 if(!await matches(p,stored))throw Error('Incorrect Password 1.')
 if(JSON.stringify(stored)!==JSON.stringify(await read('gate')))throw Error('Reload this page.')
 return stored
 }
 if(p!==again)throw Error('Passwords differ.')
 const g=await verifier(p)
 await commit('gate',undefined,g,()=>guard(token))
 return g
 })
 guard(token);gate=result;activity();await home()
 })()}
}
function guard(token:number){if(token!==generation)throw Error('Locked.')}
async function home(){
 const token=generation,{rows}=await native()
 guard(token)
 main.innerHTML=`<header>${brand}<button id="lock">Lock Page</button></header><output id="status"></output>`+rows.map(r=>'<p>'+esc(r.title)+'</p>').join('')
 $('lock').onclick=lockPage
}
if(document.body.className==='page')run(start)()
