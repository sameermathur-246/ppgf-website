export function connectPhotoCarousel(root) {
  const strip = root.querySelector('.gallery-strip');
  const photos = Array.from(strip.children);
  const dots = Array.from(root.querySelector('.photo-pagination').children);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let timer;
  let interacted = false;
  const lightbox = root.querySelector('.photo-lightbox');
  let lightboxIndex = 0;

  function showPhoto(index) {
    lightboxIndex = (index + photos.length) % photos.length;
    const source = photos[lightboxIndex];
    const image = lightbox.querySelector('img');
    image.src = source.href;
    image.alt = source.querySelector('img').alt;
    lightbox.querySelector('p').textContent = `${lightboxIndex + 1} / ${photos.length}`;
  }

  photos.forEach((photo,index) => photo.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    stopAfterInteraction();
    showPhoto(index);
    lightbox.showModal();
  }));
  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(lightboxIndex - 1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(lightboxIndex + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(lightboxIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(lightboxIndex + 1);
  });

  function positions() {
    const max = strip.scrollWidth - strip.clientWidth;
    return photos.map(photo => Math.min(max, photo.offsetLeft - photos[0].offsetLeft));
  }

  function activeIndex() {
    return positions().reduce((nearest, position, index, all) =>
      Math.abs(position - strip.scrollLeft) < Math.abs(all[nearest] - strip.scrollLeft) ? index : nearest, 0);
  }

  function updateDots() {
    const stops = positions();
    const active = activeIndex();
    dots.forEach((dot,index) => {
      dot.hidden = index > 0 && stops[index] === stops[index-1];
      dot.setAttribute('aria-current', String(index === active));
    });
  }

  function go(index) {
    const stops = [...new Set(positions())];
    strip.scrollTo({
      left:stops[(index + stops.length) % stops.length],
      behavior:reduceMotion.matches ? 'instant' : 'smooth'
    });
  }

  function stopAfterInteraction() {
    interacted = true;
    clearInterval(timer);
  }

  function updateTimer() {
    clearInterval(timer);
    if (!inView || interacted || reduceMotion.matches || document.hidden || root.matches(':hover, :focus-within')) return;
    timer = setInterval(() => go(activeIndex() + 1), 2000);
  }

  for (const [selector,offset] of [['.photo-prev',-1],['.photo-next',1]]) {
    root.querySelector(selector).addEventListener('click', () => {
      stopAfterInteraction();
      go(activeIndex()+offset);
    });
  }
  dots.forEach((dot,index) => dot.addEventListener('click', () => {
    stopAfterInteraction();
    go(index);
  }));
  strip.addEventListener('pointerdown', stopAfterInteraction);
  strip.addEventListener('scroll', updateDots, {passive:true});
  for (const event of ['pointerenter','pointerleave','focusin','focusout']) {
    root.addEventListener(event, () => requestAnimationFrame(updateTimer));
  }
  new ResizeObserver(updateDots).observe(strip);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateTimer();
  }, {threshold:.25}).observe(root);
  document.addEventListener('visibilitychange', updateTimer);
  reduceMotion.addEventListener('change', updateTimer);
  updateDots();
}
