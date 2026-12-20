(function () {
  var KEY = 'robtechTheme';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function apply(t) { document.documentElement.setAttribute('data-theme', t); }
  apply(read() === 'light' ? 'light' : 'dark');

  document.addEventListener('DOMContentLoaded', function () {
    var desktop = document.querySelector('nav[aria-label="Ana menü"]');
    var mobile = document.querySelector('#mobile-menu > div');
    function icon(name) { return '<span class="material-symbols-outlined" aria-hidden="true">' + name + '</span>'; }
    function current() { return document.documentElement.getAttribute('data-theme'); }
    var buttons = [];
    function refresh() {
      buttons.forEach(function (b) {
        var light = current() === 'light';
        b.setAttribute('aria-label', light ? 'Koyu temaya geç' : 'Açık temaya geç');
        b.setAttribute('title', light ? 'Koyu tema' : 'Açık tema');
        b.innerHTML = icon(light ? 'dark_mode' : 'light_mode');
      });
    }
    function toggle() { var t = current() === 'light' ? 'dark' : 'light'; apply(t); write(t); refresh(); }
    function addTo(nav, withLink) {
      if (!nav) return;
      var last = nav.lastElementChild;
      if (withLink && !nav.querySelector('a[href="hakkimizda.html"]')) {
        var a = document.createElement('a');
        a.className = 'rt-link'; a.href = 'hakkimizda.html'; a.textContent = 'Hakkımızda';
        nav.insertBefore(a, last);
      }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rt-icon-btn theme-toggle';
      b.addEventListener('click', toggle);
      buttons.push(b);
      nav.insertBefore(b, last);
    }
    addTo(desktop, true);
    addTo(mobile, true);
    if (!desktop && !mobile) {
      var hn = document.querySelector('.rt-header-in nav');
      if (hn) addTo(hn, false);
    }
    refresh();
  });
})();
