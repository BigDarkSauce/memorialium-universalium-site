/*
 * Runs before the app (a classic script, placed after the entry module's tag in index.html, so it
 * executes before that deferred module does). It lives in a file of its own because the page's
 * Content-Security-Policy allows no inline script.
 *
 *   1. Records whether WebGL exists (data-webgl="1|0" on <html>) and says so when it does not.
 *      The app reads the attribute instead of probing again.
 *   2. If the app's entry module cannot be fetched, says so instead of leaving "Opening" on screen.
 */
(function () {
  var root = document.documentElement;
  var ok = false;
  try {
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    ok = Boolean(gl);
    var lose = gl && gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  } catch (err) {
    ok = false;
  }
  root.dataset.webgl = ok ? '1' : '0';
  var notice = document.getElementById('mu-no-webgl');
  if (!ok && notice) {
    notice.hidden = false;
    notice.querySelector('[data-dismiss]').addEventListener('click', function () { notice.hidden = true; });
  }

  var main = document.getElementById('mu-main');
  if (main) {
    main.addEventListener('error', function () {
      var text = document.getElementById('mu-boot-text');
      if (text) text.textContent = 'The app could not be loaded: js/app/main.js is missing or unreachable. Serve this folder over http (npm run serve) and reload.';
    });
  }
})();
