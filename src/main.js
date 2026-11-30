/**
 * src/main.js
 * Lightweight orchestrator for Shrihari Kulkarni Portfolio (cleaner-concept).
 * Zero Three.js, zero WebGL shaders, zero ScrollStack scroll hijacking.
 */

import { initWordHighlight } from './word-highlight.js';

(function initPortfolio() {
  'use strict';

  // --- 1. One-shot Hero Load Entrance ---
  if (document.documentElement.classList.contains('m-enter')) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('m-enter-done');
      });
    });
  }

  // --- 2. Editorial Statement Word-Highlight ---
  initWordHighlight('[data-word-highlight]');

  // --- 3. Projects Category Filter ---
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectRows = Array.from(document.querySelectorAll('.project-row'));

  function setProjectFilter(filter) {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    projectRows.forEach((row) => {
      const match = filter === 'all' || row.dataset.category === filter;
      row.hidden = !match;
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => setProjectFilter(btn.dataset.filter || 'all'));
  });

  // If clicking a Hero Ledger link targeting a hidden project, reset filter to 'all' first
  document.querySelectorAll('.ledger-row[href^="#project-"]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').slice(1);
      const targetRow = document.getElementById(targetId);
      if (targetRow && targetRow.hidden) {
        setProjectFilter('all');
      }
    });
  });

  // --- 5. Active Section Highlight in Header (IntersectionObserver) ---
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const observedSections = navLinks
    .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);

  if (observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  // --- 6. Mobile Navigation Menu (< 860px) ---
  const nav = document.getElementById('topNav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (nav && navToggle && navMenu) {
    const labelEl = navToggle.querySelector('.nav-toggle-label');
    const setOpen = (open, { focus = false } = {}) => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      if (labelEl) labelEl.textContent = open ? 'Close' : 'Menu';
      if (open && focus) navMenu.querySelector('a')?.focus();
    };

    navToggle.addEventListener('click', () => {
      setOpen(!nav.classList.contains('is-open'), { focus: true });
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (nav.classList.contains('is-open') && !nav.contains(e.target)) {
        setOpen(false);
      }
    });
  }

  // --- 7. One-Click Email Copy with Status Feedback ---
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyStatus = document.getElementById('copyStatus');

  if (copyBtn) {
    let resetTimer = 0;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'kshrihari0611@gmail.com';
      let ok = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          ok = true;
        } catch (_) {}
      }

      if (!ok) {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          ok = document.execCommand('copy');
        } catch (_) {}
        document.body.removeChild(tmp);
      }

      clearTimeout(resetTimer);
      copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
      if (copyStatus) {
        copyStatus.textContent = ok ? `Copied ${email} to clipboard.` : `Please copy ${email} manually.`;
      }
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = 'Copy email';
        if (copyStatus) copyStatus.textContent = '';
      }, 2600);
    });
  }
})();
