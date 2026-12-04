export function connectArticleCarousel(carousel) {
  const track = carousel.querySelector('.article-grid');
  const items = [...track.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let interval;

  function move(direction) {
    const first = track.firstElementChild;
    const last = track.lastElementChild;
    const step = track.children[1].offsetLeft - first.offsetLeft;
    if (direction > 0) track.append(first);
    else track.prepend(last);
    track.scrollTo({left:0, behavior:'instant'});
    if (reducedMotion.matches) return;
    for (const item of items) {
      item.getAnimations().forEach(animation => animation.cancel());
      item.animate([{transform:`translateX(${direction * step}px)`}, {transform:'translateX(0)'}],
        {duration:350, easing:'ease-out'});
    }
  }

  function updateAutoplay() {
    clearInterval(interval);
    if (inView && !document.hidden && !reducedMotion.matches && !carousel.matches(':hover, :focus-within')) {
      interval = setInterval(() => move(1), 4000);
    }
  }

  carousel.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-next]').addEventListener('click', () => move(1));
  for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    carousel.addEventListener(event, () => requestAnimationFrame(updateAutoplay));
  }
  document.addEventListener('visibilitychange', updateAutoplay);
  reducedMotion.addEventListener('change', updateAutoplay);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateAutoplay();
  }, {threshold:.25}).observe(carousel);
}
