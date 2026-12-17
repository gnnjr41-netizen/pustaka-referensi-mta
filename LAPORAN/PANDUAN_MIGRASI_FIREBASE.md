# Panduan Migrasi Supabase → Firebase (paket gratis Spark)

Cabang: `firebase-migrasi`. Situs produksi (`main`) tidak diubah sampai semua langkah di bawah lulus.

## Pembagian tugas data
| Data | Tempat baru | Catatan |
|---|---|---|
| Arsip CHM 1.354 brosur, Al-Qur'an, tafsir, hadis | tetap di GitHub (`data/`) | tidak disentuh |
| 4 PDF bawaan (`data/pdf/*.pdf`, `pdf_seed.js`) | tetap di GitHub | hash SHA-256 sudah dicatat sebelum perubahan |
| 147 brosur online: data + teks per halaman | Firebase Firestore | 1 dokumen per brosur + 1 dokumen indeks `meta/indeks` |
| 147 file PDF online (±44,5 MB) | GitHub, folder `data/pdf/<tahun>/` | nama file sama dengan `storage_path` di Supabase |
| Login admin | Firebase Authentication (email + password) | akun admin dibuat manual di Firebase Console |
| Supabase | **tetap dipertahankan sebagai cadangan** | hanya dibaca, tidak diubah atau dihapus |

## Hasil audit Supabase (17 Des 2026)
- 147 brosur aktif, 1.475 halaman teks, 147 riwayat unggah, 1 admin (`gnnjr41@gmail.com`).
- 147 file di bucket `brosur-pdf`, 46.610.393 byte, sama persis dengan jumlah `ukuran` di database.
- Tidak ada SHA-256 ganda, tidak ada nama file ganda, tidak ada brosur tanpa file, tidak ada file yatim.
- Jumlah halaman di tabel `brosur` cocok dengan jumlah baris di `brosur_halaman` untuk semua brosur.
- Tidak ada yang tumpang tindih dengan 4 PDF di GitHub (nama dan SHA-256 berbeda). Total 147 + 4 = 151.
- Total teks sekitar 2 MB, jauh di bawah batas Firestore.

## Langkah pemasangan (urut)
1. **Buat proyek Firebase** `pustaka-referensi-mta` (paket Spark, tanpa kartu). Aktifkan **Authentication → Email/Password** dan **Firestore Database** (mode produksi).
2. **Pasang aturan**: tempel isi `firebase/firestore.rules` di Firestore → Rules → Publish.
3. **Buat akun admin**: Authentication → Users → Add user (email admin + password yang Anda tentukan sendiri). Salin UID-nya.
4. **Daftarkan admin**: Firestore → Start collection `admins` → Document ID = UID tadi → field `email` (string). Tanpa dokumen ini akun tidak bisa mengubah data.
5. **Daftarkan web app**: Project settings → Your apps → Web (`</>`) → salin `firebaseConfig`.
6. **Uji di cabang**: buka situs cabang, Pengelolaan → tempel `firebaseConfig` → Uji & sambungkan → Masuk sebagai admin.
7. **Salin data**: panel admin → **Salin data dari Supabase ke Firebase**. Alat ini berhenti tanpa menulis apa pun bila jumlah halaman di sumber tidak cocok, dan melaporkan COCOK / TIDAK COCOK di akhir (jumlah brosur, halaman, total byte PDF, jumlah indeks).
8. **Pindahkan 147 PDF** dari arsip *Storage objects* ke `data/pdf/<tahun>/` (nama file apa adanya). Lalu cek bahwa setiap brosur bisa dibuka lewat tombol "PDF asli".
9. **Isi `config.js`** dengan `firebaseConfig` (tombol "Unduh config.js" di panel), Commit, Push ke cabang.
10. Setelah semua lulus dan Anda menyetujui: gabungkan cabang ke `main`.

## Cara unggah brosur baru (setelah migrasi)
1. Admin masuk, pilih PDF. Situs membaca teksnya dan menyimpannya ke Firestore: brosur **langsung bisa dicari** di semua perangkat.
2. Kartu hasil menampilkan nama file dan folder tujuan. Tekan **Unduh PDF dengan nama yang benar**, lalu unggah ke GitHub (Add file → Upload files → Commit), atau kirim ke asisten.
3. Sekitar 1–2 menit kemudian situs GitHub Pages memperbarui diri dan tombol "PDF asli" aktif.
4. Menghapus brosur menghapus data dan teksnya di Firestore. File PDF di GitHub **tidak** ikut terhapus (hapus manual bila perlu).

## Batas paket gratis dan antisipasinya
- Firestore Spark: 1 GiB data, 50.000 baca/hari, 20.000 tulis/hari. Sinkronisasi hanya membaca 1 dokumen indeks, lalu hanya dokumen yang berubah. Pengunjung baru membaca ±147 dokumen sekali, lalu disimpan di perangkat.
- Satu dokumen brosur maksimal sekitar 900 KB teks (batas Firestore 1 MiB). Brosur normal hanya belasan KB.
- Firestore tidak menerima array bersarang, jadi teks per halaman disimpan sebagai JSON string (`halaman_json`).
- Firebase Storage **tidak dipakai** karena wajib paket Blaze.
- Kuota habis → situs tetap bisa dicari dari salinan di perangkat; hanya penambahan data baru yang tertunda sampai kuota diperbarui.

## Yang belum diuji
- Aturan `firebase/firestore.rules` belum dijalankan terhadap emulator Firestore (jaringan workspace tidak mengizinkan unduhan emulator). Uji setelah proyek ada: pengunjung tanpa login hanya bisa membaca; akun bukan admin tidak bisa menulis.
- Koneksi nyata ke Firestore dan Authentication baru bisa diuji setelah proyek Firebase dibuat.
