/**
 * tooltip.js — Tooltip show/hide for AutoAnatomy card visuals
 *
 * - Single tooltip at a time (activeTooltip guard)
 * - Triggered by: mouseenter, focus, touchstart (500ms long-press)
 * - Dismissed by: mouseleave, blur, touchend
 * - Viewport clamping: adjusts tooltip position to avoid overflow
 * - Timing: show 300ms, hide 200ms (CSS transitions)
 */

(function () {
  'use strict';

  var activeTooltip = null; // { visual, tip, hideTimeout }

  /* ─── Viewport clamping ──────────────────────────────────────── */
  function clampTooltip(tip) {
    // Reset inline styles before measuring
    tip.style.left = '';
    tip.style.right = '';
    tip.style.transform = '';

    var rect = tip.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;

    if (rect.right > vw - 8) {
      tip.style.left = 'auto';
      tip.style.right = '0';
      tip.style.transform = 'none';
    } else if (rect.left < 8) {
      tip.style.left = '0';
      tip.style.transform = 'none';
    }
  }

  /* ─── Hide tooltip ───────────────────────────────────────────── */
  function hideTooltip(visual, immediate) {
    if (!visual) return;
    var tip = visual.querySelector('.tooltip');
    if (!tip) return;

    if (immediate) {
      tip.classList.remove('is-visible', 'is-hiding');
    } else {
      tip.classList.add('is-hiding');
      tip.addEventListener('transitionend', function handler() {
        tip.removeEventListener('transitionend', handler);
        tip.classList.remove('is-visible', 'is-hiding');
        // Reset clamped styles
        tip.style.left = '';
        tip.style.right = '';
        tip.style.transform = '';
      }, { once: true });
    }

    if (activeTooltip && activeTooltip.visual === visual) {
      if (activeTooltip.hideTimeout) clearTimeout(activeTooltip.hideTimeout);
      activeTooltip = null;
    }
  }

  /* ─── Show tooltip ───────────────────────────────────────────── */
  function showTooltip(visual) {
    var tip = visual.querySelector('.tooltip');
    if (!tip) return;

    // Dismiss any other active tooltip immediately
    if (activeTooltip && activeTooltip.visual !== visual) {
      hideTooltip(activeTooltip.visual, true);
    }

    tip.classList.remove('is-hiding');
    tip.classList.add('is-visible');
    clampTooltip(tip);
    activeTooltip = { visual: visual, tip: tip, hideTimeout: null };
  }

  /* ─── Bind events ────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.card__visual').forEach(function (visual) {
      var longPressTimer = null;

      // Mouse
      visual.addEventListener('mouseenter', function () { showTooltip(visual); });
      visual.addEventListener('mouseleave', function () { hideTooltip(visual, false); });

      // Keyboard focus
      visual.addEventListener('focus', function () { showTooltip(visual); });
      visual.addEventListener('blur', function () { hideTooltip(visual, false); });

      // Touch long-press (500ms)
      visual.addEventListener('touchstart', function (e) {
        longPressTimer = setTimeout(function () {
          showTooltip(visual);
        }, 500);
      }, { passive: true });

      visual.addEventListener('touchend', function () {
        if (longPressTimer) {
          clearTimeout(longPressTimer);
          longPressTimer = null;
        }
        hideTooltip(visual, false);
      });

      visual.addEventListener('touchcancel', function () {
        if (longPressTimer) {
          clearTimeout(longPressTimer);
          longPressTimer = null;
        }
        hideTooltip(visual, false);
      });
    });
  });

}());
