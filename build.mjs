import {build} from 'esbuild'
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const dev=process.argv[2]!=='release', outdir=dev?'dist':'release'
mkdirSync(outdir,{recursive:true})
await build({entryPoints:['src/ui.ts','src/worker.ts'],outdir,bundle:true,define:{DEV:String(dev)},minify:true})
for(const name of ['popup','page'])writeFileSync(outdir+'/'+name+'.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>LockMarks!</title><link rel="stylesheet" href="style.css"><body class="${name}"><main></main><script src="ui.js"></script></body></html>`)
copyFileSync('src/style.css',outdir+'/style.css')
writeFileSync(outdir+'/manifest.json',JSON.stringify({manifest_version:3,name:'LockMarks!',version:'1.0.0',permissions:['bookmarks','activeTab','storage','contextMenus'],action:{default_popup:'popup.html'},background:{service_worker:'worker.js'},content_security_policy:{extension_pages:"script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; connect-src 'none'; base-uri 'none'"}},null,2))
if(dev)writeFileSync('LockMarks-dev.zip',execFileSync('zip',['-q','-','manifest.json','page.html','popup.html','style.css','worker.js','ui.js'],{cwd:outdir}))
