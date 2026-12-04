import { connectArticleCarousel } from "./components/article-carousel.js";

import { connectPhotoCarousel } from './components/photo-carousel.js';
import { connectMotion } from './motion.js';
import { connectAlumni } from './components/alumni.js';

export function connectInteractions(site) {
 const alumni = document.querySelector('[data-alumni]');
 if (alumni) connectAlumni(alumni);
 connectMotion();
 for (const carousel of document.querySelectorAll("[data-article-carousel]")) connectArticleCarousel(carousel);

 for (const gallery of document.querySelectorAll('[data-photo-carousel]')) connectPhotoCarousel(gallery);
 const menu = document.querySelector('.menu-toggle');
 const scrim = document.querySelector('.menu-scrim');
 const nav = document.querySelector('#main-navigation');
 const page = document.querySelectorAll('main, footer, .brand, .back-top, .skip-link');

 function setMenu(open) {
  for (const element of page) element.inert = open;
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  scrim.hidden = !open;
  document.body.classList.toggle('menu-open', open);
 }

 menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  setMenu(open);
  if (open) nav.querySelector('a')?.focus({preventScroll:true});
 });
 function closeMenu() {
  setMenu(false);
  menu.focus({preventScroll:true});
 }
 scrim.addEventListener('click', closeMenu);
 nav.addEventListener('click', event => {
  if (event.target.closest('a') && nav.classList.contains('open')) setMenu(false);
 });
 matchMedia('(min-width: 1025px)').addEventListener('change', event => {
  if (event.matches && nav.classList.contains('open')) setMenu(false);
 });
 document.addEventListener('keydown', event => {
  if (!nav.classList.contains('open')) return;
  if (event.key === 'Escape') closeMenu();
  if (event.key !== 'Tab') return;
  const links = nav.querySelectorAll('a');
  const first = links[0];
  const last = links[links.length - 1];
  if (event.shiftKey && document.activeElement === first) {
   event.preventDefault();
   last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
   event.preventDefault();
   first?.focus();
  }
 });
 for(const root of document.querySelectorAll('[data-tabs]')){
  const list=root.querySelector(':scope > .tab-list');if(!list)continue;
  const tabs=[...list.querySelectorAll('[role=tab]')];
  function activate(tab){for(const t of tabs){const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!active;}}
  for(const t of tabs){t.addEventListener('click',()=>activate(t));t.addEventListener('keydown',e=>{let i=tabs.indexOf(t);if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();activate(tabs[i]);tabs[i].focus();});}
 }
 for(const root of document.querySelectorAll('[data-carousel]')){
  const slides=[...root.querySelectorAll('.quote-slide')];let i=0;
  const desktop = matchMedia('(min-width: 768px)');
  function go(step) {
   if (!slides.length) return;
   const visible = desktop.matches ? 2 : 1;
   i=(i+step+slides.length)%slides.length;
   const ordered = slides.slice(i).concat(slides.slice(0,i));
   ordered.forEach((slide,index)=>{
    slide.hidden = index >= visible;
    root.querySelector('.quote-track').append(slide);
   });
   root.querySelector('[data-current]').textContent=String(i+1);
  }
  go(0);
  desktop.addEventListener('change',()=>go(0));
  root.querySelector('[data-prev]')?.addEventListener('click',()=>go(-1));root.querySelector('[data-next]')?.addEventListener('click',()=>go(1));
 }
 const dialog=document.querySelector('#notice-dialog');
 for(const b of document.querySelectorAll('[data-notice]'))b.addEventListener('click',()=>{document.querySelector('#notice-message').textContent=b.dataset.notice;dialog.showModal();});
 for(const b of document.querySelectorAll('[data-close-dialog]'))b.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 const backTop=document.querySelector('.back-top');const updateBackTop=()=>{backTop.hidden=scrollY<600;};addEventListener('scroll',updateBackTop,{passive:true});updateBackTop();
 document.querySelector('.back-top')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 const video = document.querySelector('.hero-video');
 if (video) {
  const hero = video.closest('section');
  const toggle = hero.querySelector('.video-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.style.setProperty('--hero-poster', `url('${video.poster}')`);
  video.playbackRate = 1;
  if (reduced) {
   video.pause();
   toggle.hidden = true;
  } else if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA && !video.error) {
   const loader = setTimeout(() => hero.classList.add('video-loading'), 150);
   const stopLoading = () => {
    clearTimeout(loader);
    hero.classList.remove('video-loading');
   };
   video.addEventListener('loadeddata', stopLoading, {once:true});
   video.addEventListener('error', stopLoading, {once:true,capture:true});
   setTimeout(stopLoading, 10000);
  }
  function updateVideoButton() {
   const action = video.paused ? 'Play' : 'Pause';
   toggle.textContent = `${action} video`;
   toggle.setAttribute('aria-label', `${action} background video`);
   toggle.setAttribute('aria-pressed', String(video.paused));
  }
  video.addEventListener('play', updateVideoButton);
  video.addEventListener('pause', updateVideoButton);
  toggle.addEventListener('click', () => {
   if (video.paused) video.play().catch(updateVideoButton);
   else video.pause();
  });
 }
 const endpoint = site.forms.contactEndpoint;
 for (const form of document.querySelectorAll('[data-form="contact"]')) {
  form.addEventListener('submit', async event => {
   event.preventDefault();
   const status = form.querySelector('.form-status');
   const data = new FormData(form);
   if (!endpoint) {
    const subject = data.get('subject') || 'PPGF enquiry';
    const contact = [`Name: ${data.get('name')}`, `Email: ${data.get('email')}`];
    if (data.get('phone')) contact.push(`Phone: ${data.get('phone')}`);
    const body = [...contact, '', data.get('message')].join('\r\n');
    status.textContent = `Send the draft from your email app, or email ${site.footer.email} directly.`;
    location.href = `mailto:${site.footer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return;
   }

   const submit = form.querySelector('[type=submit]');
   submit.disabled = true;
   status.textContent = 'Sending…';
   try {
    const response = await fetch(endpoint, {
     method:'POST', body:data, headers:{Accept:'application/json'}, signal:AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Request failed');
    status.textContent = 'Thank you. Your enquiry was sent.';
    form.reset();
   } catch {
    status.textContent = 'Your enquiry could not be sent. Please try again or contact PPGF by email.';
   } finally {
    submit.disabled = false;
   }
  });
 }
}
