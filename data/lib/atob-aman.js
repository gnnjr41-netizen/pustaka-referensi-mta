/* Pustaka Referensi MTA — pembungkus atob() yang aman.
   Mengapa ada: beberapa pustaka (Firebase/Firestore, PDF.js, indeks makna lokal) memanggil atob().
   Bila string Base64 sedikit melenceng (spasi/baris baru, tanda - dan _ versi URL, padding kurang),
   atob() bawaan melempar "The string to be decoded is not correctly encoded". Pembungkus ini:
     1) mencoba atob() asli apa adanya (perilaku normal tidak berubah);
     2) bila gagal, menormalkan string (buang spasi, - -> +, _ -> /, tambah padding) lalu mencoba lagi;
     3) bila tetap gagal, mencatat pemanggilnya (window.__PRM_ATOB_LOG, console.warn) lalu melempar
        error aslinya — data yang memang rusak tidak disembunyikan.
   Tidak menyentuh pencarian, indeks, atau data apa pun. */
(function () {
  if (typeof window === 'undefined' || typeof window.atob !== 'function' || window.atob.__prm) return;
  var orig = window.atob.bind(window);
  var log = window.__PRM_ATOB_LOG = [];
  function normalisasi(s) {
    s = String(s).replace(/[\s\u0000]+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    var pad = s.length % 4;
    if (pad === 1) return null; // panjang mustahil untuk Base64
    if (pad) s += '===='.slice(pad);
    return s;
  }
  function atobAman(input) {
    try { return orig(input); } catch (e1) {
      var n = null; try { n = normalisasi(input); } catch (e) { n = null; }
      if (n !== null) { try { return orig(n); } catch (e2) { /* lanjut ke pencatatan */ } }
      try {
        var t = String(input);
        var rec = { waktu: new Date().toISOString(), panjang: t.length, awal: t.slice(0, 40), akhir: t.slice(-20), mod4: t.length % 4,
          karakterAneh: (t.match(/[^A-Za-z0-9+\/=]/g) || []).slice(0, 8), tumpukan: String(new Error().stack || '').split('\n').slice(2, 7).join(' | ') };
        log.push(rec); if (log.length > 20) log.shift();
        if (window.console && console.warn) console.warn('[Pustaka] atob() gagal — sumber data Base64 tidak valid:', rec);
        try { localStorage.setItem('prm-atob-log', JSON.stringify(log)); } catch (e) { }
      } catch (e) { }
      throw e1;
    }
  }
  atobAman.__prm = true;
  window.atob = atobAman;
})();
