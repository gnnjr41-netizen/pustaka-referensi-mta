// Pustaka Referensi MTA — sambungan ke server online (Firebase, paket gratis Spark)
// Isi "firebase" dengan konfigurasi web app dari Firebase Console (Project settings → Your apps).
// Nilai ini PUBLIK dan memang aman dipasang di website; keamanan diatur oleh aturan Firestore (folder firebase/).
// "legacySupabase" hanya dipakai alat migrasi sekali jalan (membaca saja). Hapus setelah migrasi selesai dan terverifikasi.
window.PRM_CONFIG = {
  firebase: {},
  legacySupabase: {
    url: "https://htxjbmtzarzrosymbtww.supabase.co",
    key: "sb_publishable_G5ixfyGqL21AxkngnZWPGQ_KUDyBoqn"
  }
};
