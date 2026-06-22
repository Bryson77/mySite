/**
 * detail.js — Focus management and entrance animation trigger for component detail pages
 * Car Components Explainer — AutoAnatomy
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Move keyboard focus to the h1 on detail page load (Req 11.4)
    var h1 = document.querySelector('h1.detail-title');
    if (h1) {
      h1.focus();
    }

    // Trigger entrance animation by adding class to body
    document.body.classList.add('detail-animated');
  });

})();
