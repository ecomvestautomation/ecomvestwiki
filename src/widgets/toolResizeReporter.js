/* Appended inside each embedded tool's srcdoc (PaymentTools.tsx wraps this in
 * a <script> tag). Reports content height to the parent so the iframe can be
 * sized to fit. This file is also hashed into the CSP by
 * scripts/sync-tool-csp.mjs; its bytes must stay identical in both places,
 * which is why both read this one file. Keep it ASCII-only so no encoding
 * step can ever change the bytes between hashing and execution. */
(function () {
  var last = 0;
  function send() {
    var h = document.documentElement.scrollHeight;
    if (Math.abs(h - last) > 2) { last = h; parent.postMessage({ type: 'ev-tool-height', height: h }, '*'); }
  }
  new ResizeObserver(send).observe(document.documentElement);
  addEventListener('load', send);
  send();
})();
