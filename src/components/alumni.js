import { escape, img } from './html.js';

const portraitsPerPage = 30;

export function renderAlumni(fellows) {
  const groups = [...new Set(fellows.map(person => person.year))].sort((a,b)=>a-b).map(year => ({
    year,
    label:`${year}–${String(year + 1).slice(-2)}`,
    items:fellows.filter(person => person.year === year)
  }));
  const latest = groups.at(-1)?.year;
  return `<div class="alumni-layout" data-alumni>
    <div class="alumni-results" data-tabs>
      <div class="tab-list alumni-years" role="tablist" aria-label="Fellowship batch">
        ${groups.map(({year,label}) => `<button type="button" role="tab" id="alumni-year-${year}" aria-controls="alumni-batch-${year}" aria-selected="${year === latest}" tabindex="${year === latest ? 0 : -1}">${label}${year === latest ? ' <span>(current)</span>' : ''}</button>`).join('')}
      </div>
      <div id="alumni-roster">
        ${groups.map(group => {
          const pageCount = Math.ceil(group.items.length / portraitsPerPage);
          const pages = Array.from({length:pageCount}, (_, index) => {
            const portraits = group.items.slice(index * portraitsPerPage, (index + 1) * portraitsPerPage);
            return `<div class="alumni-grid" data-portrait-page="${index}"${index ? ' hidden' : ''}>
              ${portraits.map(person => `<article data-batch="${group.label}"${person.archive ? ' data-archive' : ''}><button class="alumni-person" type="button" aria-haspopup="dialog">${img(person.image, '')}<h3>${escape(person.title)}</h3></button><p hidden>${escape(person.education || person.summary)}</p></article>`).join('')}
            </div>`;
          });
          return `<div role="tabpanel" tabindex="-1" id="alumni-batch-${group.year}" aria-labelledby="alumni-year-${group.year}"${group.year === latest ? '' : ' hidden'}>
            ${pages.join('')}
            ${pageCount > 1 ? `<nav class="alumni-pagination" aria-label="Fellowship batch pages">
              ${pages.map((_, index) => `<button type="button" data-go-to-page="${index}" aria-label="Page ${index + 1}"${index ? '' : ' aria-current="page"'}>${index + 1}</button>`).join('')}
            </nav>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>
    <dialog class="alumni-dialog" aria-labelledby="alumni-person-name">
      <button type="button" class="dialog-close" aria-label="Close biography">×</button>
      <div class="alumni-biography">
        <img alt="">
        <div>
          <h3 id="alumni-person-name"></h3>
          <p class="alumni-batch"></p>
          <p class="alumni-education"></p>
          <a class="text-link alumni-archive" href="https://mukherjee.ppgf.in/fellowmate">Read fellow stories in the archive</a>
        </div>
      </div>
    </dialog>
  </div>`;
}

export function connectAlumni(root) {
  const dialog = root.querySelector('dialog');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  root.querySelector('#alumni-roster').addEventListener('click', event => {
    const pageButton = event.target.closest('[data-go-to-page]');
    if (pageButton) {
      if (pageButton.hasAttribute('aria-current')) return;
      const panel = pageButton.closest('[role="tabpanel"]');
      const current = pageButton.dataset.goToPage;
      for (const grid of panel.querySelectorAll('[data-portrait-page]')) {
        grid.hidden = grid.dataset.portraitPage !== current;
      }
      panel.querySelector('[aria-current]').removeAttribute('aria-current');
      pageButton.setAttribute('aria-current', 'page');
      panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    const button = event.target.closest('.alumni-person');
    if (!button) return;
    dialog.querySelector('img').src = button.querySelector('img').src;
    dialog.querySelector('h3').textContent = button.querySelector('h3').textContent;
    const profile = button.parentElement;
    const details = profile.querySelector('p').textContent;
    const fromArchive = profile.hasAttribute('data-archive');
    dialog.querySelector('.alumni-batch').textContent = `Mookerjee Fellowship · ${profile.dataset.batch}`;
    const educationLine = dialog.querySelector('.alumni-education');
    educationLine.hidden = !details;
    educationLine.textContent = details && !fromArchive ? `Education: ${details}` : details;
    dialog.querySelector('.alumni-archive').hidden = !fromArchive;
    dialog.showModal();
  });

}
