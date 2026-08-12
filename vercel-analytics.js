// Vercel Web Analytics Initialization
// This script loads and initializes Vercel Web Analytics
// Documentation: https://vercel.com/docs/analytics/quickstart

(function() {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') return;
  
  // Initialize the analytics queue
  if (!window.va) {
    window.va = function() {
      (window.vaq = window.vaq || []).push(arguments);
    };
  }
  
  // Detect environment (development vs production)
  var mode = 'production';
  try {
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.includes('.local')) {
      mode = 'development';
    }
  } catch (e) {
    // If we can't detect, assume production
  }
  window.vam = mode;
  
  // Only load the script in production or if explicitly testing
  if (mode === 'production') {
    // Create and inject the Vercel Analytics script
    var script = document.createElement('script');
    script.src = '/_vercel/insights/script.js';
    script.defer = true;
    script.setAttribute('data-sdkn', '@vercel/analytics');
    script.setAttribute('data-sdkv', '1.6.1');
    
    // Handle script load errors
    script.onerror = function() {
      console.warn('[Vercel Analytics] Failed to load. Ensure Web Analytics is enabled in your Vercel project settings.');
    };
    
    // Inject the script into the document
    if (document.head) {
      document.head.appendChild(script);
    } else {
      // If head is not available yet, wait for DOM ready
      document.addEventListener('DOMContentLoaded', function() {
        document.head.appendChild(script);
      });
    }
  } else {
    console.log('[Vercel Analytics] Running in development mode - analytics disabled');
  }
})();
