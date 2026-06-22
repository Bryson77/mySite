/**
 * nav.js — Fixed nav bar logic for AutoAnatomy
 *
 * Responsibilities:
 *  1. Hamburger toggle (mobile)
 *  2. Active-link tracking via IntersectionObserver
 *  3. scrollToSection(id) — exposed on window for scroll.js
 *  4. Nav link click handler (hash links → scrollToSection)
 */

(function () {
  'use strict';

  /* ─── Element references ─────────────────────────────────────── */
  const nav       = document.querySelector('.site-nav');
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks  = document.querySelector('#nav-links');

  /* ─── 1. Hamburger toggle ─────────────────────────────────────── */
  if (hamburger && nav) {
    hamburger.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Close menu when any nav link is clicked (mobile UX)
  if (navLinks && nav && hamburger) {
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ─── 2. Active-link tracking via IntersectionObserver ───────── */

  // All nav anchors that can be made active
  var allNavLinks = navLinks ? Array.from(navLinks.querySelectorAll('a')) : [];

  /**
   * Mark a nav link as active; remove active state from all others.
   * @param {HTMLAnchorElement|null} activeLink
   */
  function setActiveLink(activeLink) {
    allNavLinks.forEach(function (link) {
      if (link === activeLink) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');
      }
    });
  }

  // Track the last section that fired isIntersecting so it stays highlighted
  // after the user scrolls past all sections.
  var lastActiveLink = null;

  var sections = Array.from(document.querySelectorAll('section[id]'));

  if (sections.length > 0 && allNavLinks.length > 0) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          // Find the matching nav link: href ends with #<id>
          var matchedLink = allNavLinks.find(function (link) {
            return link.getAttribute('href') && link.getAttribute('href').endsWith('#' + id);
          }) || null;

          if (matchedLink) {
            lastActiveLink = matchedLink;
            setActiveLink(matchedLink);
          }
        }
      });
    }, {
      rootMargin: '-50% 0px -50% 0px'
    });

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });

    // If the user scrolls past all sections, keep the last one highlighted.
    // The observer handles this naturally via lastActiveLink — no additional
    // scroll listener is needed because we never clear the active state when
    // a section stops intersecting; we only SET it when one starts intersecting.
  }

  /* ─── 3. scrollToSection(id) — exposed as window global ──────── */

  /**
   * Smoothly scroll to a section by id.
   * Respects prefers-reduced-motion.
   * The IntersectionObserver already handles section offset via scroll-margin-top in CSS.
   *
   * @param {string} id  The id of the target <section> element (without #)
   */
  function scrollToSection(id) {
    var element = document.getElementById(id);
    if (!element) return;

    var offset = element.getBoundingClientRect().top + window.scrollY;
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top: offset,
      behavior: prefersReduced ? 'instant' : 'smooth'
    });
  }

  // Expose globally so scroll.js (and other scripts) can call it
  window.scrollToSection = scrollToSection;

  /* ─── 4. Nav link click handler (hash navigation) ────────────── */

  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href) return;

      // Only intercept same-page hash links (href starts with '#')
      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      // Determine whether this link navigates to the current page.
      // Accept pure hash links (#foo) or links pointing at index.html#foo
      // while the current page is index.html.
      var hashPart = href.slice(hashIndex + 1); // e.g. "engine-bay"
      var pagePart = href.slice(0, hashIndex);  // e.g. "" or "/index.html"

      var isSamePage =
        pagePart === '' ||
        pagePart === window.location.pathname ||
        (pagePart === '/index.html' && (
          window.location.pathname === '/index.html' ||
          window.location.pathname === '/' ||
          window.location.pathname.endsWith('/index.html')
        ));

      if (!isSamePage) return;

      link.addEventListener('click', function (event) {
        if (!document.getElementById(hashPart)) return; // section not on this page
        event.preventDefault();
        scrollToSection(hashPart);
      });
    });
  }

}());
