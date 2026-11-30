/**
 * src/word-highlight.js
 * Lightweight scroll-scrubbed word reveal for the editorial statement band.
 * Ensures 100% of words (including the last) reach full ink well before scrolling past.
 */

export function initWordHighlight(selector = '[data-word-highlight]') {
  const el = document.querySelector(selector);
  if (!el) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Wrap words inside text nodes while preserving inline elements like <strong>
  const words = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue && node.nodeValue.trim().length > 0) {
      textNodes.push(node);
    }
  }

  textNodes.forEach((textNode) => {
    const frag = document.createDocumentFragment();
    const parts = textNode.nodeValue.split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement('span');
        span.className = 'wh-word';
        span.textContent = part;
        frag.appendChild(span);
        words.push(span);
      }
    });
    textNode.parentNode.replaceChild(frag, textNode);
  });

  if (words.length === 0) return;
  el.classList.add('wh-ready');

  if (prefersReduced) {
    words.forEach((w) => w.classList.add('is-on'));
    return;
  }

  let rafId = 0;
  let lastCount = -1;

  const update = () => {
    rafId = 0;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;

    // Start lighting as the statement enters lower viewport (0.88 * vh),
    // finish 100% of words by the time its center crosses upper-mid viewport (0.42 * vh).
    const start = vh * 0.88;
    const end = vh * 0.42;
    const anchor = rect.top + rect.height * 0.35;
    const progress = Math.min(1, Math.max(0, (start - anchor) / Math.max(1, start - end)));
    const activeCount = progress >= 0.96 ? words.length : Math.round(progress * words.length);

    if (activeCount === lastCount) return;
    lastCount = activeCount;
    for (let i = 0; i < words.length; i++) {
      words[i].classList.toggle('is-on', i < activeCount);
    }
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        window.addEventListener('scroll', schedule, { passive: true });
        schedule();
      } else {
        window.removeEventListener('scroll', schedule);
        update();
      }
    },
    { rootMargin: '120px 0px 120px 0px' }
  );

  observer.observe(el);
  window.addEventListener('resize', schedule, { passive: true });
  update();
}
