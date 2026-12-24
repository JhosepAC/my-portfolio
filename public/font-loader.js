(function () {
  // Applies the Google Fonts stylesheet once it has loaded. Keeping this in an
  // external file lets the CSP block all inline event handler attributes.
  var link = document.getElementById('google-fonts');
  if (!link) return;
  var enable = function () {
    link.media = 'all';
  };
  if (link.sheet) {
    enable();
    return;
  }
  link.addEventListener('load', enable, { once: true });
  window.addEventListener('load', enable, { once: true });
})();
