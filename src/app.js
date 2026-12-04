import {Header,Footer} from './components/layout.js';
import {renderSection} from './components/sections.js';
import {connectInteractions} from './interactions.js';
const basePath=document.documentElement.dataset.basePath||'';
const siteURL=url=>/^\/(?!\/)/.test(url)?basePath+url:url;
async function getJSON(path){const r=await fetch(siteURL(path),{signal:AbortSignal.timeout(9000)});if(!r.ok)throw new Error(`Could not load ${path}`);return r.json();}

function mount(html) {
 const app=document.getElementById('app');
 if (!basePath) {
  app.innerHTML=html;
  return;
 }
 const template=document.createElement('template');
 template.innerHTML=html;
 for (const element of template.content.querySelectorAll('[href], [src], [poster], [style]')) {
  for (const attribute of ['href','src','poster']) {
   const value=element.getAttribute(attribute);
   if (value && value.startsWith('/') && !value.startsWith('//')) element.setAttribute(attribute,siteURL(value));
  }
  const style=element.getAttribute('style');
  if (style) element.setAttribute('style',style.replace(/url\((['"]?)(\/assets\/)/g,(_match,quote,folder)=>`url(${quote}${siteURL(folder)}`));
 }
 app.replaceChildren(template.content);
}

try{
 const [site,routes]=await Promise.all([getJSON('/content/site.json'),getJSON('/content/routes.json')]);
 const pathname=location.pathname.replace(/\/?$/,'/');
 const route=pathname.startsWith(basePath+'/')?pathname.slice(basePath.length):pathname;
 const key=routes[route];
 if(!key){
  document.title='Page not found — PPGF';
  mount(Header(site,route)+`<main id="main" class="wrap section"><h1>Page not found</h1><p>The page may have moved.</p><a class="button" href="/">Return home</a></main>`+Footer(site));
  connectInteractions(site);
 }else{
  const page=await getJSON(`/content/pages/${key}.json`);
  let relatedArticles = [];
  if (key.startsWith('article-')) {
   const blog = await getJSON('/content/pages/blog.json');
   const articles = blog.sections[0].articles;
   const index = articles.findIndex(item => item.href === page.route);
   if (index >= 0) relatedArticles = [
    {item:articles[index - 1], label:'Previous post'},
    {item:articles[index + 1], label:'Next post'}
   ].filter(entry => entry.item);
  }
  document.title=page.title+(key==='home'?'':' — PPGF');
  document.body.dataset.theme=page.theme||'default';document.body.dataset.page=key;
  if(key!=='home')document.querySelector('meta[name=description]').content=page.description||`${page.title} — Policy, Politics and Governance Foundation.`;
  mount(Header(site,page.route ?? route)+`<main id="main">${page.sections.map(s=>renderSection(s,site,relatedArticles,page.route ?? route)).join('')}</main>`+Footer(site));
  connectInteractions(site);
  if(location.hash){
   let anchor=location.hash.slice(1);
   try { anchor=decodeURIComponent(anchor); } catch { /* Keep a malformed fragment literal. */ }
   requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView());
  }
 }
}catch(error){
 console.error(error);
 document.getElementById('app').innerHTML=`<main id="main" class="wrap section"><h1>The page could not load</h1><p>Please refresh the page or <a href="mailto:updates@ppgf.in">contact PPGF</a> for help.</p></main>`;
}
finally {
 document.querySelector('.page-splash').classList.add('page-ready');
}
