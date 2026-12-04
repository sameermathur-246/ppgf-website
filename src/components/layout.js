import { contactForm } from './contact-form.js';
import { escape, img } from './html.js';
export function Header(site, route) {
  return `<header class="site-header"><div class="header-inner wrap">
    <a class="brand" href="/" aria-label="PPGF Home">${img(site.logo,'PPGF — Policy, Politics and Governance Foundation','',true)}</a>
    <button class="menu-toggle" aria-expanded="false" aria-controls="main-navigation"><span></span><span></span><span></span><span class="sr-only">Menu</span></button>
    <button type="button" class="menu-scrim" aria-label="Close menu" tabindex="-1" hidden></button>
    <nav id="main-navigation" aria-label="Main navigation">${site.navigation.map(n => `<a href="${escape(n.href)}"${route===n.href?' aria-current="page"':''}>${escape(n.label)}</a>`).join('')}</nav>
  </div></header>`;
}
export function Footer(site) {
 const f=site.footer;
 return `<footer class="site-footer" style="--footer-image:url('${escape(f.background)}')"><div class="footer-art"><a href="/" aria-label="PPGF Home">${img(f.logo,'PPGF','footer-logo')}</a></div><div class="wrap footer-grid">
 <div class="footer-intro"><p class="footer-name">${escape(f.heading)}</p><p>${escape(f.description)}</p></div>
 <div><h2>QUICK LINKS</h2><ul>${f.quickLinks.map(n=>`<li><a href="${escape(n.href)}">${escape(n.label)}</a></li>`).join('')}</ul></div>
 <div><h2>PROGRAMMES</h2><ul>${site.navigation.slice(2,5).map(n=>`<li><a href="${escape(n.href)}">${escape(n.label)}</a></li>`).join('')}</ul></div>
 <div class="footer-inquiry"><h2>${escape(f.contactHeading)}</h2><div class="inquiry-box">${contactForm({compact:true,endpoint:site.forms.contactEndpoint})}</div><div class="footer-contact-links"><a class="inquiry-email" href="mailto:${escape(f.email)}">${escape(f.email)}</a><div class="social-links">${f.socials.map(n=>`<a href="${escape(n.href)}" aria-label="${escape(n.label)}" target="_blank" rel="noopener noreferrer">${img(n.icon,'')}</a>`).join('')}</div></div></div>
 </div><div class="footer-credit"><div class="footer-bottom wrap"><p>${escape(f.copyright)}</p><a href="${escape(f.sourceDesignCredit.href)}" target="_blank" rel="noopener noreferrer">${escape(f.sourceDesignCredit.label)}</a></div></div></footer><button class="back-top" hidden aria-label="Back to top">↑</button>`;
}
