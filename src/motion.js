export function connectMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entrance-active');
      entrances.unobserve(entry.target);
    }
  }, { threshold:0.15 });
  for (const target of document.querySelectorAll('.hero-inner, .section-intro, .programme-grid, .alumni-layout, .collage-copy > *, .collage-visual, .section > .wrap > :not(.section-intro), .footer-art .footer-logo, .footer-grid > div, .footer-bottom')) {
    entrances.observe(target);
  }

  const numberFormat = new Intl.NumberFormat('en-IN');
  const counters = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target;
      const end = Number(target.dataset.counter);
      if (!Number.isFinite(end)) continue;
      const start = performance.now();
      const tick = time => {
        const progress = Math.min(1, Math.max(0, (time - start) / 2000));
        target.textContent = numberFormat.format(Math.round(end * progress));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counters.unobserve(target);
    }
  });
  for (const target of document.querySelectorAll('[data-counter]')) counters.observe(target);
}
