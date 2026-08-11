// Vercel Web Analytics Initialization
// This script initializes Vercel Analytics for the static site
(function() {
  'use strict';
  
  // Initialize the queue for analytics events
  if (window.va) return;
  
  window.va = function() {
    (window.vaq = window.vaq || []).push(arguments);
  };

  // Inject the analytics script
  function injectAnalyticsScript() {
    var script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectAnalyticsScript);
  } else {
    injectAnalyticsScript();
  }
})();
