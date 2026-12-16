const fs=require('node:fs'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [url,out,w='400',h='1238']=process.argv.slice(2),viewport={width:+w,height:+h};
if(!/^https?:\/\//.test(url)||!out) throw Error('Usage: node export.cjs URL output.html [width] [height]');
(async()=>{
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
try{
 const p=await browser.newPage({viewport,hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const cache=new Map();
 function get(u){
  if(!cache.has(u))cache.set(u,fetch(u,{signal:AbortSignal.timeout(25000)}).then(async r=>{
   if(!r.ok)throw Error(r.status);
   return {contentType:r.headers.get('content-type')||'application/octet-stream',body:Buffer.from(await r.arrayBuffer())}
  }).catch(()=>null));
  return cache.get(u)
 }
 await p.route('**/*',async r=>{
  const q=r.request(),u=q.url();
  if(q.method()!=='GET'||!/^https?:/.test(u)||['media','eventsource'].includes(q.resourceType()))return r.abort();
  const a=await get(u);return a?r.fulfill(a):r.abort()
 });
 const response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
 if(!response?.ok())throw Error('Page unavailable');
 await p.waitForTimeout(1600);
 for(let i=0;i<80;i++){
  await p.evaluate(()=>scrollBy(0,innerHeight*.8));await p.waitForTimeout(180);
  if(await p.evaluate(()=>scrollY+innerHeight>=document.documentElement.scrollHeight-2))break
 }
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(700);
 const data=async u=>{const a=await get(u);return a?'data:'+a.contentType.split(';')[0]+';base64,'+a.body.toString('base64'):u};
 const css=async (s,base)=>{
  const entries=[...s.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)];
  for(const [token,v] of entries)if(!/^(data:|#|blob:)/.test(v))s=s.replaceAll(token,'url("'+await data(new URL(v,base).href)+'")');
  return s.replace(/\((hover:\s*none|pointer:\s*coarse)\)/g,'(min-width:0px)')
 };
 const refs=await p.evaluate(()=>{
  document.querySelectorAll('script,noscript,iframe,object,embed,source,link:not([rel=stylesheet]),meta[http-equiv]').forEach(x=>x.remove());
  for(const x of document.querySelectorAll('*'))for(const a of [...x.attributes])if(/^on/i.test(a.name))x.removeAttribute(a.name);
  for(const a of document.links)if(/^https?:/.test(a.href)){a.href=a.href;a.target='_blank';a.rel='noopener'}else a.removeAttribute('href');
  for(const v of document.querySelectorAll('video,audio')){v.removeAttribute('src');v.removeAttribute('autoplay')}
  for(const i of document.images){i.src=i.currentSrc||i.src;i.removeAttribute('srcset');i.loading='eager'}
  return [...document.querySelectorAll('link,style,img,video[poster],[style]')].map(x=>[x.tagName,x.href||x.src||x.poster||'',x.tagName==='STYLE'?x.textContent:x.getAttribute('style')||''])
 });
 const values=await Promise.all(refs.map(async ([tag,u,s])=>{
  if(tag==='LINK')return [await css((await get(u))?.body.toString()||'',u),''];
  return [/^https?:/.test(u)?await data(u):u,await css(s,url)]
 }));
 const html=await p.evaluate(values=>{
  document.querySelectorAll('link,style,img,video[poster],[style]').forEach((x,i)=>{
   const [v,s]=values[i];
   if(x.tagName==='LINK'){let t=document.createElement('style');t.textContent=v;x.replaceWith(t)}
   else if(x.tagName==='STYLE')x.textContent=s;
   else {if(s)x.setAttribute('style',s);if(x.tagName==='IMG')x.src=v;if(x.tagName==='VIDEO')x.poster=v}
  });
  return document.documentElement.outerHTML
 },values);
 const result='<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+new URL(url).hostname+'</title><style>body{margin:0;background:#edf1f7}iframe{display:block;margin:auto;border:none;width:min(100%,'+w+'px);height:100dvh;background:white}</style><iframe sandbox="allow-popups allow-popups-to-escape-sandbox" title="移动页面" srcdoc="'+html.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"></iframe>';
 fs.writeFileSync(out,result,{flag:'wx'});
 const check=await browser.newPage({offline:true,viewport:{width:1280,height:+h}});
 await check.goto(pathToFileURL(out).href);await check.waitForTimeout(900);
 console.log(await check.frames()[1].evaluate(()=>({width:innerWidth,height:document.documentElement.scrollHeight,missing:[...document.images].filter(x=>!x.naturalWidth).length,footer:!!document.querySelector('footer'),title:document.querySelector('h1')?.innerText})));
}finally{await browser.close()}
})()
