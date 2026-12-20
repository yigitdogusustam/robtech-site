(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var arts = [].slice.call(document.querySelectorAll('#urunler article'));
    var faq = document.getElementById('sss');
    if (!arts.length || !faq) return;
    var items = arts.map(function (a) {
      return { name: a.querySelector('h3').textContent.trim(), price: Number(a.querySelector('header span').textContent.replace(/[^\d]/g, '')) || 0 };
    });
    var sec = document.createElement('section'); sec.id = 'taksit-hesapla'; sec.className = 'rt-section';
    var opts = items.map(function (i, k) { return '<option value="' + k + '">' + i.name + '</option>'; }).join('');
    sec.innerHTML = '<h2>Taksit Hesaplayıcı</h2><p class="rt-sub">Bir ürün seçin, taksit tutarlarını görün.</p>'
      + '<label class="rt-calc-sel"><span>Ürün</span><select id="calc-sel">' + opts + '</select></label>'
      + '<table class="rt-table rt-calc"><thead><tr><th>Taksit Seçeneği</th><th>Vade Farkı</th><th>Toplam Tutar</th><th>Aylık Taksit</th></tr></thead><tbody id="calc-body"></tbody></table>';
    faq.parentNode.insertBefore(sec, faq);
    var fmt = function (n) { return Math.round(n).toLocaleString('tr-TR') + ' TL'; };
    var body = sec.querySelector('#calc-body');
    function render() {
      var p = items[Number(sec.querySelector('#calc-sel').value)].price;
      var rows = [['Peşin', 1, 0]].concat([[3, 1.05], [6, 1.10], [9, 1.15]]);
      body.innerHTML = rows.map(function (r) {
        var label = r[0] === 'Peşin' ? 'Peşin' : r[0] + ' Taksit';
        var total = p * r[1];
        return '<tr><td>' + label + '</td><td>' + fmt(total - p) + '</td><td>' + fmt(total) + '</td><td>' + (r[0] === 'Peşin' ? '—' : fmt(total / r[0])) + '</td></tr>';
      }).join('');
    }
    sec.querySelector('#calc-sel').addEventListener('change', render);
    render();
  });
})();
