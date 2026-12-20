(function () {
  var T = function (s) { return (window.robtechTr ? window.robtechTr(s) : s); };
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }

  /* 8) açılış animasyonu (oturumda bir kez) */
  if (!ss('robtechSplash')) {
    ss('robtechSplash', '1');
    var sp = document.createElement('div');
    sp.className = 'rt-splash'; sp.setAttribute('translate', 'no');
    sp.innerHTML = '<img src="images/logo.png" alt=""><div class="rt-splash-bar"><i></i></div>';
    document.documentElement.appendChild(sp);
    var hide = function () { sp.classList.add('out'); setTimeout(function () { sp.remove(); }, 600); };
    setTimeout(hide, 1400);
  }

  /* 2) toast */
  var box;
  function toast(msg) {
    if (!box) { box = document.createElement('div'); box.className = 'rt-toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'rt-toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, 2200);
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* yukarı çık */
    var up = document.createElement('button'); up.type = 'button'; up.className = 'rt-up';
    up.setAttribute('aria-label', 'Yukarı çık'); up.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>';
    up.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(up);
    var onScroll = function () { up.classList.toggle('show', window.scrollY > 600); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* 4) ürün rozetleri */
    var BADGES = { 'ROB-Dost': 'Çok satan', 'ROB-Süpür': 'Çok satan', 'ROB-Şef': 'Yeni', 'ROB-Cam': 'Yeni', 'ROB-Kahve': 'Yeni', 'ROB-Çamaşır': 'Yeni', 'ROB-Bahçe': 'Bahçe için', 'ROB-Pati': 'Evcil dostu', 'ROB-Hava': 'Alerji dostu', 'ROB-Nöbet': 'Güvenlik', 'ROB-Destek': 'Bakım desteği', 'ROB-Ütü': 'Zaman kazandırır' };
    [].slice.call(document.querySelectorAll('#urunler article')).forEach(function (a) {
      var h3 = a.querySelector('h3'); var hd = a.querySelector('header'); if (!h3 || !hd) return;
      var txt = BADGES[h3.textContent.trim()]; if (!txt) return;
      var sp = document.createElement('span'); sp.className = 'rt-badge'; sp.textContent = txt;
      hd.parentNode.insertBefore(sp, hd.nextSibling);
    });

    /* 3) sepet hatırlatma */
    (function () {
      if (!document.querySelector('#urunler')) return;
      var n = 0; try { n = JSON.parse(localStorage.getItem('robtechCart') || '[]').reduce(function (t, x) { return t + (x.qty || 1); }, 0); } catch (e) {}
      var say = function () { if (ss('robtechRemind')) return; var c = 0; try { c = JSON.parse(localStorage.getItem('robtechCart') || '[]').length; } catch (e) {} if (!c) return; ss('robtechRemind', '1'); toast(T('Sepetinizde ürün var')); };
      if (n > 0) setTimeout(say, 2600);
      document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) say(); });
    })();

    /* 7) QR kod */
    var qb = document.createElement('button'); qb.type = 'button'; qb.className = 'rt-qr-btn';
    qb.setAttribute('aria-label', 'QR kod'); qb.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">qr_code_2</span>';
    document.body.appendChild(qb);
    qb.addEventListener('click', function () {
      var open = function () {
        var url = location.href.split('#')[0];
        var q = qrcode(0, 'M'); q.addData(url); q.make();
        var dlg = document.createElement('dialog'); dlg.className = 'rt-qr-dlg';
        dlg.innerHTML = '<div class="rt-qr-img">' + q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) + '</div><button type="button" class="rt-btn rt-btn-primary">Kapat</button>';
        dlg.querySelector('button').addEventListener('click', function () { dlg.close(); dlg.remove(); });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); dlg.remove(); } });
        document.body.appendChild(dlg); dlg.showModal();
      };
      if (window.qrcode) return open();
      var sc = document.createElement('script'); sc.src = 'qrcode.js'; sc.onload = open; document.head.appendChild(sc);
    });

    /* sepete ekle bildirimi */
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.add-to-cart-btn'); if (!b) return;
      var a = b.closest('article'); var h = a && a.querySelector('h3');
      if (h) toast(T('Sepete eklendi') + ': ' + h.textContent.trim());
    });

    /* 4) paylaş */
    [].slice.call(document.querySelectorAll('#urunler article')).forEach(function (a) {
      var h = a.querySelector('h3'); if (!h) return;
      var name = h.textContent.trim();
      var s = document.createElement('button'); s.type = 'button'; s.className = 'rt-share';
      s.setAttribute('aria-label', 'Paylaş'); s.innerHTML = '<span class="material-symbols-outlined" style="font-size:20px" aria-hidden="true">share</span>';
      s.addEventListener('click', function () {
        var url = location.href.split('#')[0] + '#urunler';
        var text = 'ROBTECH ' + name;
        if (navigator.share) { navigator.share({ title: text, text: text, url: url }).catch(function () {}); return; }
        var done = function () { toast(T('Bağlantı kopyalandı')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(done, function () { prompt('', url); });
        else prompt('', url);
      });
      a.appendChild(s);
    });

    /* 5) yazdır / PDF */
    var banner = document.getElementById('order-confirmed-banner');
    if (banner && document.getElementById('confirm-order-btn')) {
      var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'rt-btn rt-print';
      pb.textContent = 'Sipariş Özetini Yazdır / PDF';
      banner.appendChild(pb);
      pb.addEventListener('click', function () {
        var esc = function (x) { var d = document.createElement('div'); d.textContent = x == null ? '' : x; return d.innerHTML; };
        var g = function (id) { var e = document.getElementById(id); return e ? e.textContent.trim() : ''; };
        var panel = document.getElementById('step-panel-2');
        var ad = panel ? panel.querySelector('input[type="text"]').value : '';
        var em = panel ? panel.querySelector('input[type="email"]').value : '';
        var rows = [].slice.call(document.querySelectorAll('[data-cart-item]')).map(function (el) {
          return '<tr><td>' + esc(el.getAttribute('data-name')) + '</td><td>' + esc(el.getAttribute('data-qty')) + '</td></tr>';
        }).join('');
        var m = document.getElementById('checkout-method'), p = document.getElementById('checkout-plan');
        var html = '<!doctype html><html lang="' + document.documentElement.lang + '" dir="' + document.documentElement.dir + '"><head><meta charset="utf-8"><title>ROBTECH</title><style>body{font-family:Arial,sans-serif;margin:40px;color:#111}h1{margin:0}table{border-collapse:collapse;width:100%;margin:16px 0}td,th{border:1px solid #999;padding:8px;text-align:start}.r td{border:0;padding:4px 0}small{color:#555}</style></head><body>'
          + '<h1>ROBTECH</h1><small>' + esc(T('Geleceği Evinize Taşıyın')) + '</small><h2>' + esc(T('Sipariş Özeti')) + '</h2>'
          + '<p>' + esc(T('Ad Soyad')) + ': ' + esc(ad) + '<br>' + esc(T('E-posta')) + ': ' + esc(em) + '<br>' + esc(new Date().toLocaleString(document.documentElement.lang)) + '</p>'
          + '<table><tr><th>' + esc(T('Ürün')) + '</th><th>' + esc(T('Adet')) + '</th></tr>' + rows + '</table>'
          + '<table class="r"><tr class="r"><td>' + esc(T('Ödeme Yöntemi')) + '</td><td>' + esc(m ? T(m.value) : '') + ' • ' + esc(p ? T(p.value) : '') + '</td></tr>'
          + '<tr class="r"><td>' + esc(T('Ürünler Ara Toplamı')) + '</td><td>' + esc(g('summary-subtotal')) + '</td></tr>'
          + '<tr class="r"><td>' + esc(T('Vade Farkı')) + '</td><td>' + esc(g('summary-fee')) + '</td></tr>'
          + '<tr class="r"><td><b>' + esc(T('Genel Toplam')) + '</b></td><td><b>' + esc(g('summary-grand-total')) + '</b></td></tr></table>'
          + '<small>' + esc(T('Bu site bir proje çalışmasıdır; fiyatlar örnektir ve ödeme alınmaz.')) + '</small></body></html>';
        var w = window.open('', '_blank');
        if (!w) { toast(T('Açılır pencere engellendi')); return; }
        w.document.write(html); w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
      });
    }
  });
})();
