// Alat migrasi SEKALI JALAN: menyalin brosur + teks per halaman dari Supabase ke Firestore.
// Aman: hanya MEMBACA dari Supabase (permintaan GET dengan kunci publik). Tidak ada yang diubah atau dihapus di sana.
// Dijalankan dari panel Admin oleh akun admin yang sudah masuk.
window.PRM_MIG = (function () {
  async function getAll(base, key, path, pageSize) {
    const out = [];
    for (let from = 0; ; from += pageSize) {
      const r = await fetch(base + '/rest/v1/' + path + '&limit=' + pageSize + '&offset=' + from, { headers: { apikey: key, Authorization: 'Bearer ' + key } });
      if (!r.ok) throw new Error('Supabase menjawab ' + r.status + ' untuk ' + path.split('?')[0] + '. ' + (await r.text()).slice(0, 160));
      const part = await r.json(); out.push(...part);
      if (part.length < pageSize) break;
    }
    return out;
  }
  async function run(store, legacy, log) {
    const base = String(legacy.url || '').replace(/\/+$/, ''), key = legacy.key;
    if (!base || !key) throw new Error('Konfigurasi Supabase lama tidak ditemukan di config.js (legacySupabase).');
    log('Membaca daftar brosur dari Supabase…');
    const rows = await getAll(base, key, 'brosur?select=*&order=id', 1000);
    log('Membaca teks per halaman dari Supabase…');
    const pg = await getAll(base, key, 'brosur_halaman?select=doc_id,halaman,blocks&order=doc_id,halaman', 1000);
    const by = new Map(); for (const p of pg) { if (!by.has(p.doc_id)) by.set(p.doc_id, []); by.get(p.doc_id).push({ halaman: p.halaman, blocks: p.blocks || [] }); }
    const src = { docs: rows.length, pages: pg.length, pdf_bytes: rows.reduce((s, r) => s + (+r.ukuran || 0), 0) };
    log('Sumber: ' + src.docs + ' brosur · ' + src.pages + ' halaman · ' + src.pdf_bytes + ' byte PDF.');
    const bad = rows.filter(r => (by.get(r.id) || []).length !== r.jumlah_halaman);
    if (bad.length) throw new Error(bad.length + ' brosur jumlah halamannya tidak cocok di sumber (contoh: ' + bad[0].id + '). Migrasi dihentikan, tidak ada yang ditulis.');
    log('Menulis ke Firestore…');
    const items = rows.map(r => ({ row: r, pages: by.get(r.id) || [] }));
    const n = await store.importBrosur(items);
    log('Selesai menulis ' + n + ' brosur. Memeriksa hasil…');
    const res = await store.audit();
    const ok = res.docs === src.docs && res.pages === src.pages && res.pdf_bytes === src.pdf_bytes && res.halaman_tak_cocok === 0 && res.meta === src.docs && res.sha_unik === rows.filter(r => r.sha256).length;
    return { src, res, ok };
  }
  return { run };
})();
