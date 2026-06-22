/**
 * scroll.js — Scroll animations and progress bar for AutoAnatomy
 *
 * 1. Card scroll-reveal via IntersectionObserver (threshold: 0.1)
 * 2. Section header scroll-reveal via IntersectionObserver (threshold: 0.2, fires once)
 * 3. Hero CTA wiring → window.scrollToSection('engine-bay')
 * 4. rAF-throttled scroll progress bar update
 */

(function () {
  'use strict';

  /* ─── Progress Bar ────────────────────────────────────────────── */
  var progressBar = document.querySelector('.progress-bar');
  var rafPending = false;

  /**
   * Pure function — computes progress % from scroll metrics.
   * Exported on window for testability.
   * @param {number} scrollTop
   * @param {number} scrollHeight
   * @param {number} viewportHeight
   * @returns {number} 0–100
   */
  function computeProgress(scrollTop, scrollHeight, viewportHeight) {
    var denominator = scrollHeight - viewportHeight;
    if (denominator <= 0) return 0;
    return Math.min(100, Math.max(0, (scrollTop / denominator) * 100));
  }
  window.computeProgress = computeProgress;

  function updateProgressBar() {
    if (!progressBar) return;
    var scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    var scrollHeight = document.documentElement.scrollHeight;
    var viewportHeight = document.documentElement.clientHeight;
    progressBar.style.width = computeProgress(scrollTop, scrollHeight, viewportHeight) + '%';
  }

  window.addEventListener('scroll', function () {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      updateProgressBar();
    });
  }, { passive: true });

  /* ─── Card scroll-reveal ─────────────────────────────────────── */
  var cardObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('js-scroll-hidden');
        entry.target.classList.add('js-scroll-visible');
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  /* ─── Section header scroll-reveal (once only) ───────────────── */
  var animatedOnce = new WeakSet();

  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !animatedOnce.has(entry.target)) {
        animatedOnce.add(entry.target);
        entry.target.classList.remove('js-scroll-hidden');
        entry.target.classList.add('js-scroll-visible');
        sectionObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  /* ─── Init on DOM ready ──────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    // Observe all cards
    document.querySelectorAll('.card.js-scroll-hidden').forEach(function (el) {
      cardObserver.observe(el);
    });

    // Observe section headers
    document.querySelectorAll('.section-header.js-scroll-hidden').forEach(function (el) {
      sectionObserver.observe(el);
    });

    // Wire hero CTA
    var cta = document.getElementById('hero-cta');
    if (cta) {
      cta.addEventListener('click', function (e) {
        e.preventDefault();
        if (typeof window.scrollToSection === 'function') {
          window.scrollToSection('engine-bay');
        }
      });
    }

    // Handle initial hash in URL
    if (window.location.hash) {
      var hashId = window.location.hash.slice(1);
      if (document.getElementById(hashId) && typeof window.scrollToSection === 'function') {
        setTimeout(function () { window.scrollToSection(hashId); }, 100);
      }
    }

    updateProgressBar();
  });

}());
