/* ==========================================================================
   SJIM — app.js
   Router hash + render semua halaman secara client-side (vanilla JS).
   Data dummy & konfigurasi ada di js/data.js (window.SJIM_DATA).
   ========================================================================== */
(function () {
  'use strict';

  var D = window.SJIM_DATA;
  if (!D) { console.error('SJIM_DATA tidak ditemukan. Pastikan js/data.js dimuat.'); return; }

  // Salinan data dari Admin Panel (mode browser lokal / preview) bila ada.
  try {
    var overrideRaw = window.localStorage.getItem('sjim_data_override');
    if (overrideRaw) {
      var overrideData = JSON.parse(overrideRaw);
      if (overrideData && overrideData.config && Array.isArray(overrideData.products)) D = overrideData;
    }
  } catch (e) {}

  var CFG = D.config || {};
  var PRODUCTS = D.products || [];
  var CATEGORIES = D.categories || [];
  var BANNERS = D.banners || [];
  var GROUPS = D.groups || [];
  var RENTALS = D.rentals || [];
  var JAPOSTS = D.japosts || [];

  var BRAND = CFG.brandName || 'Sjim';
  var CAPSOLD = 'assets/img/capsold.png';
  var PER_PAGE = CFG.perPage || 20;
  var SEARCH_PER_PAGE = CFG.searchPerPage || 12;

  // ---------- DOM refs ----------
  var app = document.getElementById('app');
  var modalRoot = document.getElementById('modalRoot');
  var topbar = document.getElementById('topbar');
  var overlay = document.getElementById('searchOverlay');
  var searchInput = document.getElementById('searchInput');
  var searchClear = document.getElementById('searchClear');
  var searchCancel = document.getElementById('searchCancel');
  var searchResults = document.getElementById('searchResults');
  var openSearchBtn = document.getElementById('openSearch');
  var footerWa = document.getElementById('footerWa');

  // ---------- Icons ----------
  var ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    home: '<path d="M3 9.5 12 2l9 7.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    fileText: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    expand: '<path d="m21 21-6-6m6 6v-4.8m0 4.8h-4.8"/><path d="M3 16.2V21m0 0h4.8M3 21l6-6"/><path d="M21 7.8V3m0 0h-4.8M21 3l-6 6"/><path d="M3 7.8V3m0 0h4.8M3 3l6 6"/>',
    messageCircle: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>'
  };

  function ic(name, size) {
    size = size || 16;
    return '<svg class="icon" viewBox="0 0 24 24" width="' + size + '" height="' + size +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }

  // ---------- Helpers ----------
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmt(n) {
    n = Math.round(Number(n) || 0);
    return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function fmtNum(n) {
    n = Math.round(Number(n) || 0);
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function finalPrice(p) {
    return (typeof p.discountPrice === 'number' && p.discountPrice > 0 && p.discountPrice < p.price) ? p.discountPrice : p.price;
  }
  function discountPct(p) {
    var f = finalPrice(p);
    return f < p.price ? Math.max(1, Math.round((1 - f / p.price) * 100)) : 0;
  }
  function slugify(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'akun';
  }
  function productKey(p) { return slugify(p.name) + '--' + p.id; }
  function productHref(p) { return '#/stock-akun/' + productKey(p); }
  function siteBase() { return location.href.split('#')[0]; }
  function productUrl(p) { return siteBase() + '#/stock-akun/' + productKey(p); }
  function clampInt(v, min, max) {
    v = parseInt(v, 10);
    if (isNaN(v)) v = min;
    return Math.max(min, Math.min(max, v));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // ---------- WhatsApp ----------
  function waDigits(kind) {
    var raw = CFG.waNumber;
    if (kind === 'japost') raw = CFG.japostWaNumber || CFG.waNumber;
    else if (kind === 'cs') raw = CFG.csNumber || CFG.waNumber;
    else if (kind === 'stock') raw = CFG.stockWhatsAppNumber || CFG.waNumber;
    return String(raw || '').replace(/\D/g, '');
  }
  function waLink(kind, text) {
    return 'https://wa.me/' + waDigits(kind) + '?text=' + encodeURIComponent(text);
  }
  function openExternal(url) {
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    document.body.appendChild(a); a.click(); a.remove();
  }
  var WA = {
    cs: function () { return waLink('cs', 'Halo ' + BRAND + ', saya membutuhkan bantuan dari Customer Service.'); },
    footer: function () { return waLink('wa', 'Halo ' + BRAND + ', saya membutuhkan bantuan.'); },
    japost: function () { return waLink('japost', 'Halo Admin ' + BRAND + ', saya ingin posting akun game di Japost.\nMohon info format data dan prosesnya.'); },
    buy: function (p) {
      return waLink('stock', 'Halo ' + BRAND + ', saya mau membeli stock akun berikut:\n\nNama: ' + p.name +
        '\nGame: ' + p.game + '\nHarga: ' + fmt(finalPrice(p)) + '\nLink detail: ' + productUrl(p) +
        '\n\nMohon dibantu proses transaksinya.');
    },
    bid: function (p, offer) {
      var t = 'Halo ' + BRAND + ', saya ingin mengajukan penawaran stock akun berikut:\n\nNama: ' + p.name +
        '\nGame: ' + p.game + '\nHarga asli: ' + fmt(p.price);
      if (finalPrice(p) !== p.price) t += '\nHarga saat ini: ' + fmt(finalPrice(p));
      t += '\nHarga tawar: ' + fmt(offer) + '\nLink detail: ' + productUrl(p) +
        '\n\nApakah penawaran ini bisa diterima?';
      return waLink('stock', t);
    }
  };

  // ---------- Lifecycle ----------
  var cleanups = [];
  function onCleanup(fn) { cleanups.push(fn); }
  function runCleanups() {
    for (var i = 0; i < cleanups.length; i++) { try { cleanups[i](); } catch (e) {} }
    cleanups = [];
  }

  function updateTopbarHeight() {
    if (!topbar) return;
    var h = topbar.offsetHeight || 90;
    document.documentElement.style.setProperty('--topbar-h', h + 'px');
  }

  // ---------- Shared UI: Banner slider ----------
  function bannerHTML() {
    if (!BANNERS.length) return '';
    var slides = BANNERS.map(function (b, i) {
      return '<img class="banner-slide" src="' + esc(b.image) + '" alt="' + esc(b.alt || ('Banner ' + (i + 1))) +
        '" width="1200" height="400" draggable="false"' +
        (i === 0 ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + '>';
    }).join('');
    var dots = BANNERS.map(function (b, i) {
      return '<button type="button" class="banner-dot' + (i === 0 ? ' active' : '') +
        '" data-slide="' + i + '" aria-label="Banner ' + (i + 1) + '"></button>';
    }).join('');
    return '<section class="banner" data-slider aria-label="Banner promo">' +
      '<div class="banner-track no-scrollbar">' + slides + '</div>' +
      '<div class="banner-dots">' + dots + '</div>' +
      '</section>';
  }

  function initSlider(root) {
    if (!root) return;
    var track = root.querySelector('.banner-track');
    var dotEls = Array.prototype.slice.call(root.querySelectorAll('.banner-dot'));
    var count = track ? track.children.length : 0;
    if (!track || count < 2) return;
    var idx = 0, timer = null, raf = null, paused = false;
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function setActive(i) {
      idx = i;
      dotEls.forEach(function (d, j) {
        d.classList.toggle('active', j === idx);
        d.setAttribute('aria-current', j === idx ? 'true' : 'false');
      });
    }
    function go(i) {
      i = ((i % count) + count) % count;
      setActive(i);
      try { track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
      catch (e) { track.scrollLeft = i * track.clientWidth; }
    }
    function onScroll() {
      if (!track.clientWidth) return;
      var i = Math.round(track.scrollLeft / track.clientWidth);
      i = Math.max(0, Math.min(count - 1, i));
      if (i !== idx) setActive(i);
    }
    function handleScroll() {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = null; onScroll(); });
    }
    track.addEventListener('scroll', handleScroll, { passive: true });
    dotEls.forEach(function (d, j) {
      d.addEventListener('click', function () { go(j); restart(); });
    });
    root.addEventListener('pointerenter', function () { paused = true; });
    root.addEventListener('pointerleave', function () { paused = false; });
    root.addEventListener('touchstart', function () { paused = true; }, { passive: true });
    root.addEventListener('touchend', function () { paused = false; }, { passive: true });

    function restart() {
      if (reduce) return;
      clearInterval(timer);
      timer = setInterval(function () {
        if (!document.body.contains(root)) { clearInterval(timer); return; }
        if (paused || document.hidden) return;
        go(idx + 1);
      }, 4500);
    }
    restart();
    onCleanup(function () {
      clearInterval(timer);
      if (raf) cancelAnimationFrame(raf);
    });
  }

  // ---------- Shared UI: Trust strip ----------
  function trustHTML() {
    return '<div class="trust-strip">' +
      '<div class="trust-item"><img src="assets/img/icons/aman.gif" alt="" width="32" height="32"><span>Transaksi Aman</span></div>' +
      '<div class="trust-item"><img src="assets/img/icons/petir.gif" alt="" width="32" height="32"><span>Garansi Akun</span></div>' +
      '<div class="trust-item"><img src="assets/img/icons/support.gif" alt="" width="32" height="32"><span>Bantuan Admin</span></div>' +
      '</div>';
  }

  // ---------- Shared UI: Panel game favorit ----------
  function gamesPanelHTML() {
    if (!CATEGORIES.length) return '';
    var items = CATEGORIES.map(function (c) {
      return '<li><a class="game-link" href="#/kategori/' + encodeURIComponent(c.id) + '">' +
        '<span class="game-thumb"><img src="' + esc(c.image) + '" alt="" width="56" height="56" loading="lazy"></span>' +
        '<span class="game-name">' + esc(c.label) + '</span></a></li>';
    }).join('');
    return '<section class="panel" aria-label="Pilih game favoritmu">' +
      '<div class="panel-head"><h2 class="panel-title">Pilih Game Favoritmu</h2></div>' +
      '<ul class="games-grid">' + items + '</ul></section>';
  }

  // ---------- Shared UI: Product card ----------
  function productCard(p) {
    var f = finalPrice(p);
    var pct = discountPct(p);
    var specs = (p.specs || []).join(' • ');
    return '<a class="pcard-link" href="' + productHref(p) + '" aria-label="' + esc(p.name) + '">' +
      '<article class="pcard">' +
        '<div class="pcard-media">' +
          '<img class="pcard-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '" width="600" height="800" loading="lazy" decoding="async">' +
          (p.sold ? '<span class="pcard-sold"><img src="' + CAPSOLD + '" alt="Stock akun terjual" width="420" height="240" loading="lazy"></span>' : '') +
          (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') +
          (pct > 0 ? '<span class="badge badge-discount">-' + pct + '%</span>' : '') +
        '</div>' +
        '<div class="pcard-body">' +
          '<div class="pcard-meta"><span class="pcard-game">' + esc(p.game) + '</span><span class="pcard-tag">Stock Akun</span></div>' +
          '<h3 class="pcard-title">' + esc(p.name) + '</h3>' +
          '<p class="pcard-specs">' + esc(specs) + '</p>' +
          '<div class="pcard-price">' +
            (pct > 0 ? '<p class="pcard-old">' + fmt(p.price) + '</p>' : '') +
            '<p class="pcard-now">' + fmt(f) + '</p>' +
          '</div>' +
        '</div>' +
      '</article></a>';
  }

  function productGridHTML(items) {
    return '<div class="product-grid">' + items.map(productCard).join('') + '</div>';
  }

  // ---------- Shared UI: Pager ----------
  function pagerHTML(page, totalPages, hrefFor) {
    if (totalPages <= 1) return '';
    var prev = page <= 1
      ? '<button type="button" class="pager-btn" disabled aria-label="Halaman sebelumnya">' + ic('chevronLeft', 16) + '</button>'
      : '<a class="pager-btn" href="' + esc(hrefFor(page - 1)) + '" aria-label="Halaman sebelumnya">' + ic('chevronLeft', 16) + '</a>';
    var next = page >= totalPages
      ? '<button type="button" class="pager-btn" disabled aria-label="Halaman berikutnya">' + ic('chevronRight', 16) + '</button>'
      : '<a class="pager-btn" href="' + esc(hrefFor(page + 1)) + '" aria-label="Halaman berikutnya">' + ic('chevronRight', 16) + '</a>';
    return '<nav class="pager" aria-label="Pagination">' + prev +
      '<span class="pager-info">Halaman ' + page + ' / ' + totalPages + '</span>' + next + '</nav>';
  }

  // ---------- Shared UI: Game chips ----------
  function gameChipsHTML(activeGame) {
    return CATEGORIES.map(function (c) {
      var on = activeGame === c.label;
      return '<button type="button" class="chip-btn' + (on ? ' active' : '') + '" data-game="' + esc(c.label) +
        '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
    }).join('');
  }

  ICONS.chevronLeft = '<path d="m15 18-6-6 6-6"/>';

  // ---------- Halaman: Beranda ----------
  function renderHome(q) {
    var list = PRODUCTS.slice(0, CFG.homeStockCount || 20);
    var totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    var page = clampInt(q.page || 1, 1, totalPages);
    var items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    var hrefFor = function (pg) { return pg <= 1 ? '#/' : '#/?page=' + pg; };

    app.innerHTML = '<main class="page">' +
      bannerHTML() +
      trustHTML() +
      gamesPanelHTML() +
      '<section class="section" id="stock-akun">' +
        '<div class="section-head">' +
          '<h2 class="section-title">Stock Akun Pilihan Untukmu</h2>' +
          '<a class="see-all" href="#/stock-akun">Lihat semua ' + ic('arrowRight', 14) + '</a>' +
        '</div>' +
        productGridHTML(items) +
        pagerHTML(page, totalPages, hrefFor) +
      '</section>' +
      '<section class="panel" aria-label="Grup dan komunitas">' +
        '<div class="panel-head">' +
          '<h2 class="panel-title">Grup &amp; Komunitas</h2>' +
          '<a class="see-all" href="#/grup">Lihat semua ' + ic('arrowRight', 14) + '</a>' +
        '</div>' +
        '<a class="group-link" href="#/grup">' +
          '<span class="group-ico">' + ic('users', 22) + '</span>' +
          '<div><p class="group-link-title">' + esc(CFG.groupTitle || ('Gabung Grup ' + BRAND)) + '</p>' +
          '<p class="group-link-desc">' + esc(CFG.groupDesc || '') + '</p></div>' +
          '<span class="group-arrow">' + ic('chevronRight', 18) + '</span>' +
        '</a>' +
      '</section>' +
      '<section class="cta">' +
        '<h2>Mau jual akun game kamu?</h2>' +
        '<p>Kirim detail akun ke admin, harga langsung ditawar &amp; dibayar cash.</p>' +
        '<a href="#/grup">Hubungi Admin</a>' +
      '</section>' +
    '</main>';

    initSlider(app.querySelector('[data-slider]'));
  }

  // ---------- Halaman: Stock Akun ----------
  function renderStock(q) {
    var game = q.game || '';
    var list = game ? PRODUCTS.filter(function (p) { return p.game === game; }) : PRODUCTS;
    var totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    var page = clampInt(q.page || 1, 1, totalPages);
    var items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    var hrefFor = function (pg) {
      var params = [];
      if (game) params.push('game=' + encodeURIComponent(game));
      if (pg > 1) params.push('page=' + pg);
      return '#/stock-akun' + (params.length ? '?' + params.join('&') : '');
    };

    var body;
    if (items.length) {
      body = '<div class="stock-grid">' + productGridHTML(items) + '</div>' + pagerHTML(page, totalPages, hrefFor);
    } else {
      body = '<div class="empty-panel">' +
        '<p>Stock akun tidak ditemukan.</p>' +
        '<p class="sub">Coba ubah kata kunci atau filter game yang dipilih.</p>' +
        '<a class="empty-link" href="#/rental">Lihat Rental Akun ' + ic('arrowRight', 16) + '</a>' +
        '</div>';
    }

    app.innerHTML = '<main class="page">' +
      bannerHTML() +
      '<section class="page-section">' +
        '<div class="page-head">' +
          '<div><p class="eyebrow">Katalog marketplace</p><h1 class="page-title">Stock Akun Game</h1></div>' +
          '<div class="chip-scroll" role="group" aria-label="Filter game">' + gameChipsHTML(game) + '</div>' +
        '</div>' +
        body +
      '</section>' +
    '</main>';

    initSlider(app.querySelector('[data-slider]'));

    Array.prototype.forEach.call(app.querySelectorAll('.chip-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var g = btn.getAttribute('data-game');
        var next = g === game ? '' : g;
        location.hash = '#/stock-akun' + (next ? '?game=' + encodeURIComponent(next) : '');
      });
    });
  }

  // ---------- Halaman: Kategori (per game) ----------
  var KATEGORI_TABS = [
    { id: 'stock', label: 'Stock Akun', icon: 'gamepad' },
    { id: 'rental', label: 'Rental', icon: 'clock' },
    { id: 'japost', label: 'Japost', icon: 'fileText' }
  ];

  function genericCard(it, tab) {
    var name = it.name || it.title || 'Akun Game';
    var img = it.image || (it.images && it.images[0]) || '';
    var price = (typeof it.price === 'number') ? fmt(it.price) : (it.priceLabel || 'Hubungi admin');
    var tag = tab === 'rental' ? 'Rental' : 'Japost';
    return '<article class="pcard">' +
      '<div class="pcard-media">' + (img ? '<img class="pcard-img" src="' + esc(img) + '" alt="' + esc(name) + '" loading="lazy">' : '') + '</div>' +
      '<div class="pcard-body">' +
        '<div class="pcard-meta"><span class="pcard-game">' + esc(it.game || '') + '</span><span class="pcard-tag pcard-tag--' + tab + '">' + tag + '</span></div>' +
        '<h3 class="pcard-title">' + esc(name) + '</h3>' +
        '<div class="pcard-price"><p class="pcard-now">' + price + '</p></div>' +
      '</div></article>';
  }

  function renderKategori(id, q) {
    var cat = null;
    for (var i = 0; i < CATEGORIES.length; i++) {
      var c = CATEGORIES[i];
      if (c.id === id || c.slug === id || slugify(c.label) === id) { cat = c; break; }
    }
    if (!cat) {
      app.innerHTML = '<main class="page"><div class="simple-page">' +
        '<div><h1 class="page-title">Kategori tidak ditemukan</h1>' +
        '<p class="simple-sub">Kategori game yang kamu cari belum tersedia.</p>' +
        '<a href="#/stock-akun">Lihat semua stock akun ' + ic('arrowRight', 16) + '</a></div></div></main>';
      return;
    }

    var tab = (q.tab === 'rental' || q.tab === 'japost') ? q.tab : 'stock';
    var source = tab === 'stock' ? PRODUCTS : (tab === 'rental' ? RENTALS : JAPOSTS);
    var list = source.filter(function (it) { return it.game === cat.label; });
    var totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    var page = clampInt(q.page || 1, 1, totalPages);
    var items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    var hrefFor = function (pg) {
      var params = [];
      if (tab !== 'stock') params.push('tab=' + tab);
      if (pg > 1) params.push('page=' + pg);
      return '#/kategori/' + encodeURIComponent(cat.id) + (params.length ? '?' + params.join('&') : '');
    };

    var body;
    if (items.length) {
      body = '<div class="product-grid">' + items.map(function (it) {
        return tab === 'stock' ? productCard(it) : genericCard(it, tab);
      }).join('') + '</div>' + pagerHTML(page, totalPages, hrefFor);
    } else {
      var label = tab === 'stock' ? 'stock akun' : (tab === 'rental' ? 'rental akun' : 'japost');
      body = '<p class="kategori-empty">Belum ada ' + label + ' pada kategori ini.</p>';
    }

    var tabs = KATEGORI_TABS.map(function (t) {
      var on = t.id === tab;
      return '<button type="button" class="kategori-tab' + (on ? ' active' : '') + '" data-tab="' + t.id +
        '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '">' + ic(t.icon, 14) + ' ' + t.label + '</button>';
    }).join('');

    app.innerHTML = '<main class="page">' +
      '<section class="kategori-panel">' +
        '<p>Pilih jenis akun ' + esc(cat.label) + '</p>' +
        '<div class="kategori-tabs" role="tablist" aria-label="Jenis akun">' + tabs + '</div>' +
      '</section>' +
      body +
    '</main>';

    Array.prototype.forEach.call(app.querySelectorAll('.kategori-tab'), function (btn) {
      btn.addEventListener('click', function () {
        var t = btn.getAttribute('data-tab');
        location.hash = '#/kategori/' + encodeURIComponent(cat.id) + (t === 'stock' ? '' : '?tab=' + t);
      });
    });
  }

  function paintChips(container, activeGame) {
    if (!container) return;
    Array.prototype.forEach.call(container.querySelectorAll('.chip-btn'), function (b) {
      var on = b.getAttribute('data-game') === activeGame;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  // ---------- Halaman: Japost ----------
  function japostPromoHTML() {
    var features = [
      { icon: 'shield', title: 'Aman & Terpercaya', desc: 'Proses posting dan komunikasi dibantu admin.' },
      { icon: 'zap', title: 'Cepat Diproses', desc: 'Data akun langsung diproses dan dipublikasikan.' },
      { icon: 'messageCircle', title: 'Komunikasi Jelas', desc: 'Pertanyaan calon pembeli diteruskan dengan rapi.' }
    ].map(function (f) {
      return '<div class="promo-feature">' +
        '<span class="promo-feature-ico">' + ic(f.icon, 18) + '</span>' +
        '<div><p class="promo-feature-title">' + f.title + '</p><p class="promo-feature-desc">' + f.desc + '</p></div>' +
      '</div>';
    }).join('');
    return '<section class="promo" aria-label="Posting akun lewat Japost">' +
      '<div class="promo-grid">' +
        '<div>' +
          '<span class="promo-eyebrow">Japost</span>' +
          '<h2>Punya akun game untuk dijual?</h2>' +
          '<p>Posting akunmu di Japost agar lebih mudah ditemukan calon pembeli. Admin membantu merapikan informasi, meneruskan pertanyaan, dan menjaga komunikasi tetap jelas dari awal.</p>' +
          '<a class="btn-pill" href="' + esc(WA.japost()) + '" target="_blank" rel="noopener noreferrer">' +
            ic('send', 16) + ' Posting akun lewat Japost ' + ic('arrowRight', 16) +
          '</a>' +
        '</div>' +
        '<div class="promo-features">' + features + '</div>' +
      '</div>' +
    '</section>';
  }

  function renderJapost() {
    var state = { query: '', game: '' };

    app.innerHTML = '<main class="page">' +
      bannerHTML() +
      '<section class="page-section">' +
        '<div class="page-head">' +
          '<div><p class="eyebrow">Japost terbaru</p><h1 class="page-title">Akun game siap ditanyakan</h1></div>' +
          '<div class="head-side">' +
            '<label class="search-field">' + ic('search', 16) +
              '<input id="japostSearch" type="text" placeholder="Cari akun atau game..." autocomplete="off" maxlength="80" aria-label="Cari akun atau game">' +
            '</label>' +
            '<div class="chip-scroll" id="japostChips" role="group" aria-label="Filter game">' + gameChipsHTML('') + '</div>' +
          '</div>' +
        '</div>' +
        '<div id="japostResults"></div>' +
      '</section>' +
      japostPromoHTML() +
    '</main>';

    initSlider(app.querySelector('[data-slider]'));

    var chips = document.getElementById('japostChips');
    var results = document.getElementById('japostResults');
    var input = document.getElementById('japostSearch');

    function paint() {
      var q = state.query.trim().toLowerCase();
      var list = JAPOSTS.filter(function (it) {
        if (state.game && it.game !== state.game) return false;
        if (!q) return true;
        var hay = ((it.name || it.title || '') + ' ' + (it.game || '') + ' ' + ((it.specs || []).join ? (it.specs || []).join(' ') : '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (list.length) {
        results.innerHTML = '<div class="product-grid japost-grid">' + list.map(function (it) { return genericCard(it, 'japost'); }).join('') + '</div>';
      } else {
        results.innerHTML = '<div class="empty-panel empty-panel--japost">' + ic('fileText', 24) +
          '<h3>Belum ada Japost</h3><p>Katalog akun akan segera ditambahkan oleh admin.</p></div>';
      }
    }

    input.addEventListener('input', function () {
      state.query = input.value;
      paint();
    });
    chips.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip-btn') : null;
      if (!btn) return;
      var g = btn.getAttribute('data-game');
      state.game = state.game === g ? '' : g;
      paintChips(chips, state.game);
      paint();
    });
    paint();
  }

  // ---------- Halaman: Rental ----------
  function rentalMatches(it, game, status) {
    if (game && it.game !== game) return false;
    if (status === 'siap') return !it.booking && it.status !== 'booking';
    if (status === 'booking') return !!it.booking || it.status === 'booking';
    return true;
  }

  function renderRental() {
    var state = { game: '', status: 'semua' };
    var STATUSES = [
      { id: 'semua', label: 'Semua' },
      { id: 'siap', label: 'Siap disewa' },
      { id: 'booking', label: 'Booking' }
    ];

    app.innerHTML = '<main class="page">' +
      bannerHTML() +
      '<section class="page-section">' +
        '<div class="page-head">' +
          '<div><p class="eyebrow">Rental akun game</p><h1 class="page-title">Pilih akun favoritmu</h1></div>' +
          '<div class="rental-filters">' +
            '<div class="chip-scroll" id="rentalChips" role="group" aria-label="Filter game">' + gameChipsHTML('') + '</div>' +
            '<div class="seg" id="rentalSeg" role="group" aria-label="Status rental">' +
              STATUSES.map(function (s) {
                return '<button type="button" data-status="' + s.id + '"' + (s.id === 'semua' ? ' class="active"' : '') + '>' + s.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="rentalResults"></div>' +
      '</section>' +
    '</main>';

    initSlider(app.querySelector('[data-slider]'));

    var chips = document.getElementById('rentalChips');
    var seg = document.getElementById('rentalSeg');
    var results = document.getElementById('rentalResults');

    function paint() {
      var list = RENTALS.filter(function (it) { return rentalMatches(it, state.game, state.status); });
      if (list.length) {
        results.innerHTML = '<div class="product-grid rental-grid">' + list.map(function (it) { return genericCard(it, 'rental'); }).join('') + '</div>';
      } else {
        results.innerHTML = '<div class="empty-panel">' +
          '<p>Belum ada rental di kategori ini.</p>' +
          '<p class="sub">Coba filter lain atau hubungi admin untuk request akun.</p>' +
          '<a class="empty-link" href="#/bantuan">Bantuan admin ' + ic('arrowRight', 16) + '</a>' +
          '</div>';
      }
    }

    chips.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip-btn') : null;
      if (!btn) return;
      var g = btn.getAttribute('data-game');
      state.game = state.game === g ? '' : g;
      paintChips(chips, state.game);
      paint();
    });
    seg.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-status]') : null;
      if (!btn) return;
      state.status = btn.getAttribute('data-status');
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) {
        b.classList.toggle('active', b === btn);
      });
      paint();
    });
    paint();
  }

  // ---------- Halaman: Grup ----------
  function renderGrup() {
    var items = GROUPS.map(function (g) {
      var url = g.url || '#/grup';
      var external = !g.internal && /^https?:\/\//i.test(url);
      var attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      var arrow = external ? ic('external', 16) : ic('chevronRight', 16);
      return '<li><a class="grup-card" href="' + esc(url) + '"' + attrs + '>' +
        '<img src="' + esc(g.image || 'assets/img/group-icon.png') + '" alt="" width="44" height="44" loading="lazy">' +
        '<span>' + esc(g.name || 'Grup') + '</span>' + arrow + '</a></li>';
    }).join('');

    app.innerHTML = '<main class="page grup-page">' +
      '<header class="grup-header">' +
        '<img src="assets/img/group-icon.png" alt="Foto profil ' + esc(BRAND) + '" width="96" height="96">' +
        '<h1>' + esc(BRAND) + '</h1>' +
      '</header>' +
      '<ul class="grup-list">' + items + '</ul>' +
    '</main>';
  }

  // ---------- Halaman: 404 ----------
  function renderNotFound() {
    app.innerHTML = '<main class="page"><div class="simple-page"><div>' +
      '<h1 class="page-title">Halaman tidak ditemukan</h1>' +
      '<p class="simple-sub">Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.</p>' +
      '<a href="#/">Kembali ke Beranda ' + ic('arrowRight', 16) + '</a>' +
      '</div></div></main>';
  }

  // ---------- Halaman: Detail produk ----------
  function findProductByKey(key) {
    if (!key) return null;
    try { key = decodeURIComponent(key); } catch (e) {}
    for (var i = 0; i < PRODUCTS.length; i++) {
      var p = PRODUCTS[i];
      if (p.id === key || productKey(p) === key) return p;
    }
    return null;
  }

  function renderDetail(key) {
    var p = findProductByKey(key);
    if (!p) {
      app.innerHTML = '<main class="page"><div class="detail-missing">' +
        '<h1>Stock akun tidak ditemukan</h1>' +
        '<p>Listing mungkin sudah dihapus atau belum tersedia.</p>' +
        '<a href="#/stock-akun">' + ic('arrowLeft', 16) + ' Kembali ke Stock Akun</a>' +
        '</div></main>';
      return;
    }

    var imgs = [];
    [p.image].concat(p.images || []).forEach(function (src) {
      if (src && imgs.indexOf(src) === -1) imgs.push(src);
    });
    if (!imgs.length) imgs.push(p.image);

    var f = finalPrice(p);
    var pct = discountPct(p);
    var specs = p.specs || [];
    var activeIdx = 0;

    var related = PRODUCTS.filter(function (x) { return x.id !== p.id && x.game === p.game && !x.sold; });
    if (!related.length) related = PRODUCTS.filter(function (x) { return x.id !== p.id && !x.sold; });
    related = related.slice(0, 4);

    var gallery =
      '<section class="gallery">' +
        '<div class="gallery-main">' +
          '<img class="gallery-img" id="galleryImg" src="' + esc(imgs[0]) + '" alt="' + esc(p.name) + '" width="600" height="800" fetchpriority="high">' +
          (p.sold ? '<span class="gallery-sold"><img src="' + CAPSOLD + '" alt="Stock akun terjual" width="420" height="240"></span>' : '') +
          '<div class="gallery-actions">' +
            '<span class="gallery-status' + (p.sold ? '' : ' is-ready') + '">' + (p.sold ? 'TERJUAL' : 'READY') + '</span>' +
            '<button type="button" class="gallery-zoom" id="galleryZoom">' + ic('expand', 14) + ' Perbesar foto</button>' +
          '</div>' +
        '</div>' +
        (imgs.length > 1
          ? '<div class="gallery-thumbs no-scrollbar" id="galleryThumbs">' + imgs.map(function (src, i) {
              return '<button type="button" class="thumb' + (i === 0 ? ' active' : '') + '" data-idx="' + i +
                '" aria-label="Tampilkan foto ' + (i + 1) + '"><img src="' + esc(src) + '" alt="" loading="lazy"></button>';
            }).join('') + '</div>'
          : '') +
      '</section>';

    var actions = p.sold
      ? '<span class="btn-primary is-disabled">' + ic('messageCircle', 20) + ' Terjual</span>' +
        '<button type="button" class="btn-outline" disabled>Tawar</button>'
      : '<a class="btn-primary" href="' + esc(WA.buy(p)) + '" target="_blank" rel="noopener noreferrer">' + ic('messageCircle', 20) + ' Pesan</a>' +
        '<button type="button" class="btn-outline" id="btnBid">Tawar</button>';

    var aside =
      '<aside class="detail-aside"><section class="detail-card">' +
        '<p class="detail-eyebrow">' + esc(p.game) + ' · Stock Akun</p>' +
        '<h1 class="detail-title">' + esc(p.name) + '</h1>' +
        '<div class="detail-meta"><span>Verifikasi admin</span>' +
          '<span class="status-badge' + (p.sold ? '' : ' is-ready') + '">' + (p.sold ? 'Stock terjual' : 'Siap dibeli') + '</span></div>' +
        '<div class="dashed-divider"></div>' +
        '<div class="price-box">' +
          '<p class="price-box-label">Harga stock akun</p>' +
          (pct > 0 ? '<p class="price-box-old">' + fmt(p.price) + '</p>' : '') +
          '<p class="price-box-now">' + fmt(f) + '</p>' +
          '<p class="price-box-note">Harga final, tanpa biaya tersembunyi.</p>' +
        '</div>' +
        '<div class="detail-section">' +
          '<h2>Detail akun</h2>' +
          (specs.length
            ? '<p class="detail-specs">' + esc(specs.join('\n')) + '</p>'
            : '<p class="detail-specs">Detail akun akan dikonfirmasi oleh admin.</p>') +
        '</div>' +
        '<div class="detail-actions">' + actions + '</div>' +
        '<div class="detail-note">' + ic('handshake', 16) +
          '<span>Admin ' + esc(BRAND) + ' membantu mengecek detail dan proses transaksi akun game ini.</span></div>' +
      '</section></aside>';

    var relatedHTML = related.length
      ? '<div class="related-grid">' + related.map(function (r) { return productCard(r); }).join('') + '</div>'
      : '<div class="related-empty">Belum ada stock akun lain yang tersedia.</div>';

    app.innerHTML = '<main class="page detail-page">' +
      '<div class="detail-top"><a class="back-link" href="#/stock-akun">' + ic('arrowLeft', 16) + ' Kembali ke Stock Akun</a></div>' +
      '<div class="detail-grid">' + gallery + aside + '</div>' +
      '<section class="related">' +
        '<div class="related-head">' +
          '<div><p class="eyebrow">Pilihan lainnya</p><h2>Stock Akun Serupa</h2></div>' +
          '<a class="related-link" href="#/stock-akun">Lihat semua</a>' +
        '</div>' +
        relatedHTML +
      '</section>' +
    '</main>';

    // Interaksi galeri
    var imgEl = document.getElementById('galleryImg');
    var thumbs = document.getElementById('galleryThumbs');
    function setImage(i) {
      activeIdx = ((i % imgs.length) + imgs.length) % imgs.length;
      imgEl.src = imgs[activeIdx];
      if (thumbs) {
        Array.prototype.forEach.call(thumbs.querySelectorAll('.thumb'), function (t) {
          t.classList.toggle('active', parseInt(t.getAttribute('data-idx'), 10) === activeIdx);
        });
      }
    }
    if (thumbs) {
      thumbs.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.thumb') : null;
        if (!btn) return;
        setImage(parseInt(btn.getAttribute('data-idx'), 10));
      });
    }
    imgEl.addEventListener('click', function () { openLightbox(p, imgs, activeIdx); });
    var zoomBtn = document.getElementById('galleryZoom');
    if (zoomBtn) zoomBtn.addEventListener('click', function () { openLightbox(p, imgs, activeIdx); });

    var bidBtn = document.getElementById('btnBid');
    if (bidBtn) bidBtn.addEventListener('click', function () { openBidModal(p); });
  }

  // ---------- Scroll lock & Modal helpers ----------
  function updateScrollLock() {
    var locked = (overlay && !overlay.hidden) || (modalRoot && modalRoot.children.length > 0);
    document.documentElement.classList.toggle('no-scroll', !!locked);
  }
  function closeModal() {
    modalRoot.innerHTML = '';
    updateScrollLock();
  }

  // ---------- Lightbox foto ----------
  function openLightbox(p, imgs, start) {
    var idx = start || 0;
    var count = imgs.length;

    modalRoot.innerHTML = '<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Perbesar foto ' + esc(p.name) + '">' +
      '<div class="lightbox-stage">' +
        '<img class="lightbox-img" id="lightboxImg" src="' + esc(imgs[idx]) + '" alt="' + esc(p.name) + '">' +
        '<button type="button" class="lightbox-close" id="lightboxClose" aria-label="Tutup foto">' + ic('x', 24) + '</button>' +
        (count > 1
          ? '<button type="button" class="lightbox-nav prev" id="lbPrev" aria-label="Foto sebelumnya">' + ic('chevronLeft', 24) + '</button>' +
            '<button type="button" class="lightbox-nav next" id="lbNext" aria-label="Foto berikutnya">' + ic('chevronRight', 24) + '</button>' +
            '<span class="lightbox-count" id="lbCount">' + (idx + 1) + ' / ' + count + '</span>'
          : '') +
      '</div></div>';
    updateScrollLock();

    var root = document.getElementById('lightbox');
    var img = document.getElementById('lightboxImg');
    var countEl = document.getElementById('lbCount');

    function show(i) {
      idx = ((i % count) + count) % count;
      img.src = imgs[idx];
      if (countEl) countEl.textContent = (idx + 1) + ' / ' + count;
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft' && count > 1) { e.preventDefault(); show(idx - 1); }
      else if (e.key === 'ArrowRight' && count > 1) { e.preventDefault(); show(idx + 1); }
    }
    function close() {
      document.removeEventListener('keydown', onKey);
      closeModal();
    }

    document.addEventListener('keydown', onKey);
    document.getElementById('lightboxClose').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    var prev = document.getElementById('lbPrev'), next = document.getElementById('lbNext');
    if (prev) prev.addEventListener('click', function () { show(idx - 1); });
    if (next) next.addEventListener('click', function () { show(idx + 1); });
  }

  // ---------- Modal Ajukan Penawaran ----------
  function openBidModal(p) {
    var f = finalPrice(p);
    var offer = 0;

    modalRoot.innerHTML = '<div class="modal" id="bidModal" role="dialog" aria-modal="true" aria-labelledby="offer-title">' +
      '<form class="modal-card modal-card--offer" id="bidForm" novalidate>' +
        '<div class="modal-head">' +
          '<div><h2 id="offer-title">Ajukan Penawaran</h2>' +
          '<p class="modal-sub">Kirim penawaran langsung ke WhatsApp admin.</p></div>' +
          '<button type="button" class="modal-close" id="bidClose" aria-label="Tutup penawaran">' + ic('x', 20) + '</button>' +
        '</div>' +
        '<div class="bid-summary">' +
          '<p class="bid-micro">Produk</p>' +
          '<p class="bid-product">' + esc(p.name) + '</p>' +
          '<p class="bid-micro bid-micro--gap">Harga asli</p>' +
          '<p class="bid-original">' + fmt(p.price) + '</p>' +
          (f !== p.price ? '<p class="bid-current">Harga saat ini: ' + fmt(f) + '</p>' : '') +
        '</div>' +
        '<label class="bid-label" for="bidInput"><span>Harga tawar</span>' +
          '<span class="bid-input-wrap"><span class="bid-currency">Rp</span>' +
            '<input class="bid-input" id="bidInput" type="text" inputmode="numeric" autocomplete="off" placeholder="Contoh: 250000" aria-describedby="bidPreview"></span>' +
        '</label>' +
        '<p class="bid-preview" id="bidPreview" hidden>Penawaran kamu: <b id="bidPreviewValue"></b></p>' +
        '<div class="bid-actions">' +
          '<button type="button" class="bid-btn bid-btn--cancel" id="bidCancel">Batal</button>' +
          '<button type="submit" class="bid-btn bid-btn--submit" id="bidSubmit" disabled>Kirim Penawaran</button>' +
        '</div>' +
      '</form></div>';
    updateScrollLock();

    var root = document.getElementById('bidModal');
    var form = document.getElementById('bidForm');
    var input = document.getElementById('bidInput');
    var preview = document.getElementById('bidPreview');
    var previewVal = document.getElementById('bidPreviewValue');
    var submit = document.getElementById('bidSubmit');

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    function close() {
      document.removeEventListener('keydown', onKey);
      closeModal();
    }

    function sync() {
      var digits = String(input.value || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      var n = digits ? parseInt(digits, 10) : 0;
      if (n > f) { n = f; digits = String(f); }
      if (input.value !== digits) input.value = digits;
      offer = n;
      if (n > 0) {
        preview.hidden = false;
        previewVal.textContent = fmt(n);
        submit.disabled = false;
      } else {
        preview.hidden = true;
        previewVal.textContent = '';
        submit.disabled = true;
      }
    }

    document.addEventListener('keydown', onKey);
    document.getElementById('bidClose').addEventListener('click', close);
    document.getElementById('bidCancel').addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    input.addEventListener('input', sync);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sync();
      if (!offer) return;
      openExternal(WA.bid(p, offer));
      close();
    });
    setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (err) { input.focus(); } }, 30);
  }

  // ---------- Search Overlay ----------
  var searchState = { page: 1, query: '' };

  function searchPagerHTML(page, totalPages) {
    if (totalPages <= 1) return '';
    return '<nav class="pager" aria-label="Pagination">' +
      '<button type="button" class="pager-btn" data-spage="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">' + ic('chevronLeft', 16) + '</button>' +
      '<span class="pager-info">Halaman ' + page + ' / ' + totalPages + '</span>' +
      '<button type="button" class="pager-btn" data-spage="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">' + ic('chevronRight', 16) + '</button>' +
    '</nav>';
  }

  function renderSearch() {
    if (!searchResults) return;
    var q = searchState.query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = '<div class="flex-1"></div>';
      return;
    }
    var list = PRODUCTS.filter(function (p) {
      var hay = (p.name + ' ' + p.game + ' ' + (p.specs || []).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!list.length) {
      searchResults.innerHTML =
        '<div class="search-empty">' +
          '<p>Stock akun tidak ditemukan</p>' +
          '<p class="sub">Coba gunakan kata kunci lain atau lihat rekomendasi berikut.</p>' +
        '</div>' +
        '<h2 class="search-reco-title">Stock Akun Rekomendasi</h2>' +
        '<div class="search-grid">' + PRODUCTS.slice(0, 8).map(productCard).join('') + '</div>';
      return;
    }

    var totalPages = Math.max(1, Math.ceil(list.length / SEARCH_PER_PAGE));
    if (searchState.page > totalPages) searchState.page = totalPages;
    if (searchState.page < 1) searchState.page = 1;
    var items = list.slice((searchState.page - 1) * SEARCH_PER_PAGE, searchState.page * SEARCH_PER_PAGE);

    searchResults.innerHTML =
      '<p class="search-count">' + list.length + ' stock akun ditemukan</p>' +
      '<div class="search-grid">' + items.map(productCard).join('') + '</div>' +
      searchPagerHTML(searchState.page, totalPages);
  }

  function openSearchOverlay() {
    if (!overlay) return;
    overlay.hidden = false;
    searchState.query = '';
    searchState.page = 1;
    searchInput.value = '';
    searchClear.hidden = true;
    renderSearch();
    searchResults.scrollTop = 0;
    updateScrollLock();
    setTimeout(function () {
      try { searchInput.focus({ preventScroll: true }); } catch (e) { searchInput.focus(); }
    }, 30);
  }

  function closeSearchOverlay() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    updateScrollLock();
  }

  function initSearchOverlay() {
    if (!overlay) return;
    openSearchBtn.addEventListener('click', openSearchOverlay);
    searchCancel.addEventListener('click', closeSearchOverlay);
    searchInput.addEventListener('input', function () {
      searchState.query = searchInput.value;
      searchState.page = 1;
      searchClear.hidden = searchInput.value.length === 0;
      renderSearch();
      searchResults.scrollTop = 0;
    });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') e.preventDefault();
    });
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      searchState.query = '';
      searchState.page = 1;
      searchClear.hidden = true;
      renderSearch();
      searchInput.focus();
    });
    searchResults.addEventListener('click', function (e) {
      var t = e.target;
      var pageBtn = t.closest ? t.closest('[data-spage]') : null;
      if (pageBtn) {
        if (pageBtn.disabled) return;
        searchState.page = parseInt(pageBtn.getAttribute('data-spage'), 10) || 1;
        renderSearch();
        searchResults.scrollTop = 0;
        return;
      }
      var link = t.closest ? t.closest('a.pcard-link') : null;
      if (link) closeSearchOverlay();
    });
  }

  // ---------- Halaman: Bantuan & Live Chat ----------
  var QUICK_REPLIES = [
    'Stock akun apa yang tersedia?',
    'Rental akun apa yang ready?',
    'Bagaimana cara booking?'
  ];

  function aiAnswer(raw) {
    var t = ' ' + String(raw || '').toLowerCase().replace(/[^a-z0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    var avail = PRODUCTS.filter(function (p) { return !p.sold; });
    var soldCount = PRODUCTS.length - avail.length;
    var sorted = avail.slice().sort(function (a, b) { return finalPrice(a) - finalPrice(b); });
    var cheapest = sorted[0], priciest = sorted[sorted.length - 1];
    function has(re) { return re.test(t); }
    function L(label, href, external) { return { label: label, href: href, external: !!external }; }

    // Salam
    if (has(/\b(halo|hallo|hai|hi|hello|pagi|siang|sore|malam|assalamualaikum|permisi|min|kak)\b/) &&
        t.trim().split(' ').length <= 3 &&
        !has(/\b(stock|akun|rental|harga|beli|jual|grup|japost|cara)\b/)) {
      return {
        content: 'Halo! 👋 Saya asisten AI ' + BRAND + '. Ada yang bisa saya bantu seputar stock akun, rental, harga, transaksi, kategori, atau grup resmi?',
        links: [L('Lihat Stock Akun', '#/stock-akun')]
      };
    }

    // Rental / booking
    if (has(/\b(rental|sewa|menyewa|nyewa|rent|booking|book)\b/)) {
      if (has(/\b(booking|book|cara|bagaimana|gimana)\b/)) {
        return {
          content: 'Cara booking rental akun:\n1. Buka halaman Rental dan pilih akun favoritmu.\n2. Hubungi admin lewat WhatsApp untuk request akun.\n3. Sampaikan akun dan durasi sewa yang diinginkan.\n\nSaat ini belum ada listing rental yang aktif, jadi kamu bisa request akun game yang diinginkan langsung ke admin.',
          links: [L('Lihat Rental Akun', '#/rental')],
          action: 'customer_service'
        };
      }
      return {
        content: 'Saat ini belum ada akun rental yang siap disewa di halaman Rental. Kamu bisa cek halaman Rental secara berkala atau request akun langsung ke admin lewat Customer Service.',
        links: [L('Lihat Rental Akun', '#/rental')],
        action: 'customer_service'
      };
    }

    // Japost / jual akun
    if (has(/\b(japost|jual|menjual|posting|post|upload)\b/)) {
      return {
        content: 'Punya akun game untuk dijual? Posting akunmu lewat Japost.\n\nAdmin ' + BRAND + ' akan membantu merapikan informasi, meneruskan pertanyaan calon pembeli, dan menjaga komunikasi tetap jelas. Klik tombol di bawah untuk mulai posting lewat WhatsApp admin.',
        links: [L('Posting akun lewat Japost', WA.japost(), true), L('Buka halaman Japost', '#/japost')]
      };
    }

    // Grup & komunitas
    if (has(/\b(grup|group|komunitas|tiktok|saluran|channel|sosmed|sosial media)\b/)) {
      return {
        content: 'Kami punya beberapa grup dan komunitas resmi ' + BRAND + ': grup WhatsApp, TikTok, grup stok MLBB, grup terbuka, dan saluran Japost.\n\nSemua tautannya sudah dikumpulkan di halaman Grup.',
        links: [L('Buka Halaman Grup', '#/grup')]
      };
    }

    // Game spesifik
    var gameRules = [
      { re: /\b(free fire|freefire|ff|ff max)\b/, label: 'Free Fire' },
      { re: /\b(mobile legends|mobile legend|mlbb|ml)\b/, label: 'Mobile Legends' },
      { re: /\b(roblox|roblok|rbx)\b/, label: 'ROBLOX' },
      { re: /\b(pubg|pubg mobile)\b/, label: 'PUBG' }
    ];
    for (var gi = 0; gi < gameRules.length; gi++) {
      if (has(gameRules[gi].re)) {
        var gl = gameRules[gi].label;
        var cat = null;
        for (var ci = 0; ci < CATEGORIES.length; ci++) {
          if (CATEGORIES[ci].label.toLowerCase() === gl.toLowerCase()) { cat = CATEGORIES[ci]; break; }
        }
        var allGame = PRODUCTS.filter(function (p) { return p.game === gl; });
        var availGame = allGame.filter(function (p) { return !p.sold; })
          .sort(function (a, b) { return finalPrice(a) - finalPrice(b); });
        if (availGame.length) {
          return {
            content: 'Stock ' + gl + ' tersedia ' + availGame.length + ' akun siap dibeli, mulai dari ' + fmt(finalPrice(availGame[0])) +
              '.\n\nTotal katalog ' + gl + ' ada ' + allGame.length + ' akun (' + (allGame.length - availGame.length) +
              ' sudah terjual). Klik tautan di bawah untuk melihat detailnya.',
            links: [L('Lihat Stock ' + gl, cat ? '#/kategori/' + encodeURIComponent(cat.id) : '#/stock-akun?game=' + encodeURIComponent(gl))]
          };
        }
        var noLinks = [];
        if (cat) noLinks.push(L('Lihat Kategori ' + gl, '#/kategori/' + encodeURIComponent(cat.id)));
        noLinks.push(L('Lihat Semua Stock', '#/stock-akun'));
        return {
          content: 'Belum ada stock ' + gl + ' yang tersedia saat ini. Stok yang sedang tersedia baru Mobile Legends.\n\nKamu bisa cek kategori ' + gl + ' secara berkala atau lihat semua stock yang tersedia.',
          links: noLinks
        };
      }
    }

    // Kategori / daftar game
    if (has(/\b(kategori|game apa|game yang|daftar game|pilihan game|game tersedia)\b/)) {
      var catStock = CATEGORIES.map(function (c) {
        var n = PRODUCTS.filter(function (p) { return p.game === c.label && !p.sold; }).length;
        return '- ' + c.label + ': ' + n + ' akun tersedia';
      }).join('\n');
      return {
        content: 'Kategori game yang tersedia di ' + BRAND + ':\n' + catStock + '\n\nPilih kategori di bawah untuk melihat stock per game.',
        links: CATEGORIES.map(function (c) { return L('Kategori ' + c.label, '#/kategori/' + encodeURIComponent(c.id)); })
      };
    }

    // Harga
    if (has(/\b(harga|harganya|termurah|murah|diskon|promo|berapa|price|budget|bajet)\b/)) {
      if (!avail.length) return { content: 'Saat ini belum ada stock akun yang tersedia.', links: [L('Lihat Stock Akun', '#/stock-akun')] };
      return {
        content: 'Saat ini ada ' + avail.length + ' stock akun siap dibeli dengan harga mulai ' + fmt(finalPrice(cheapest)) +
          ' sampai ' + fmt(finalPrice(priciest)) + '.\n\nPaling murah: ' + cheapest.name + ' — ' + fmt(finalPrice(cheapest)) +
          '.\nSemua harga sudah final, tanpa biaya tersembunyi.',
        links: [L('Lihat Stock Akun', '#/stock-akun'), L('Lihat yang Termurah', productHref(cheapest))]
      };
    }

    // Tawar
    if (has(/\b(tawar|menawar|nego|negosiasi|penawaran|bid)\b/)) {
      return {
        content: 'Untuk menawar harga:\n1. Buka halaman detail akun yang kamu minati.\n2. Klik tombol Tawar.\n3. Masukkan nominal penawaran (maksimal sebesar harga akun).\n4. Klik Kirim Penawaran — penawaran akan diteruskan ke WhatsApp admin.\n\nAdmin akan mengecek apakah penawaran bisa diterima.',
        links: [L('Lihat Stock Akun', '#/stock-akun')]
      };
    }

    // Cara beli / transaksi
    if (has(/\b(beli|membeli|pesan|order|checkout|bayar|pembayaran|transaksi|cara beli|proses)\b/)) {
      return {
        content: 'Cara membeli stock akun:\n1. Pilih akun di halaman Stock Akun.\n2. Buka detail akun lalu klik Pesan (atau Tawar jika ingin menawar).\n3. Pesan otomatis terisi di WhatsApp admin.\n4. Admin mengecek ketersediaan dan proses pembayaran.\n5. Setelah pembayaran terkonfirmasi, akun langsung diproses.\n\nSemua transaksi dibantu admin agar aman dan jelas.',
        links: [L('Lihat Stock Akun', '#/stock-akun')],
        action: 'customer_service'
      };
    }

    // Customer service
    if (has(/\b(cs|admin|customer service|manusia|kontak|wa|whatsapp|hubungi)\b/)) {
      return {
        content: 'Kamu bisa langsung terhubung dengan Customer Service ' + BRAND + ' lewat WhatsApp. Klik tombol di bawah ini ya, admin siap membantu proses transaksi atau pertanyaanmu.',
        links: [],
        action: 'customer_service'
      };
    }

    // Stock umum
    if (has(/\b(stock|stok|akun|tersedia|ready|ada)\b/)) {
      if (!avail.length) {
        return {
          content: 'Saat ini belum ada stock akun yang tersedia. Silakan cek kembali nanti atau hubungi admin.',
          links: [L('Lihat Stock Akun', '#/stock-akun')],
          action: 'customer_service'
        };
      }
      var mlAvail = avail.filter(function (p) { return p.game === 'Mobile Legends'; });
      return {
        content: 'Saat ini tersedia ' + avail.length + ' stock akun siap dibeli' +
          (mlAvail.length ? ' (Mobile Legends: ' + mlAvail.length + ' akun)' : '') +
          ', mulai dari ' + fmt(finalPrice(cheapest)) + '. Total ' + soldCount + ' akun sudah terjual.\n\nHarga sudah final dan bergaransi, transaksi dibantu admin.',
        links: [L('Lihat Semua Stock', '#/stock-akun'), L('Lihat yang Termurah', productHref(cheapest))]
      };
    }

    // Fallback
    return {
      content: 'Maaf, saya belum menangkap maksud pertanyaanmu. Coba tanyakan seputar stock akun, rental, harga, transaksi, kategori, atau grup resmi ' + BRAND + '.\n\nKalau butuh bantuan langsung, klik Chat Customer Service di bawah ini.',
      links: [],
      action: 'customer_service'
    };
  }

  function renderBantuan() {
    var messages = [{
      id: 'welcome', role: 'assistant',
      content: 'Halo! Saya asisten AI ' + BRAND + '. Tanyakan stock akun, rental, harga, transaksi, kategori, atau grup resmi.',
      action: 'customer_service'
    }];
    var typing = false;
    var timers = [];
    var alive = true;

    app.innerHTML = '<main class="chat-page">' +
      '<div class="chat-head"><div class="chat-head-inner">' +
        '<span class="chat-head-avatar">' + ic('headphones', 20) + '</span>' +
        '<div class="min-w-0"><h1>Bantuan &amp; Live Chat</h1>' +
        '<p class="chat-status"><i></i> Asisten AI ' + esc(BRAND) + '</p></div>' +
      '</div></div>' +
      '<div class="chat-body" id="chatBody"><div class="chat-thread" id="chatThread"></div></div>' +
      '<form class="chat-form" id="chatForm"><div class="chat-form-inner">' +
        '<input class="chat-input" id="chatInput" type="text" maxlength="800" autocomplete="off" placeholder="Tanyakan seputar ' + esc(BRAND) + '..." aria-label="Tulis pesan">' +
        '<button type="submit" class="chat-send" id="chatSend" aria-label="Kirim pesan" disabled>' + ic('send', 18) + '</button>' +
      '</div></form>' +
    '</main>';

    var body = document.getElementById('chatBody');
    var thread = document.getElementById('chatThread');
    var form = document.getElementById('chatForm');
    var input = document.getElementById('chatInput');
    var sendBtn = document.getElementById('chatSend');

    function bubbleHTML(m) {
      if (m.role === 'user') {
        return '<div class="msg-row user"><div class="msg-bubble"><p>' + esc(m.content) + '</p></div></div>';
      }
      var links = '';
      if (m.links && m.links.length) {
        links = '<div class="msg-links">' + m.links.map(function (l) {
          var ext = l.external ? ' target="_blank" rel="noopener noreferrer"' : '';
          return '<a class="msg-link" href="' + esc(l.href) + '"' + ext + '>' + esc(l.label) + ' ' + ic('arrowRight', 13) + '</a>';
        }).join('') + '</div>';
      }
      var cs = m.action === 'customer_service'
        ? '<a class="msg-cs" href="' + esc(WA.cs()) + '" target="_blank" rel="noopener noreferrer">' +
          ic('messageCircle', 14) + ' Chat Customer Service</a>'
        : '';
      return '<div class="msg-row"><span class="msg-avatar">' + ic('bot', 16) + '</span>' +
        '<div class="msg-bubble"><p>' + esc(m.content) + '</p>' + links + cs + '</div></div>';
    }

    function renderThread() {
      var html = messages.map(bubbleHTML).join('');
      if (messages.length === 1) {
        html += '<div class="quick-replies">' + QUICK_REPLIES.map(function (qt) {
          return '<button type="button" class="quick-chip" data-quick="' + esc(qt) + '"' + (typing ? ' disabled' : '') + '>' + esc(qt) + '</button>';
        }).join('') + '</div>';
      }
      if (typing) {
        html += '<div class="msg-row"><span class="msg-avatar">' + ic('bot', 16) + '</span>' +
          '<div class="msg-bubble msg-bubble--typing"><span class="typing-loader">' + ic('loader', 16) + '</span><span>Sedang menjawab...</span></div></div>';
      }
      thread.innerHTML = html;
      requestAnimationFrame(function () {
        body.scrollTop = body.scrollHeight;
      });
    }

    function updateSend() {
      sendBtn.disabled = typing || input.value.trim().length < 2;
    }

    function setTyping(on) {
      typing = on;
      input.disabled = on;
      sendBtn.classList.toggle('is-loading', on);
      sendBtn.innerHTML = on ? ic('loader', 18) : ic('send', 18);
      updateSend();
      renderThread();
    }

    function sendMessage(raw) {
      var text = String(raw || '').trim();
      if (!text || typing) return;
      messages.push({ id: 'user-' + Date.now(), role: 'user', content: text });
      input.value = '';
      setTyping(true);
      var reply = aiAnswer(text);
      var delay = 650 + Math.min(900, reply.content.length * 7);
      var timer = setTimeout(function () {
        if (!alive) return;
        messages.push({
          id: 'assistant-' + Date.now(), role: 'assistant',
          content: reply.content, links: reply.links || [], action: reply.action
        });
        setTyping(false);
      }, delay);
      timers.push(timer);
    }

    input.addEventListener('input', updateSend);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sendMessage(input.value);
    });
    thread.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-quick]') : null;
      if (!btn || btn.disabled) return;
      sendMessage(btn.getAttribute('data-quick'));
    });

    onCleanup(function () {
      alive = false;
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    });

    renderThread();
  }

  // ---------- Router ----------
  var currentRoute = { path: null, page: 1 };

  function parseHash() {
    var raw = location.hash || '#/';
    if (raw.charAt(0) === '#') raw = raw.slice(1);
    if (!raw) return { path: '/', q: {} };
    var qi = raw.indexOf('?');
    var path = qi >= 0 ? raw.slice(0, qi) : raw;
    var qs = qi >= 0 ? raw.slice(qi + 1) : '';
    if (path.charAt(0) !== '/') path = '/' + path;
    path = path.replace(/\/+$/, '') || '/';
    var q = {};
    qs.split('&').forEach(function (kv) {
      if (!kv) return;
      var eq = kv.indexOf('=');
      var k = eq >= 0 ? kv.slice(0, eq) : kv;
      var v = eq >= 0 ? kv.slice(eq + 1) : '';
      try { k = decodeURIComponent(k.replace(/\+/g, ' ')); } catch (e) {}
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {}
      q[k] = v;
    });
    return { path: path, q: q };
  }

  function setActiveNav(name) {
    var key = '/';
    if (name === 'stock' || name === 'detail' || name === 'kategori') key = '/stock-akun';
    else if (name === 'japost' || name === 'rental' || name === 'grup') key = '/' + name;
    else if (name === 'home') key = '/';
    else key = '';

    Array.prototype.forEach.call(document.querySelectorAll('.header-nav a[data-nav]'), function (a) {
      var on = a.getAttribute('data-nav') === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.bottom-nav a[data-bnav]'), function (a) {
      var on = a.getAttribute('data-bnav') === key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function route() {
    var h = parseHash();
    var path = h.path;
    var q = h.q;
    var prev = currentRoute;
    var page = parseInt(q.page || '1', 10) || 1;

    runCleanups();
    // Tutup modal / overlay saat rute berubah
    modalRoot.innerHTML = '';
    if (overlay) overlay.hidden = true;
    updateScrollLock();

    var name = 'home';
    var segs = path.split('/').filter(Boolean);
    var title = BRAND + ' — Stock Akun Game, Japost, dan Rental Akun Terpercaya';

    if (path === '/') {
      name = 'home';
      renderHome(q);
    } else if (path === '/stock-akun') {
      name = 'stock';
      title = 'Stock Akun Game — ' + BRAND;
      renderStock(q);
    } else if (segs[0] === 'stock-akun' && segs.length >= 2) {
      name = 'detail';
      title = 'Detail Stock Akun — ' + BRAND;
      renderDetail(segs.slice(1).join('/'));
    } else if (segs[0] === 'kategori' && segs.length >= 2) {
      name = 'kategori';
      title = 'Kategori Game — ' + BRAND;
      renderKategori(segs[1], q);
    } else if (path === '/japost') {
      name = 'japost';
      title = 'Japost — ' + BRAND;
      renderJapost();
    } else if (path === '/rental') {
      name = 'rental';
      title = 'Rental Akun Game — ' + BRAND;
      renderRental();
    } else if (path === '/grup') {
      name = 'grup';
      title = 'Grup & Komunitas — ' + BRAND;
      renderGrup();
    } else if (path === '/bantuan') {
      name = 'bantuan';
      title = 'Bantuan & Live Chat — ' + BRAND;
      renderBantuan();
    } else {
      name = 'notfound';
      title = 'Halaman tidak ditemukan — ' + BRAND;
      renderNotFound();
    }

    document.title = title;
    document.body.className = 'route-' + name + (name === 'bantuan' ? ' is-bantuan' : '');
    setActiveNav(name);

    if (prev.path === path && prev.page !== page) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
    currentRoute.path = path;
    currentRoute.page = page;
    updateTopbarHeight();
  }

  // ---------- Init ----------
  function init() {
    if (footerWa) footerWa.href = WA.footer();
    updateTopbarHeight();
    window.addEventListener('resize', updateTopbarHeight);
    window.addEventListener('load', updateTopbarHeight);

    initSearchOverlay();
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && !overlay.hidden) {
        closeSearchOverlay();
        if (openSearchBtn) { try { openSearchBtn.focus({ preventScroll: true }); } catch (err) {} }
      }
    });
    window.addEventListener('hashchange', route);
    route();
  }

  init();
})();
