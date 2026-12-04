// Content JSON is edited by the site owner. Still restrict rich copy to text markup.
export const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function rich(value = '') {
  const template = document.createElement('template');
  template.innerHTML = value;
  const allowed = new Set(['P','BR','STRONG','B','EM','I','SPAN','DIV','UL','OL','LI','A','H2','H3','H4','BLOCKQUOTE','FIGURE','FIGCAPTION','IMG']);
  for (const node of [...template.content.querySelectorAll('*')]) {
    if (!allowed.has(node.tagName)) { node.replaceWith(...node.childNodes); continue; }
    for (const attr of [...node.attributes]) {
      if (!['href','src','alt'].includes(attr.name)) node.removeAttribute(attr.name);
    }
    if (node.tagName === 'A' && !safeURL(node.getAttribute('href'))) node.removeAttribute('href');
    if (node.tagName === 'IMG') {
      if (!safeURL(node.getAttribute('src'))) {
        node.remove();
        continue;
      }
      node.loading = 'lazy';
      node.decoding = 'async';
    }
  }
  return template.innerHTML;
}
export function safeURL(url) { return typeof url === 'string' && /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(url); }
export function img(src, alt = '', className = '', eager = false) {
  return src ? `<img class="${escape(className)}" src="${escape(src)}" alt="${escape(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : '';
}
export function button(data, secondary = false) {
  const cls = `button${secondary ? ' button-secondary' : ''}`;
  if (!data.href) return `<button class="${cls}" type="button" data-notice="Programme details are not available yet.">${escape(data.label)}</button>`;
  const external = /^https?:\/\//.test(data.href);
  return `<a class="${cls}" href="${escape(data.href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(data.label)}</a>`;
}
export const actions = data => data?.length ? `<div class="actions">${data.map((b,i) => button(b, i>0)).join('')}</div>` : '';
export const paragraphs = data => (data || []).map(p => `<div class="rich-copy">${rich(p)}</div>`).join('');
export const heading = (text, level = 2, cls = '') => text ? `<h${level} class="${cls}">${rich(text)}</h${level}>` : '';
