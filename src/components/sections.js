import { contactForm } from './contact-form.js';
import { renderAlumni } from './alumni.js';
import { escape, rich, img, heading, paragraphs, actions, button } from './html.js';
const intro=s=>`<div class="section-intro">${heading(s.heading,s.titleLevel||2)}${paragraphs(s.paragraphs)}</div>`;
function card(c,{photo=false, icon=false, step=false,badge=false,index=0}={}) {
 const image=c.icon||c.image;
 return `<article class="card${photo?' card-photo':''}${icon?' card-icon':''}${step?' card-step':''}">
 ${step?`<span class="step-number" aria-hidden="true">${image?img(image,''):`0${index+1}`}</span>`:badge&&image?`<span class="card-icon-badge">${img(image,'')}</span>`:img(image,c.image&&!c.icon?plain(c.title):'')}
 <div class="card-content">${heading(c.title,3)}${c.meta?`<p class="card-meta">${escape(c.meta)}</p>`:''}${c.description?`<p>${escape(c.description)}</p>`:''}${c.link?button(c.link):''}</div></article>`;
}
function plain(s=''){const t=document.createElement('template');t.innerHTML=s;return t.content.textContent.replace(/\s+/g,' ').trim();}
export function renderSection(s,site,relatedArticles = [],route) {
 const attrs=`id="${escape(s.id)}" class="section section-${escape(s.type)}${s.tone?' tone-'+escape(s.tone):''}"`;
 const wrap=(body, style = '')=>`<section ${attrs}${style}><div class="wrap">${body}</div></section>`;
 switch(s.type) {
 case 'homeHero': return `<section ${attrs}><video class="hero-video" autoplay muted loop playsinline preload="metadata" poster="${escape(s.image)}" aria-hidden="true"><source src="${escape(s.video)}" type="video/mp4"></video><div class="hero-shade"></div><span class="hero-preloader" aria-hidden="true"></span><div class="hero-inner wrap">${heading(s.heading,1)}${paragraphs(s.paragraphs)}${actions(s.buttons)}</div><button class="video-toggle" aria-label="Pause background video" aria-pressed="false">Pause video</button></section>`;
 case 'banner':return `<section ${attrs} style="--banner-image:url('${escape(s.image)}')"><div class="wrap">${heading(s.heading,1)}${paragraphs(s.paragraphs)}</div></section>`;
 case 'heading':return wrap(`${intro(s)}${actions(s.buttons)}`, s.background ? ` style="--heading-texture:url('${escape(s.background)}')"` : '');
 case 'collage':return wrap(`<div class="collage-grid"><div class="collage-copy">${img(s.secondaryImage,'Students learning and engaging together','collage-secondary')}${paragraphs(s.paragraphs)}${actions(s.buttons)}</div><div class="collage-visual">${img(s.image,'PPGF programme participants','collage-main')}</div></div>`);
 case 'stats':return wrap(`${s.heading ? intro(s) : ''}<dl class="stats-grid">${s.items.map(c=>`<div class="stat"><dt>${img(c.icon,'')}<span>${escape(c.label)}</span></dt><dd>${escape(c.prefix)}<span data-counter="${escape(c.value)}">${escape(Number(c.value).toLocaleString('en-IN'))}</span>${escape(c.suffix)}</dd>${c.description?`<dd class="stat-description">${escape(c.description)}</dd>`:''}</div>`).join('')}</dl>`);
 case 'programmeCards':return wrap(`${intro(s)}<div class="programme-grid">${s.cards.map(c=>`<article class="programme-card" style="--card-color:${escape(c.color)}">${img(c.background,'','programme-photo')}${img(c.image,plain(c.title),'programme-logo')}<div>${heading(c.title,3)}<p>${escape(c.description)}</p>${button(c.link)}</div></article>`).join('')}</div>`);
 case 'programmeBanner':return wrap(`<div class="programme-brand">${img(s.image,site.navigation.find(n=>n.href===route)?.label||'Programme logo','',true)}</div><nav class="programme-nav" aria-label="On this page">${s.links.map(l=>`<a href="${escape(l.href)}">${escape(l.label)}</a>`).join('')}</nav>`);
 case 'programmeTimeline': return wrap(`${intro(s)}<ol class="programme-timeline">${s.phases.map(phase=>`
  <li class="timeline-phase">
   <div class="timeline-content">
    <p class="timeline-period">${escape(phase.period)}</p>
    ${heading(escape(phase.title),3)}<p>${escape(phase.description)}</p>
    ${phase.practicum ? `<div class="timeline-practicum">
      <p class="timeline-period">${escape(phase.practicum.period)}</p>
      ${heading(escape(phase.practicum.title),4)}<p class="practicum-subtitle">${escape(phase.practicum.subtitle)}</p>
      <p>${escape(phase.practicum.description)}</p>
      <p class="cohort-label">${escape(phase.practicum.cohort)}</p>
      <dl class="practicum-stats">${phase.practicum.stats.map(stat=>`<div><dt>${escape(stat.label)}</dt><dd><span data-counter="${escape(stat.value)}">${escape(stat.value)}</span></dd></div>`).join('')}</dl>
     </div>` : ''}
   </div>
   ${img(phase.image,phase.imageAlt,'timeline-image')}
  </li>`).join('')}</ol>`);
 case 'projects': return wrap(`${intro(s)}<div class="project-grid">${s.projects.map(project=>`
  <article class="project-card">
   ${heading(escape(project.title),3)}<p>${escape(project.summary)}</p>
   <div class="project-author"><h4>${escape(project.author)}</h4><p>${escape(project.bio)}</p></div>
  </article>`).join('')}</div>`);
 case 'split':return wrap(`<div class="split-grid"><div class="split-copy">${heading(s.heading,1)}${s.subheading?`<p class="split-subheading">${escape(s.subheading)}</p>`:''}${paragraphs(s.paragraphs)}${actions(s.buttons)}</div>${img(s.image,plain(s.heading),'split-image',true)}</div>`);
 case 'iconCards':return wrap(`${intro(s)}<div class="cards-grid count-${s.cards.length}">${s.cards.map(c=>card(c,{icon:true,badge:s.iconBadge})).join('')}</div>`);
 case 'trainingStages':return wrap(`${intro(s)}<ol class="training-stages" role="list">${s.cards.map((stage,index)=>`
  <li>
   <span class="training-stage-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span>
   <div class="training-stage-content">
    <div class="training-stage-heading">
     <span class="training-stage-icon">${img(stage.icon || stage.image,'')}</span>
     <div>${heading(stage.title,3)}<p class="training-stage-meta">${escape(stage.meta)}</p></div>
    </div>
    <p>${escape(stage.description)}</p>
   </div>
  </li>`).join('')}</ol>`);
 case 'photoCards':return wrap(`${intro(s)}<div class="cards-grid count-${s.cards.length}">${s.cards.map(c=>card(c,{photo:true})).join('')}</div>`);
 case 'learning':return wrap(`<div class="learning-grid">${img(s.image,plain(s.heading),'learning-image')}<div>${heading(s.heading)}${paragraphs(s.paragraphs)}<div class="learning-list">${s.cards.map(c=>`<article><span class="learning-icon">${img(c.icon||c.image,'')}</span><div>${heading(c.title,3)}<p>${escape(c.description)}</p></div></article>`).join('')}</div></div></div>`);
 case 'eligibility':return wrap(`${intro(s)}<div class="eligibility-grid">${img(s.image,'Programme learning environment')}<div>${heading(s.subheading,3)}${paragraphs(s.details)}</div></div>`);
 case 'steps':return wrap(`${intro(s)}<div class="cards-grid count-${s.cards.length}">${s.cards.map((c,index)=>card(c,{step:true,index})).join('')}</div>`);
 case 'faqs':return wrap(`${intro(s)}<div class="faq-grid">${img(s.image,'Participants discussing policy and governance')}<div class="accordion">${s.items.map((q,i)=>`<details name="${escape(s.id)}"><summary><span>${escape(q.question)}</span><span class="faq-symbol" aria-hidden="true"></span></summary><div class="faq-answer">${rich(q.answer)}</div></details>`).join('')}</div>`);
 case 'cta':return `<section ${attrs} style="--banner-image:url('${escape(s.image)}')"><div class="wrap">${heading(s.heading)}${paragraphs(s.paragraphs)}${actions(s.buttons)}</div></section>`;
 case 'philosophy':return wrap(`${intro(s)}<div class="cards-grid philosophy-grid">${[...(s.beliefs || []), ...s.cards].map(c=>card(c,{icon:true})).join('')}</div>`);
 case 'alumni':return wrap(`${intro(s)}${renderAlumni(site.fellows)}`);
 case 'tabs':return wrap(`${intro(s)}<div class="selection-tabs" data-tabs><div class="tab-list" role="tablist" aria-label="Application information">${s.tabs.map((g,i)=>`<button role="tab" id="${s.id}-tab-${i}" aria-controls="${s.id}-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${escape(g.label)}</button>`).join('')}</div>${s.tabs.map((g,i)=>`<div class="selection-panel" role="tabpanel" id="${s.id}-panel-${i}" aria-labelledby="${s.id}-tab-${i}" tabindex="0"${i?' hidden':''}>${g.blocks.map(b=>renderBlock(b)).join('')}</div>`).join('')}</div>`);
 case 'gallery':return wrap(`${intro(s)}<div class="photo-carousel" data-photo-carousel><div class="gallery-strip" aria-label="Fellowship photo gallery">${s.images.map((src,i)=>`<a href="${escape(src)}" aria-haspopup="dialog" aria-label="Open fellowship photo ${i+1}">${img(src,`Fellowship activity ${i+1}`)}</a>`).join('')}</div><button type="button" class="photo-prev" aria-label="Previous photo">‹</button><button type="button" class="photo-next" aria-label="Next photo">›</button><div class="photo-pagination" aria-label="Select a photo">${s.images.map((_,i)=>`<button type="button" aria-label="Go to photo ${i+1}"></button>`).join('')}</div><dialog class="photo-lightbox" aria-label="Fellowship photo"><button type="button" class="lightbox-close" aria-label="Close photo">×</button><button type="button" class="lightbox-prev" aria-label="Previous photo">‹</button><img alt=""><button type="button" class="lightbox-next" aria-label="Next photo">›</button><p aria-live="polite"></p></dialog></div>`);
 case 'quotes': {
  const home = document.body.dataset.page === 'home';
  const slides = s.quotes.map(q=>`<figure class="quote-slide"${home ? '' : ' hidden'}><blockquote>${escape(q.quote)}</blockquote><figcaption>${img(q.image,'')}<div><strong>${escape(q.name)}</strong><span>${escape(q.role)}</span></div></figcaption></figure>`).join('');
  if (s.layout === 'grid') {
   return wrap(`${intro(s)}<div class="testimonial-grid">${s.quotes.map(q=>{
    const excerpt = q.quote.length > 110 ? q.quote.slice(0,111).replace(/\s+\S*$/, '') + '…' : q.quote;
    return `<article class="testimonial-card">
     ${img(q.image,'','testimonial-portrait')}
     <div class="testimonial-copy">
      <h3>${escape(q.name)}</h3><p class="testimonial-role">${escape(q.role)}</p>
      <p class="testimonial-preview">${escape(excerpt)}</p>
      <details name="testimonials-${escape(s.id)}">
       <summary><span class="testimonial-more">Read more</span><span class="testimonial-less">Read less</span><span class="sr-only"> from ${escape(q.name)}</span></summary>
       <blockquote>${escape(q.quote)}</blockquote>
      </details>
     </div>
    </article>`;
   }).join('')}</div>`);
  }
  if (home) {
   const duplicate = s.quotes.length > 1 ? `<div class="quote-group quote-copy" aria-hidden="true">${slides}</div>` : '';
   return wrap(`${intro(s)}<div class="quote-carousel"><div class="quote-track${duplicate ? ' quote-loop' : ''}" style="--quote-count:${s.quotes.length}"><div class="quote-group">${slides}</div>${duplicate}</div></div>`);
  }
  return wrap(`${intro(s)}<div class="quote-carousel" data-carousel><div class="quote-track">${slides}</div><div class="carousel-controls"><button data-prev aria-label="Previous testimonial">‹</button><p aria-live="polite"><span data-current>1</span> / ${s.quotes.length}</p><button data-next aria-label="Next testimonial">›</button></div></div>`);
 }
 case 'articles':{
  const carousel = s.carousel;
  const cards = s.articles.map(a=>`<article>${a.image?`<a class="article-image" href="${escape(a.href)}" tabindex="-1" aria-hidden="true">${img(a.image,'')}</a>`:''}<div class="article-copy">${heading(`<a href="${escape(a.href)}">${escape(a.title)}</a>`,3)}${carousel?`<a class="text-link" href="${escape(a.href)}">Read More<span class="sr-only">: ${escape(a.title)}</span></a>`:`<p class="article-meta">By <a href="/author/ppgfadmin/">PpgfAdmin</a>${a.date?` · <time datetime="${escape(a.date)}">July 4, 2026</time>`:''}</p>`}</div></article>`).join('');
  return wrap(`${intro(s)}<div class="${carousel?'article-carousel':'article-list'}"${carousel?' data-article-carousel':''}><div class="article-grid">${cards}</div>${carousel?`<div class="article-controls"><button type="button" data-prev aria-label="Previous article"></button><button type="button" data-next aria-label="Next article"></button></div>`:''}</div>`);
 }
 case 'editorial':return wrap(`<div class="editorial-layout${s.image?' editorial-with-image':''}${s.reverse?' editorial-reverse':''}"${s.background?` style="--editorial-image:url('${escape(s.background)}')"`:''}>
  ${s.image?img(s.image,'','editorial-photo'):''}<div class="editorial-copy">${heading(s.heading,s.image?2:3)}${heading(s.subheading,3)}${paragraphs(s.paragraphs)}${actions(s.buttons)}</div></div>`);
 case 'archive':{
  const query = new URLSearchParams(location.search).get('s')?.trim() || '';
  const articles = s.articles.filter(item => !query || item.title.toLowerCase().includes(query.toLowerCase()));
  return wrap(`<h1 class="sr-only">${escape(s.heading)}</h1><div class="archive-grid"><div class="archive-posts">${articles.length ? articles.map(item=>`<article><a href="${escape(item.href)}">${img(item.image,'')}${heading(escape(item.title),2)}</a><p class="article-meta"><time datetime="${escape(item.date)}">July 4, 2026</time></p></article>`).join('') : '<p>No posts match your search.</p>'}</div><aside class="archive-sidebar"><div><form class="archive-search" role="search"><label for="archive-search">Search</label><input id="archive-search" name="s" type="search" value="${escape(query)}"><button type="submit" class="button">Search</button></form></div><div><h2>Recent Posts</h2><ul>${s.articles.map(item=>`<li><a href="${escape(item.href)}">${escape(item.title)}</a></li>`).join('')}</ul></div></aside></div>`);
 }
 case 'conversations':return `<section ${attrs} style="--banner-image:url('${escape(s.background)}')"><div class="wrap">${intro(s)}<div class="conversation-grid">${s.cards.map((c,i)=>`<a href="/blog/" class="conversation-card">${heading(c.title,3)}${c.description?`<p>${escape(c.description)}</p>`:''}</a>`).join('')}</div></div></section>`;
 case 'featureCards':return wrap(`<div class="cards-grid count-3">${s.cards.map(c=>`<a class="feature-card" href="${plain(c.title)==='Testimonials'?'/#section-3a6389a':'/blog/'}" style="--card-image:url('${escape(c.background)}')">${img(c.image,'')}${heading(c.title,3)}<p>${escape(c.description)}</p></a>`).join('')}</div>`);
 case 'contact':return wrap(`<div class="contact-grid"><div>${heading(s.heading)}<dl class="contact-details"><dt>Email</dt><dd><a href="mailto:${escape(site.footer.email)}">${escape(site.footer.email)}</a></dd></dl></div><div>${heading(s.formHeading)}${contactForm({endpoint:site.forms.contactEndpoint})}</div></div>`);
 case 'article':return wrap(`<article class="article-body">${img(s.image,'','article-cover',true)}<div class="article-text">${heading(s.heading,1)}${rich(s.body)}</div></article><nav class="article-neighbours" aria-label="Related articles">${relatedArticles.map(({item,label})=>`<a href="${escape(item.href)}"><span>${label}</span>${escape(item.title)}</a>`).join('')}</nav>`);
 default:throw new Error(`Unknown section type: ${s.type}`);
 }
}
function renderBlock(b) {
 if(b.kind==='stages')return `<div class="stage-tabs" data-tabs><div class="tab-list" role="tablist" aria-label="Selection stages">${b.items.map((x,i)=>`<button role="tab" id="selection-stage-tab-${i}" aria-controls="selection-stage-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">Stage ${i+1}</button>`).join('')}</div>${b.items.map((x,i)=>`<div class="stage-panel" role="tabpanel" id="selection-stage-panel-${i}" aria-labelledby="selection-stage-tab-${i}" tabindex="0"${i?' hidden':''}>${heading(x.title,3)}${paragraphs(x.paragraphs)}</div>`).join('')}</div>`;

 if(b.kind==='heading')return heading(b.html||b.text,3);
 if(b.kind==='text')return `<div class="rich-copy">${rich(b.html)}</div>`;
 if(b.kind==='image')return img(b.src,'','tab-icon');
 if(b.kind==='card')return card({title:b.titleHtml||b.title,description:b.description,image:b.image});
 return '';
}
