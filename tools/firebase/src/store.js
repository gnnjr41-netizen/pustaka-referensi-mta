// Pustaka Referensi MTA — penghubung Firebase (Auth + Firestore, paket gratis Spark).
// Bentuk data sengaja sama dengan versi Supabase supaya kode pencarian tidak berubah:
//   brosur/{id}      : nama_file, judul, tanggal, keterangan_tanggal, nomor, jumlah_halaman, ukuran,
//                      sha256, storage_path, status, diunggah_oleh, dibuat, diubah, halaman_json
//   meta/indeks      : { v: { [id]: diubah } }  -> sinkronisasi cukup membaca 1 dokumen ini
//   admins/{uid}     : daftar admin (diisi manual lewat Firebase Console)
//   upload_log/{auto}: riwayat unggah / ubah / hapus
// Catatan: Firestore melarang array bersarang, jadi teks per halaman disimpan sebagai JSON string (halaman_json).
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore, doc, getDoc, getDocs, collection, query, where, orderBy, limit,
  writeBatch, addDoc, deleteField, FieldPath
} from 'firebase/firestore';

const MAX_DOC_BYTES = 900000; // batas dokumen Firestore 1 MiB; sisakan ruang
const now = () => new Date().toISOString();
const who = u => (u ? { id: u.uid, email: u.email } : null);
const FIELDS = ['id', 'nama_file', 'judul', 'tanggal', 'keterangan_tanggal', 'nomor', 'jumlah_halaman', 'ukuran', 'sha256', 'storage_path', 'status', 'diunggah_oleh', 'dibuat', 'diubah'];

function rowOf(id, data) { const r = { id }; for (const k of FIELDS) if (k !== 'id' && data[k] !== undefined) r[k] = data[k]; return r; }
function pagesOf(id, data) {
  let arr = []; try { arr = JSON.parse(data.halaman_json || '[]'); } catch (e) { arr = []; }
  return arr.map(p => ({ doc_id: id, halaman: p.halaman, blocks: p.blocks || [] }));
}
function packPages(pages) {
  const s = JSON.stringify(pages.map(p => ({ halaman: p.halaman, blocks: p.blocks || [] })));
  if (new Blob([s]).size > MAX_DOC_BYTES) { const e = new Error('Teks brosur terlalu besar untuk satu dokumen (maks. sekitar 900 KB).'); e.code = 'prm/too-large'; throw e; }
  return s;
}
function dupError() { const e = new Error('duplicate key: brosur ini sudah ada'); e.code = 'prm/duplicate'; return e; }

export function create(cfg) {
  const name = 'prm';
  const app = getApps().some(a => a.name === name) ? getApp(name) : initializeApp(cfg, name);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const metaRef = doc(db, 'meta', 'indeks');
  const brosurRef = id => doc(db, 'brosur', id);

  return {
    app,
    auth: {
      async getSession() { await auth.authStateReady(); return { data: { session: auth.currentUser ? { user: who(auth.currentUser) } : null } }; },
      onAuthStateChange(cb) { return onAuthStateChanged(auth, u => cb('', u ? { user: who(u) } : null)); },
      async signInWithPassword({ email, password }) {
        try { const c = await signInWithEmailAndPassword(auth, email, password); return { data: { user: who(c.user) }, error: null }; }
        catch (e) { return { data: null, error: e }; }
      },
      signOut() { return signOut(auth); }
    },
    async isAdmin(uid) { const s = await getDoc(doc(db, 'admins', uid)); return s.exists(); },
    // 1 pembacaan: daftar id + waktu ubah semua brosur
    async listMeta() {
      const s = await getDoc(metaRef); const v = (s.exists() && s.data().v) || {};
      return Object.keys(v).sort().map(id => ({ id, diubah: v[id] }));
    },
    async fetchBrosur(ids) {
      const rows = [], pages = [];
      for (let i = 0; i < ids.length; i += 20) {
        const snaps = await Promise.all(ids.slice(i, i + 20).map(id => getDoc(brosurRef(id))));
        for (const s of snaps) if (s.exists()) { rows.push(rowOf(s.id, s.data())); pages.push(...pagesOf(s.id, s.data())); }
      }
      return { rows, pages };
    },
    async getRow(id) { const s = await getDoc(brosurRef(id)); return s.exists() ? rowOf(s.id, s.data()) : null; },
    async findBySha(hash) {
      const s = await getDocs(query(collection(db, 'brosur'), where('sha256', '==', hash), limit(1)));
      return s.empty ? null : rowOf(s.docs[0].id, s.docs[0].data());
    },
    async putBrosur(row, pages) {
      if ((await getDoc(brosurRef(row.id))).exists()) throw dupError();
      const t = now(); const full = Object.assign({}, row, { dibuat: t, diubah: t });
      const b = writeBatch(db);
      b.set(brosurRef(row.id), Object.assign({}, full, { halaman_json: packPages(pages) }));
      b.set(metaRef, { v: { [row.id]: t } }, { merge: true });
      await b.commit();
      return full;
    },
    async updateBrosur(id, upd) {
      const t = now(); const b = writeBatch(db);
      b.update(brosurRef(id), Object.assign({}, upd, { diubah: t }));
      b.set(metaRef, { v: { [id]: t } }, { merge: true });
      await b.commit();
    },
    async deleteBrosur(id) {
      const b = writeBatch(db);
      b.delete(brosurRef(id));
      b.update(metaRef, new FieldPath('v', id), deleteField());
      await b.commit();
    },
    async addLog(entry) { await addDoc(collection(db, 'upload_log'), Object.assign({ dibuat: now() }, entry)); },
    async getLogs(n) {
      const s = await getDocs(query(collection(db, 'upload_log'), orderBy('dibuat', 'desc'), limit(n || 30)));
      return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
    },
    // Dipakai alat migrasi sekali jalan (admin): menyalin brosur + teks apa adanya, termasuk dibuat/diubah asli.
    async importBrosur(items) {
      const idx = {};
      for (let i = 0; i < items.length; i += 20) {
        const b = writeBatch(db);
        for (const it of items.slice(i, i + 20)) {
          const r = rowOf(it.row.id, it.row);
          b.set(brosurRef(r.id), Object.assign({}, r, { halaman_json: packPages(it.pages) }));
          idx[r.id] = r.diubah;
        }
        await b.commit();
      }
      const m = writeBatch(db); m.set(metaRef, { v: idx }, { merge: true }); await m.commit();
      return Object.keys(idx).length;
    },
    // Pemeriksaan hasil migrasi: jumlah dokumen, halaman, dan total ukuran PDF di Firestore.
    async audit() {
      const s = await getDocs(collection(db, 'brosur')); let pages = 0, bytes = 0, bad = 0; const shas = new Set();
      s.forEach(d => { const x = d.data(); const p = pagesOf(d.id, x); pages += p.length; bytes += +x.ukuran || 0; if (p.length !== x.jumlah_halaman) bad++; if (x.sha256) shas.add(x.sha256); });
      const m = (await getDoc(metaRef)).data(); const metaN = m && m.v ? Object.keys(m.v).length : 0;
      return { docs: s.size, pages, pdf_bytes: bytes, halaman_tak_cocok: bad, sha_unik: shas.size, meta: metaN };
    }
  };
}
