import {native,put,safe} from './native.ts'
const main=document.querySelector('main')!
const $=(id:string)=>document.getElementById(id) as HTMLInputElement
const value=(id:string)=>$(id).value
const esc=(s:unknown)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const option=(id:string,text:string)=>`<option value="${esc(id)}">${esc(text)}</option>`
function message(s:string){if(!$("status"))return;$('status').textContent=s}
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
import {read,commit,serial} from './store.ts'
import {verifier,matches,type Gate} from './password.ts'
let generation=0,gate:Gate|undefined
const channel=new BroadcastChannel('locks')
function lockPage(){
 session.lock();generation++;gate=undefined
 main.replaceChildren()
 location.reload()
}
let timer:number
function activity(){clearTimeout(timer);timer=window.setTimeout(lockPage,300000)}
for(const ev of ['pointerdown','keydown','wheel'])addEventListener(ev,activity)
addEventListener('pagehide',()=>{session.lock();generation++;main.replaceChildren()})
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
 await different(p);const g=await verifier(p)
 await commit('gate',undefined,g,()=>guard(token))
 return g
 })
 guard(token);gate=result;activity();await home()
 })()}
}
function guard(token:number){if(token!==generation)throw Error('Locked.')}
import {Session,different,tier,vault} from './service.ts'
import {split,type Entry} from './model.ts'
import type {Link} from './native.ts'
const session=new Session(),mini=document.body.className==='popup'
type View=Awaited<ReturnType<Session['view']>>
let tab:chrome.tabs.Tab,layer=false,paint=0
function click(id:string,fn:()=>Promise<unknown>){
 const b=$(id)
 if(b)b.onclick=run(async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}finally{b.disabled=false}})
}
function form(id:string,fn:()=>Promise<unknown>){
 $(id).onsubmit=e=>{
 e.preventDefault()
 const b=$(id).querySelector('button.primary') as HTMLButtonElement
 if(b.disabled)return
 b.disabled=true;message('Working…')
 run(async()=>{try{await fn()}finally{b.disabled=false}})()
 }
}
const btn=(id:string,text:string)=>`<button type="button" id="${id}">${text}</button>`
const folders=(v:View)=>v.folders.map(f=>option(f.id,f.path)).join('')
function wipe(){
 session.lock();generation++;paint++;layer=false
 main.replaceChildren()
}
async function closePrivate(){
 wipe();await refresh()
}
async function refresh(note=''){
 if(mini)await popup()
 else if(gate)await home()
 if(note)message(note)
}
async function auth(){
 const token=generation,exists=!!await vault()
 guard(token)
 $('panel').innerHTML=`<form id="privateForm"><h3>${exists?'Unlock':'Create'} private vault</h3>
 ${password('second','Password 2')}${exists?'':password('repeat','Confirm Password 2')}
 <p>Use a different password. There is no reset. Back up before uninstalling or changing profiles.</p>
 <footer>${btn('cancel','Cancel')}<button class="primary">${exists?'Unlock':'Create'}</button></footer></form>`
 $('second').focus()
 click('cancel',closePrivate)
 form('privateForm',async()=>{
 const p=value('second')
 if(!exists&&p!==value('repeat'))throw Error('Passwords differ.')
 ;($('privateForm') as unknown as HTMLFormElement).reset()
 await session.authenticate(p,!exists)
 guard(token);activity();await refresh('Private vault open.')
 })
}
function tagField(rows:Entry[]){
 return `<label>Tags<input id="tags" autocomplete="off" placeholder="Work, reading, ideas"></label><div class="chips">${[...new Set(rows.flatMap(r=>r.tags))].sort().slice(0,15).map(t=>`<button type="button">${esc(t)}</button>`).join('')}</div>`
}
function chips(){
 document.querySelectorAll<HTMLButtonElement>('.chips button').forEach(b=>b.onclick=()=>{$('tags').value=split(value('tags')+','+b.textContent).join(', ')})
}
function privateFolder(rows:Entry[]){
 return `<label>Private folder<input id="folder" list="paths" value="Private" required autocomplete="off"></label><datalist id="paths">${[...new Set(rows.map(r=>r.path))].map(p=>option(p,p)).join('')}</datalist>`
}
async function popup(){
 const version=++paint
 const v=await session.view()
 if(version!==paint)return
 main.innerHTML=`<header>${brand}${btn('graph','Open Graph ↗')}</header><div class="layers">${btn('ordinary','Layer 1 · Chrome')}${btn('private','Layer 2 · Private')}</div><section id="panel"></section><output id="status"></output>`
 $('graph').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('page.html')})
 $(layer?'private':'ordinary').className='active'
 click('ordinary',closePrivate)
 click('private',async()=>{wipe();layer=true;await popup()})
 if(layer&&!session.open)return auth()
 let url=''
 try{url=safe(tab?.url||'')}catch{}
 const rows=layer?v.secret:v.normal
 const matches=rows.filter(r=>r.url===url&&(layer||!v.rows.find(x=>x.id===r.id)?.readonly))
 const originals=v.rows.filter(r=>r.url===url)
 const choices=(r:Entry|Link)=>option(r.id,r.path+' / '+r.title+' · '+r.id)
 $('panel').innerHTML=`${layer?btn('close','Lock Private'):''}
 <form id="quick"><label>Title<input id="title" autocomplete="off" required value="${esc(tab?.title||url)}"></label>
 <div class="muted" title="${esc(url)}">${esc(url||'Open an HTTP(S) page to save.')}</div>
 <label ${matches.length?'':'hidden'}>Save as<select id="match">${option('','New bookmark')+matches.map(choices).join('')}</select></label>
 ${layer?privateFolder(rows):'<label>Folder<select id="folder" required>'+folders(v)+'</select></label>'}
 ${tagField(rows)}
 <footer><small>${layer?'Encrypted on this device':'Native Chrome bookmark'}</small><button class="primary" ${url?'':'disabled'}>${layer&&originals.length?'Save private copy':'Save'}</button></footer></form>
 ${layer&&originals.length?`<hr><p>Saving a copy leaves ordinary copies visible.</p><select id="source" aria-label="Chrome source">${option('','Choose Chrome source')+originals.filter(r=>!r.readonly).map(choices).join('')}</select>${btn('move','Move selected Chrome bookmark')}`:''}`
 click('close',closePrivate)
 chips()
 const selected=()=>matches.find(r=>r.id===value('match'))
 $('match').onchange=()=>{
 const r=selected()
 $('title').value=r?.title||tab?.title||url;$('tags').value=r?.tags.join(', ')||''
 $('folder').value=layer?r?.path||'Private':v.rows.find(x=>x.id===r?.id)?.parent||v.folders[0]?.id||''
 }
 form('quick',async()=>{
 const id=selected()?.id
 const token=generation
 await session.save(layer,[{url,title:value('title'),date:Date.now(),tags:split(value('tags')),path:value('folder')}],value('folder'),id,v.rows.find(x=>x.id===id))
 guard(token);await refresh(layer?'Saved privately. Back up your vault.':'Saved in Chrome.')
 })
 click('move',()=>inbound(v,[value('source')]))
}
async function inbound(v:View,ids:string[]){
 const rows=v.rows.filter(r=>ids.includes(r.id))
 if(!rows.length||rows.some(r=>r.readonly))throw Error('Select writable Chrome bookmarks.')
 const duplicates=rows.filter(r=>v.secret.some(s=>s.url===r.url)).length
 if(!confirm(`Move ${rows.length} to Layer 2? ${duplicates} already match private URLs. Separate copies will be kept.\n${rows.map(r=>r.path+' / '+r.title+' #'+r.id).join('\n')}\nChrome removals may sync. Other copies, history and exports can remain. Uninstall can erase your private vault. Back up immediately.`))return
 const token=generation
 const removed=await session.moveIn(rows)
 guard(token)
 await refresh(`Verified ${rows.length} private copies. ${removed} Chrome removals confirmed. ${rows.length-removed} pending. Review other copies and back up now.`)
}
function recovery(v:View){
 return v.pending.map((j,i)=>`<article>Pending ${j.reverse?'return to Chrome':'move to private'} · ${esc(j.source.path+' / '+j.source.title)} · ${esc(j.source.id||'check Chrome')}
 ${!j.source.id?`<select aria-label="Match destination" id="pick${i}">${option('','Select verified destination')+v.rows.filter(r=>r.parent===j.source.parent&&r.url===j.source.url&&r.title===j.source.title).map(r=>option(r.id,r.path+' #'+r.id)).join('')}</select>`:''}
 ${btn('retry'+i,'Finish transfer')}${btn('keep'+i,'Keep existing copies')}</article>`).join('')
}
async function home(){
 if(!gate)return
 const version=++paint,v=await session.view()
 if(version!==paint||!gate)return
 main.innerHTML=`<header>${brand}${btn('unlock',session.open?'Lock Private':'Unlock Private')}${btn('lock','Lock Page')}</header><output id="status"></output><section id="panel"></section>
 ${recovery(v)}
 <section id="manager">${session.open?btn('move','Move selected to Layer 2')+'<label>Return to Chrome folder<select id="return">'+folders(v)+'</select></label>':''}
 ${[...v.normal,...v.secret].map((r,i)=>`<article><label>${i<v.normal.length?`<input type="checkbox" value="${esc(r.id)}" ${v.rows[i].readonly?'disabled':''}>`:'🔒 '}${esc(r.title)} · ${esc(r.path)}</label><small>${esc(r.url+' '+r.tags.join(', '))}</small> ${i>=v.normal.length?btn('back'+i,'Move back to Chrome'):''}</article>`).join('')}</section>`
 $('lock').onclick=()=>{channel.postMessage('page');lockPage()}
 click('unlock',session.open?closePrivate:auth)
 click('move',()=>inbound(v,Array.from(document.querySelectorAll<HTMLInputElement>('article input:checked')).map(c=>c.value)))
 v.secret.forEach((r,i)=>click('back'+(i+v.normal.length),async()=>{
 if(!confirm('This bookmark will be visible in Chrome and may sync. Move it?'))return
 await session.moveOut(r.id,value('return'));await refresh('Returned to Chrome.')
 }))
 v.pending.forEach((j,i)=>{
 for(const keep of [true,false])click((keep?'keep':'retry')+i,async()=>{
 if(!confirm(keep?'Clear this pending operation and retain all existing copies?':'Recheck destination and remove the verified source if still present?'))return
 await session.recover(j.id,keep,v.rows.find(r=>r.id===$('pick'+i)?.value));await refresh('Transfer resolved.')
 })
 })
}
async function boot(){
 const captured=mini?capture():undefined
 session.plus=await tier()
 if(mini){tab=await captured!;await popup()}else await start()
}
main.innerHTML=brand+'<output id="status"></output>'
run(boot)()
