(function () {
  var arts = [].slice.call(document.querySelectorAll('#urunler article'));
  if (!arts.length) return;
  var FKEY = 'robtechFav';
  function load() { try { return JSON.parse(localStorage.getItem(FKEY) || '[]'); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(FKEY, JSON.stringify(a)); } catch (e) {} }
  var fav = load(), cmp = [], filter = 'all';
  function icon(n) { return '<span class="material-symbols-outlined" style="font-size:20px" aria-hidden="true">' + n + '</span>'; }

  function info(a) {
    var price = Number((a.querySelector('header span') || {}).textContent.replace(/[^\d]/g, '')) || 0;
    return {
      name: a.querySelector('h3').textContent.trim(),
      price: price,
      img: a.querySelector('img').getAttribute('src'),
      feats: [].slice.call(a.querySelectorAll('li span:last-child')).map(function (s) { return s.textContent.trim(); }),
      art: a
    };
  }
  var data = arts.map(info);
  function byName(n) { return data.filter(function (d) { return d.name === n; })[0]; }
  function tl(v) { return Math.round(v).toLocaleString('tr-TR') + ' TL'; }

  /* filtre çubuğu */
  var grid = arts[0].parentElement;
  var chips = document.createElement('div'); chips.className = 'rt-chips';
  chips.innerHTML = '<button type="button" class="rt-chip" data-f="all" aria-pressed="true"></button><button type="button" class="rt-chip" data-f="fav" aria-pressed="false"></button>';
  grid.parentElement.insertBefore(chips, grid);
  var empty = document.createElement('div'); empty.className = 'rt-empty'; empty.hidden = true;
  empty.textContent = 'Henüz favori eklemediniz. Ürün kartındaki kalbe basarak ekleyebilirsiniz.';
  grid.parentElement.insertBefore(empty, grid.nextSibling);
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.rt-chip'); if (!b) return;
    filter = b.getAttribute('data-f'); render();
  });

  /* kart düğmeleri */
  data.forEach(function (d) {
    var a = d.art; a.style.position = 'relative';
    var h = document.createElement('button'); h.type = 'button'; h.className = 'rt-fav';
    h.setAttribute('aria-label', d.name + ' favorilere ekle'); h.innerHTML = icon('favorite');
    h.addEventListener('click', function () {
      var i = fav.indexOf(d.name); if (i >= 0) fav.splice(i, 1); else fav.push(d.name);
      save(fav); render();
    });
    var c = document.createElement('button'); c.type = 'button'; c.className = 'rt-cmp';
    c.addEventListener('click', function () {
      var i = cmp.indexOf(d.name);
      if (i >= 0) cmp.splice(i, 1); else { cmp.push(d.name); if (cmp.length > 2) cmp.shift(); }
      render();
    });
    a.appendChild(h); a.appendChild(c); d.heart = h; d.cmpBtn = c;
  });

  /* alt çubuk */
  var bar = document.createElement('div'); bar.className = 'rt-bar'; bar.hidden = true;
  bar.innerHTML = '<span id="rt-bar-text"></span><button type="button" class="rt-btn rt-btn-primary" id="rt-bar-go">Karşılaştır</button><button type="button" class="rt-btn" id="rt-bar-clear">Temizle</button>';
  document.body.appendChild(bar);
  var dlg = document.createElement('dialog'); dlg.className = 'rt-dialog';
  document.body.appendChild(dlg);
  bar.querySelector('#rt-bar-clear').addEventListener('click', function () { cmp = []; render(); });
  bar.querySelector('#rt-bar-go').addEventListener('click', openCompare);

  function render() {
    var shown = 0;
    data.forEach(function (d) {
      var f = fav.indexOf(d.name) >= 0, c = cmp.indexOf(d.name) >= 0;
      d.heart.setAttribute('aria-pressed', f); d.heart.setAttribute('aria-label', d.name + (f ? ' favorilerden çıkar' : ' favorilere ekle'));
      d.cmpBtn.setAttribute('aria-pressed', c);
      d.cmpBtn.innerHTML = icon(c ? 'check' : 'compare_arrows') + (c ? 'Seçildi' : 'Karşılaştır');
      var vis = filter === 'all' || f;
      d.art.style.display = vis ? '' : 'none'; if (vis) shown++;
    });
    chips.children[0].textContent = 'Tümü (' + data.length + ')';
    chips.children[1].textContent = 'Favorilerim (' + fav.length + ')';
    chips.children[0].setAttribute('aria-pressed', filter === 'all');
    chips.children[1].setAttribute('aria-pressed', filter === 'fav');
    empty.hidden = shown !== 0;
    bar.hidden = cmp.length === 0;
    bar.querySelector('#rt-bar-text').textContent = cmp.length < 2 ? 'Karşılaştırmak için bir ürün daha seçin' : 'İki ürün seçildi';
    bar.querySelector('#rt-bar-go').disabled = cmp.length < 2;
  }

  function openCompare() {
    var p = cmp.map(byName); if (p.length < 2) return;
    function row(t, fn) { return '<tr><th>' + t + '</th>' + p.map(function (d) { return '<td>' + fn(d) + '</td>'; }).join('') + '</tr>'; }
    function esc(s) { var x = document.createElement('div'); x.textContent = s; return x.innerHTML; }
    var rows = row('Ürün', function (d) { return '<b>' + esc(d.name) + '</b>'; }) +
      row('Fotoğraf', function (d) { return '<img src="' + esc(d.img) + '" alt="' + esc(d.name) + '">'; }) +
      row('Peşin fiyat', function (d) { return '<span class="rt-price">' + tl(d.price) + '</span>'; }) +
      row('Özellikler', function (d) { return '<ul>' + d.feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>'; });
    [[3, 1.05], [6, 1.10], [9, 1.15]].forEach(function (x) {
      rows += row(x[0] + ' taksit', function (d) { var t = Math.round(d.price * x[1]); return 'Aylık ' + tl(t / x[0]) + '<br><small>Toplam ' + tl(t) + '</small>'; });
    });
    rows += row('', function (d) { return '<button type="button" class="rt-btn rt-btn-primary" data-add="' + esc(d.name) + '">Sepete Ekle</button>'; });
    dlg.innerHTML = '<div class="rt-dialog-head"><span>Ürün Karşılaştırma</span><button type="button" class="rt-icon-btn" id="rt-cmp-close" aria-label="Kapat">' + icon('close') + '</button></div><table class="rt-table"><tbody>' + rows + '</tbody></table>';
    dlg.showModal();
  }
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('#rt-cmp-close')) { dlg.close(); return; }
    var b = e.target.closest('[data-add]');
    if (b) { dlg.close(); var d = byName(b.getAttribute('data-add')); d.art.querySelector('.add-to-cart-btn').click(); }
  });
  render();
})();
