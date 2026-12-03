/**
 * src/projects-scroll.js
 * Vertical-scroll-to-horizontal-pan choreography for the Projects & Research section.
 * Combines a native CSS position:sticky scroll runway with GSAP ScrollTrigger scrubbing
 * on desktop/tablet viewports (>= 769px), falling back cleanly to native horizontal
 * touch swipe on narrow screens or when prefers-reduced-motion is enabled.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SCROLL_PAN_QUERY = '(min-width: 769px) and (prefers-reduced-motion: no-preference)';

export function createProjectsHorizontalRail({
  sectionEl,
  runwayEl,
  pinStageEl,
  viewportEl,
  listEl,
  allRows,
  controlsEl,
  counterEl,
  dotsEl,
  progressFillEl,
  hintEl,
  prevBtn,
  nextBtn
}) {
  if (!runwayEl || !pinStageEl || !viewportEl || !listEl) {
    return {
      refresh() {},
      scrollToCardById() {}
    };
  }

  const panMedia = window.matchMedia(SCROLL_PAN_QUERY);
  const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const getScrollBehavior = () => (reducedMotionMedia.matches ? 'instant' : 'smooth');
  const formatTwoDigits = (n) => String(n).padStart(2, '0');

  let visibleRows = [];
  let activeIndex = 0;
  let panTween = null;
  let isScrollPanMode = false;
  let stickyTop = 64;
  let stageHeight = 0;
  let panDistance = 0;
  let leadInBuffer = 0;
  let leadOutBuffer = 0;
  let nativeScrollRaf = 0;
  let resizeTimer = 0;

  function getNavHeight() {
    const nav = document.getElementById('topNav');
    return nav ? Math.round(nav.getBoundingClientRect().height) : 64;
  }

  function getBaseOffset() {
    return visibleRows.length > 0 ? visibleRows[0].offsetLeft : 0;
  }

  function measurePanDistance() {
    return Math.max(0, Math.ceil(listEl.scrollWidth - viewportEl.clientWidth));
  }

  function getCardOffset(idx) {
    if (visibleRows.length === 0) return 0;
    const clamped = Math.max(0, Math.min(idx, visibleRows.length - 1));
    const baseOffset = getBaseOffset();
    const maxDist = isScrollPanMode ? panDistance : Math.max(0, listEl.scrollWidth - listEl.clientWidth);
    return Math.max(0, Math.min(maxDist, visibleRows[clamped].offsetLeft - baseOffset));
  }

  function computeClosestIndex(currentX, maxDist) {
    const total = visibleRows.length;
    if (total <= 1) return 0;
    if (maxDist > 0 && currentX >= maxDist - 6) return total - 1;

    const baseOffset = getBaseOffset();
    let closest = 0;
    let minDist = Infinity;

    visibleRows.forEach((row, idx) => {
      const cardX = Math.max(0, row.offsetLeft - baseOffset);
      const dist = Math.abs(cardX - currentX);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });

    return closest;
  }

  function applyVisualState(currentX, maxDist) {
    const total = visibleRows.length;
    const hasMultiple = total > 1;

    listEl.classList.toggle('is-single', total === 1);
    if (controlsEl) controlsEl.hidden = !hasMultiple;

    if (!hasMultiple) {
      viewportEl.classList.remove('has-more-left', 'has-more-right');
      visibleRows.forEach((row) => row.classList.remove('is-active-card'));
      return;
    }

    const ratio = maxDist > 0 ? Math.max(0, Math.min(1, currentX / maxDist)) : 0;
    activeIndex = computeClosestIndex(currentX, maxDist);

    if (counterEl) {
      counterEl.textContent = `${formatTwoDigits(activeIndex + 1)} / ${formatTwoDigits(total)}`;
    }

    if (progressFillEl) {
      progressFillEl.style.transform = `scaleX(${Math.max(0.06, ratio)})`;
    }

    if (dotsEl) {
      Array.from(dotsEl.children).forEach((dot, idx) => {
        const active = idx === activeIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    visibleRows.forEach((row, idx) => {
      row.classList.toggle('is-active-card', idx === activeIndex);
    });

    if (prevBtn) prevBtn.disabled = currentX <= 2;
    if (nextBtn) nextBtn.disabled = maxDist <= 2 || currentX >= maxDist - 6;

    viewportEl.classList.toggle('has-more-left', currentX > 8);
    viewportEl.classList.toggle('has-more-right', maxDist > 8 && currentX < maxDist - 8);
  }

  function syncNativeUI() {
    if (isScrollPanMode) return;
    const maxScroll = Math.max(0, listEl.scrollWidth - listEl.clientWidth);
    applyVisualState(listEl.scrollLeft, maxScroll);
  }

  function scrollToIndex(idx, { instant = false } = {}) {
    if (visibleRows.length === 0) return;
    const clamped = Math.max(0, Math.min(idx, visibleRows.length - 1));

    if (isScrollPanMode && panTween && panTween.scrollTrigger) {
      const st = panTween.scrollTrigger;
      const targetX = getCardOffset(clamped);
      const ratio = panDistance > 0 ? targetX / panDistance : 0;
      const targetY = Math.round(st.start + ratio * (st.end - st.start));
      window.scrollTo({
        top: targetY,
        behavior: instant ? 'instant' : getScrollBehavior()
      });
      return;
    }

    const targetLeft = getCardOffset(clamped);
    listEl.scrollTo({
      left: targetLeft,
      behavior: instant ? 'instant' : getScrollBehavior()
    });
  }

  function teardownScrollPan() {
    if (panTween) {
      if (panTween.scrollTrigger) panTween.scrollTrigger.kill();
      panTween.kill();
      panTween = null;
    }
    isScrollPanMode = false;
    runwayEl.classList.remove('is-scroll-pan');
    runwayEl.style.height = '';
    pinStageEl.style.top = '';
    gsap.set(listEl, { clearProps: 'transform' });
  }

  function updateRunwayGeometry() {
    stageHeight = Math.ceil(pinStageEl.offsetHeight);
    panDistance = measurePanDistance();

    // Slight entry & exit dwell buffers while pinned so Card 1 settles before panning
    // and the last card pauses briefly before unsticking into the next section.
    leadInBuffer = Math.min(180, Math.max(100, Math.round(panDistance * 0.14)));
    leadOutBuffer = Math.min(200, Math.max(120, Math.round(panDistance * 0.16)));

    const navH = getNavHeight();
    const extraSpace = Math.max(0, (window.innerHeight - navH - stageHeight) * 0.32);
    stickyTop = Math.round(navH + Math.min(extraSpace, 44));
    pinStageEl.style.top = `${stickyTop}px`;

    // Runway height = sticky stage + entry buffer + horizontal travel + exit buffer
    const scrollBudget = leadInBuffer + Math.max(1, panDistance) + leadOutBuffer;
    runwayEl.style.height = `${stageHeight + scrollBudget}px`;
  }

  function setupMode({ resetScroll = true } = {}) {
    teardownScrollPan();

    const total = visibleRows.length;
    runwayEl.hidden = total === 0;
    listEl.classList.toggle('is-single', total === 1);
    if (controlsEl) controlsEl.hidden = total <= 1;

    if (total <= 1) {
      listEl.scrollLeft = 0;
      applyVisualState(0, 0);
      return;
    }

    if (panMedia.matches) {
      runwayEl.classList.add('is-scroll-pan');
      listEl.scrollLeft = 0;

      // Measure after applying horizontal pan geometry
      const measuredDistance = measurePanDistance();

      if (measuredDistance > 12) {
        isScrollPanMode = true;
        updateRunwayGeometry();
        if (hintEl) hintEl.textContent = 'Scroll down to pan';

        panTween = gsap.to(listEl, {
          x: () => -panDistance,
          ease: 'none',
          scrollTrigger: {
            id: 'projects-horizontal-pan',
            trigger: runwayEl,
            start: () => `top ${stickyTop - leadInBuffer}px`,
            end: () => `bottom ${stickyTop + stageHeight + leadOutBuffer}px`,
            scrub: 0.55,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              if (isScrollPanMode) updateRunwayGeometry();
            },
            onUpdate: (self) => {
              applyVisualState(self.progress * panDistance, panDistance);
            },
            onRefresh: (self) => {
              applyVisualState(self.progress * panDistance, panDistance);
            }
          }
        });

        const initialProgress = panTween.scrollTrigger ? panTween.scrollTrigger.progress : 0;
        applyVisualState(initialProgress * panDistance, panDistance);
        return;
      }

      runwayEl.classList.remove('is-scroll-pan');
    }

    // Native horizontal swipe fallback (mobile <= 768px or prefers-reduced-motion)
    if (hintEl) hintEl.textContent = 'Scroll sideways';
    if (resetScroll) {
      listEl.scrollTo({ left: 0, behavior: 'instant' });
    }
    syncNativeUI();
  }

  function rebuildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    visibleRows.forEach((row, idx) => {
      const title = row.querySelector('.project-title')?.textContent?.trim() || `Project ${idx + 1}`;
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'rail-dot';
      dot.setAttribute('aria-label', `Go to ${title}`);
      dot.addEventListener('click', () => scrollToIndex(idx));
      dotsEl.appendChild(dot);
    });
  }

  function refresh({ resetScroll = true, preservePinAnchor = false } = {}) {
    // Keep user anchored cleanly at the start of the runway if they filter mid-scroll
    if (preservePinAnchor && panTween && panTween.scrollTrigger) {
      const st = panTween.scrollTrigger;
      const runwayPinStart = Math.max(0, st.start - leadInBuffer);
      const runwayPinEnd = st.end + leadOutBuffer;
      if (window.scrollY > runwayPinStart && window.scrollY <= runwayPinEnd + 40) {
        window.scrollTo({ top: runwayPinStart, behavior: 'instant' });
      }
    }

    visibleRows = allRows.filter((row) => !row.hidden);
    rebuildDots();
    setupMode({ resetScroll });
    ScrollTrigger.refresh();
  }

  function scrollToCardById(targetId, { smooth = true } = {}) {
    const targetRow = document.getElementById(targetId);
    if (!targetRow) return;
    const idx = visibleRows.indexOf(targetRow);
    if (idx < 0) return;

    if (isScrollPanMode && panTween && panTween.scrollTrigger) {
      scrollToIndex(idx, { instant: !smooth });
      return;
    }

    if (sectionEl) {
      sectionEl.scrollIntoView({
        behavior: smooth ? getScrollBehavior() : 'instant',
        block: 'start'
      });
    }
    requestAnimationFrame(() => scrollToIndex(idx, { instant: !smooth }));
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => scrollToIndex(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => scrollToIndex(activeIndex + 1));
  }

  listEl.addEventListener(
    'scroll',
    () => {
      if (isScrollPanMode || nativeScrollRaf) return;
      nativeScrollRaf = requestAnimationFrame(() => {
        nativeScrollRaf = 0;
        syncNativeUI();
      });
    },
    { passive: true }
  );

  listEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToIndex(activeIndex - 1);
    }
  });

  const onMediaChange = () => refresh({ resetScroll: false, preservePinAnchor: true });
  panMedia.addEventListener('change', onMediaChange);

  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (isScrollPanMode) {
          ScrollTrigger.refresh();
        } else if (panMedia.matches && visibleRows.length > 1) {
          refresh({ resetScroll: false, preservePinAnchor: true });
        } else {
          syncNativeUI();
        }
      }, 120);
    },
    { passive: true }
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (isScrollPanMode) ScrollTrigger.refresh();
    });
  }

  return {
    refresh,
    scrollToCardById
  };
}
