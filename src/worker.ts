chrome.runtime.onInstalled.addListener(()=>chrome.contextMenus.create({id:"save",title:"Save to LockMarks!",contexts:["page","link"]}))
