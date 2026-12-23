/* ==========================================================================
   SJIM — live-data.js
   Mengambil data toko terbaru dari Admin Panel (Laravel + MySQL) sebelum
   menjalankan app.js. Jika admin tidak bisa dihubungi, otomatis memakai
   data lokal js/data.js supaya situs tetap tampil.
   ========================================================================== */
(function () {
  'use strict';

  // Alamat server admin.
  // - Lokal  : admin Laravel biasanya di http://127.0.0.1:5500
  // - Online : jika situs & admin satu domain, otomatis memakai domain yang sama.
  var API_BASE = window.SJIM_API_BASE || (function () {
    var host = location.hostname;
    if ((host === '127.0.0.1' || host === 'localhost') && location.port !== '5500') {
      return 'http://127.0.0.1:5500';
    }
    return location.origin;
  })();

  function inject(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Gagal memuat ' + src)); };
      document.body.appendChild(s);
    });
  }

  // Path gambar dari admin (uploads/...) diarahkan ke server Laravel.
  function absolutize(value) {
    if (typeof value === 'string') {
      return value.indexOf('uploads/') === 0 ? API_BASE + '/storage/' + value : value;
    }
    if (Array.isArray(value)) return value.map(absolutize);
    if (value && typeof value === 'object') {
      var out = {};
      Object.keys(value).forEach(function (k) { out[k] = absolutize(value[k]); });
      return out;
    }
    return value;
  }

  fetch(API_BASE + '/api/public/data', { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (json) {
      if (!json || !json.data || !json.data.config) throw new Error('Format data tidak dikenali');
      window.SJIM_DATA = absolutize(json.data);
      try { window.localStorage.removeItem('sjim_data_override'); } catch (e) {}
    })
    .catch(function (err) {
      console.warn('[Sjim] Gagal memuat data dari admin, memakai data lokal:', err && err.message);
      return inject('js/data.js');
    })
    .then(function () { return inject('js/app.js'); })
    .catch(function (err) { console.error('[Sjim] Situs gagal dimuat:', err); });
})();
