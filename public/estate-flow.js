import {properties} from './design-catalog.js';
import {label} from './locale-label.js';

// Only the existing estate GET pages participate. Authentication and submission
// remain full server navigations, preserving the backend authorization boundary.
const main=document.querySelector('main');
const stages=new Map();
let current=null,request=null,sequence=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const status=document.createElement('p');
status.className='flow-status';status.setAttribute('role','status');status.hidden=true;
main.before(status);
function route(value) {
  const url=new URL(value,location.href);
  if(url.origin!==location.origin)return null;
  if(url.pathname==='/'||url.pathname==='/explore')return url;
  const match=/^\/design\/([a-z-]+)$/.exec(url.pathname);
  if(!match||!Object.hasOwn(properties,match[1]))return null;
  if((url.searchParams.get('name')||'').length>80)return null;
  return url;
}
const key=url=>url.pathname+url.search;
function signal(stage,active) {
  stage.node.hidden=!active;
  for(const root of stage.node.querySelectorAll('[data-intro],[data-tour]'))root.dispatchEvent(new CustomEvent('lyra-flow-active',{detail:{active}}));
  if(!active)for(const video of stage.node.querySelectorAll('video'))video.pause();
}
async function mount(stage) {
  const suffix=document.documentElement.lang==='en'?'.en':'';
  const intro=stage.node.querySelector('[data-intro]');
  const tour=stage.node.querySelector('[data-tour]');
  if(intro){const module=await import('./intro'+suffix+'.js');if(!stage.node.isConnected)return;module.mountIntro(intro);}
  if(tour){const module=await import('./tour'+suffix+'.js');if(!stage.node.isConnected)return;module.mountTour(tour);}
  stage.initialized=true;
  window.LyraMountSite?.(stage.node);
  const film=stage.node.querySelector('[data-arrival-film]');
  film?.addEventListener('ended',()=>{if(current===stage)navigate('/explore');});
}
function capture(node,doc=document) {
  return {node,title:doc.title,header:doc.querySelector('body>header')?.cloneNode(true),footer:doc.querySelector('body>footer')?.cloneNode(true),film:doc.body.classList.contains('film-page')};
}
function updateLocaleLinks() {
  for(const link of document.querySelectorAll('header .locale-link')) {
    const action=new URL(link.href);
    const next=new URL(action.searchParams.get('next')||'/',location.origin);
    if(next.origin!==location.origin)continue;
    // The language endpoint sets the chosen cookie. A retained explicit lang
    // query would override that cookie on its redirect back to this stage.
    next.searchParams.delete('lang');
    action.searchParams.set('next',next.pathname+next.search+next.hash);
    link.href=action.pathname+action.search;
  }
}
function shell(stage) {
  document.title=stage.title;
  document.body.classList.toggle('film-page',stage.film);
  document.querySelector('body>header')?.remove();
  if(stage.header)main.before(stage.header.cloneNode(true));
  document.querySelector('body>footer')?.remove();
  if(stage.footer)main.after(stage.footer.cloneNode(true));
  updateLocaleLinks();
  // A replaced header contains fresh theme controls; notify the established
  // preference controller rather than changing saved theme values.
  document.dispatchEvent(new Event('lyra-flow-shell'));
}
function identityChanged(doc,url) {
  if(doc.body.dataset.estateIdentity===document.body.dataset.estateIdentity)return false;
  // A cross-tab account switch invalidates every private draft, including live
  // File inputs. Clear them before crossing the full server navigation boundary.
  for(const stage of stages.values()){signal(stage,false);stage.node.replaceChildren();}
  stages.clear();main.replaceChildren();current=null;
  location.assign(url);return true;
}
async function navigate(value,{pop=false}={}) {
  let failed=false;
  const url=route(value);if(!url)return;
  const token=++sequence;request?.abort();request=new AbortController();
  status.hidden=false;status.textContent=label('جاري تحميل الجولة…');main.setAttribute('aria-busy','true');
  try {
    let stage=stages.get(key(url));
    if(stage){
      const checkUrl=new URL(url);checkUrl.searchParams.set('lang',document.documentElement.lang);
      const check=await fetch(checkUrl,{signal:request.signal,credentials:'same-origin',headers:{Accept:'text/html'}});
      if(!check.ok||check.redirected||new URL(check.url).origin!==location.origin)throw Error('Identity check failed');
      const checkedDoc=new DOMParser().parseFromString(await check.text(),'text/html');
      if(token!==sequence)return;
      if(identityChanged(checkedDoc,url))return;
    }
    if(!stage){
      if(stages.size>=24)throw Error('Stage capacity reached');
      const fetchUrl=new URL(url);fetchUrl.searchParams.set('lang',document.documentElement.lang);
      const response=await fetch(fetchUrl,{signal:request.signal,credentials:'same-origin',headers:{Accept:'text/html'}});
      if(!response.ok||response.redirected||new URL(response.url).origin!==location.origin)throw Error('Unexpected estate response');
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      if(token!==sequence)return;
      if(identityChanged(doc,url))return;
      if(doc.documentElement.lang!==document.documentElement.lang)throw Error('Language changed');
      const source=doc.querySelector('main');
      if(!source||!source.querySelector('[data-intro],[data-tour]'))throw Error('Estate view missing');
      const node=document.createElement('div');node.className='flow-stage';node.dataset.flowStage=url.pathname;
      node.append(...source.childNodes);node.querySelectorAll('script').forEach(script=>script.remove());
      stage=capture(node,doc);
      if(token!==sequence)return;
      stages.set(key(url),stage);stage.fresh=true;
    }
    if(token!==sequence)return;
    if(current===stage)return;
    const old=current;
    if(old){signal(old,false);old.node.remove();}
    current=stage;main.append(stage.node);stage.node.hidden=false;shell(stage);
    if(!pop)history.pushState({lyraEstate:true},'',url);
    if(!stage.initialized){await mount(stage);}else signal(stage,true);
    if(token!==sequence)return;
    if(!reduced.matches)stage.node.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
    const heading=stage.node.querySelector('h1,h2');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    scrollTo({top:0,behavior:'instant'});
    document.dispatchEvent(new CustomEvent('lyra-flow-change',{detail:{path:url.pathname}}));
  } catch(error) {
    if(error.name!=='AbortError'&&token===sequence){failed=true;status.hidden=false;status.textContent=label('تعذّر تحميل الجولة. حاول مرة أخرى.');return;}
  } finally {if(token===sequence){main.removeAttribute('aria-busy');if(!failed&&current?.node.isConnected)status.hidden=true;}}
}
const initial=document.createElement('div');initial.className='flow-stage';initial.dataset.flowStage=location.pathname;
initial.append(...main.childNodes);main.append(initial);
current=capture(initial);stages.set(key(new URL(location.href)),current);
updateLocaleLinks();
history.replaceState({lyraEstate:true},'',location.href);
await mount(current);
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.target||link.hasAttribute('download'))return;
  const url=route(link.href);if(!url)return;
  if(url.hash&&url.pathname===location.pathname)return;
  event.preventDefault();navigate(url);
});
document.addEventListener('submit',event=>{
  const form=event.target;
  if(!form.matches('.tour-other')||form.method.toLowerCase()!=='get')return;
  event.preventDefault();const url=new URL(form.action);url.search=new URLSearchParams(new FormData(form));navigate(url);
});
window.addEventListener('popstate',()=>{if(route(location.href))navigate(location.href,{pop:true});else location.reload();});
window.addEventListener('pagehide',()=>request?.abort());
// Revalidate identity after a full navigation through sign-in/out; live drafts
// must not reappear from an old authenticated document's back-forward cache.
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
