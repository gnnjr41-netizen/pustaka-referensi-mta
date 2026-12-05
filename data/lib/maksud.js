/* Pahami Maksud (PRMX): bahasa sehari-hari -> tema yang dicari. Tanpa AI, tanpa internet.
   MENAMBAH TEMA: salin satu baris T(...), isinya berurutan:
     judul, arti singkat, kata pencarian, ayat kunci "surat:ayat", lalu pola kalimat.
   Pola: '+' = semua bagian harus ada, '|' = pilihan kata. Contoh: 'malas+shalat|sholat'
   Ayat kunci hanya penunjuk awal; periksa tafsirnya. Bukan fatwa. */
(function (root) {
  'use strict';
  const T = (judul, arti, cari, ayat, ...pola) => ({ judul, arti, cari, ayat: ayat.split(' '), pola });
  const SHALAT = 'shalat|salat|sholat|solat|sembahyang';
  const TEMA = [
    T('Ghibah (menggunjing)', 'Membicarakan keburukan orang lain di belakangnya.', 'menggunjing', '49:12', 'ghibah|gibah|gosip|gosipin|gunjing|menggunjing|rasani|rasan', 'ngomongin|omongin|membicarakan|bicarakan|cerita|menceritakan+jelek|jeleknya|kejelekan|keburukan|buruk|aib|orang'),
    T('Fitnah dan adu domba', 'Menyebarkan tuduhan atau kabar yang merusak hubungan orang.', 'fitnah', '49:6 68:11', 'fitnah|memfitnah|difitnah|namimah|hoaks|hoax', 'adu+domba', 'kabar|berita+bohong|palsu'),
    T('Menahan marah', 'Mengendalikan emosi dan memaafkan.', 'menahan marah', '3:134', 'marah|pemarah|emosian|ngamuk|amarah|emosi'),
    T('Ketenangan hati', 'Mencari ketenteraman saat gelisah.', 'ketenteraman hati', '13:28', 'tenang|tentram|tenteram|gelisah|galau|cemas|khawatir|stres|resah+hati|jiwa|pikiran|hidup|biar|supaya|cara', 'galau|gelisah|cemas|resah|stres'),
    T('Jangan putus asa', 'Berharap pada rahmat Allah saat terpuruk.', 'putus asa', '39:53 12:87', 'putus+asa|harapan', 'menyerah|terpuruk|hopeless'),
    T('Lalai atau malas shalat', 'Menunda, meremehkan, atau meninggalkan shalat.', 'lalai shalat', '107:4 107:5 4:142 19:59', 'malas|lalai|meninggalkan|tinggalkan|menunda|nunda|bolong|jarang|enggan+' + SHALAT, 'tidak shalat|tidak sholat|tidak salat|tidak solat'),
    T('Berbakti kepada orang tua', 'Kewajiban berbuat baik kepada ibu dan bapak, serta larangan durhaka.', 'berbakti kepada orang tua', '17:23 31:14', 'durhaka|melawan|bentak|membentak|kasar|berbakti+ortu|orangtua|tua|ibu|bapak|ayah|mama'),
    T('Utang piutang', 'Kewajiban membayar utang dan memberi kelonggaran.', 'utang', '2:280 2:282 4:11', 'utang|hutang|ngutang|berutang|berhutang|piutang'),
    T('Sombong', 'Merasa lebih tinggi dan meremehkan orang lain.', 'sombong', '31:18', 'sombong|angkuh|takabur|congkak|belagu'),
    T('Iri dan dengki', 'Tidak senang atas nikmat yang diterima orang lain.', 'dengki', '4:54 4:32', 'iri|dengki|hasad|hasud'),
    T("Riya' (pamer amal)", 'Beramal agar dilihat atau dipuji orang.', 'riya', '2:264 107:6', "riya|riya'|pamer", 'ingin|biar|supaya+dipuji'),
    T('Dusta dan kejujuran', 'Larangan berbohong dan perintah berkata benar.', 'dusta', '16:105 9:119', 'bohong|berbohong|dusta|berdusta|ngibul|jujur|kejujuran'),
    T('Riba', 'Tambahan yang diharamkan dalam pinjaman atau pertukaran.', 'riba', '2:275 2:278', 'riba|rentenir|renten', 'bunga+bank|pinjaman|pinjol'),
    T('Khamr dan judi', 'Larangan minuman memabukkan dan perjudian.', 'khamar judi', '5:90 5:91', 'judi|berjudi|judol|slot|taruhan|miras|mabuk|khamr|khamar|narkoba'),
    T('Mendekati zina', 'Larangan perbuatan yang mengantarkan kepada zina.', 'zina', '17:32 24:30', 'zina|berzina|pacaran|selingkuh|perselingkuhan'),
    T('Menutup aurat', 'Adab berpakaian dan menjaga pandangan.', 'aurat', '24:31 33:59', 'aurat|jilbab|hijab|kerudung', 'pakaian+ketat|terbuka'),
    T('Rezeki dan jalan keluar', 'Takwa, ikhtiar, dan tawakal ketika sempit.', 'rezeki', '65:2 65:3', 'rezeki|rejeki|rizki|nafkah+sempit|seret|susah|sulit|kurang', 'ekonomi+sulit|susah', 'rezeki|rejeki+seret|lancar'),
    T('Sabar menghadapi musibah', 'Sikap seorang mukmin saat diuji.', 'sabar musibah', '2:155 2:156 2:157', 'musibah|cobaan|ujian|tertimpa|bencana'),
    T('Taubat', 'Kembali kepada Allah setelah berbuat dosa.', 'taubat', '66:8 39:53', 'taubat|tobat|bertaubat|bertobat', 'banyak|hapus|menghapus|diampuni+dosa'),
    T('Sedekah dan sifat kikir', 'Anjuran berinfak dan celaan terhadap kikir.', 'sedekah', '2:261 47:38', 'sedekah|sodaqoh|shadaqah|infak|infaq|pelit|kikir|bakhil'),
    T('Syukur', 'Berterima kasih kepada Allah atas nikmat-Nya.', 'syukur', '14:7', 'syukur|bersyukur|kufur nikmat'),
    T('Ikhlas', 'Beramal hanya karena Allah.', 'ikhlas', '98:5', 'ikhlas|keikhlasan|lillahi'),
    T('Larangan memukul wajah istri', 'Hak istri antara lain tidak dipukul wajahnya dan tidak dicaci. Bila membahas QS 4:34, baca bersama tafsirnya.', 'memukul wajah istri', '4:19', 'pukul|memukul|memukuli|dipukul|tampar|menampar|ditampar|aniaya|menganiaya|menyakiti|kekerasan+istri|isteri', 'kdrt'),
    T('Ketaatan istri kepada suami', 'Kewajiban istri taat kepada suami dalam kebaikan, dengan hak yang seimbang.', 'istri taat suami', '4:34 2:228', 'taat|ketaatan|mentaati|menaati|patuh|nurut+istri|isteri+suami'),
    T('Kewajiban suami kepada istri', 'Nafkah dan pergaulan yang baik.', 'kewajiban suami terhadap istri', '4:19 65:7', 'kewajiban|tanggungjawab|tanggung+suami+istri|isteri', 'nafkah+istri|isteri'),
    T('Keharmonisan suami istri', 'Pergaulan yang baik dan cara menyelesaikan perselisihan.', 'suami istri', '30:21 4:19 4:35', 'suami|istri|isteri|rumah tangga|rumahtangga+bertengkar|ribut|cekcok|harmonis|rukun|masalah|konflik'),
    T('Mendidik anak', 'Tanggung jawab orang tua membina keluarga.', 'mendidik anak', '66:6 31:13', 'didik|mendidik|pendidikan|parenting|nasihat|menasihati+anak', 'anak+nakal|bandel'),
    T('Silaturahmi', 'Menjaga dan tidak memutus hubungan keluarga.', 'silaturahmi', '4:1 47:22', 'silaturahmi|silaturahim', 'putus|memutus+saudara|keluarga|hubungan'),
    T('Adab bertetangga', 'Berbuat baik kepada tetangga.', 'tetangga', '4:36', 'tetangga|bertetangga'),
    T('Korupsi dan amanah', 'Menjaga titipan dan tidak memakan harta secara batil.', 'amanah', '4:58 2:188', 'korupsi|koruptor|suap|sogok|menyogok|amanah|amanat'),
    T('Curang dalam jual beli', 'Larangan mengurangi takaran dan menipu.', 'curang timbangan', '83:1 83:2 83:3', 'curang|menipu|tipu|penipuan+dagang|jual|beli|timbangan|takaran|bisnis|usaha', 'mengurangi+timbangan|takaran'),
    T('Doa', 'Memohon kepada Allah dan janji pengabulan.', 'berdoa', '2:186 40:60', 'doa|berdoa+dikabulkan|terkabul|mustajab|belum'),
    T('Mengingat kematian', 'Setiap jiwa akan mati; bersiap dengan amal.', 'kematian', '3:185', 'kematian|ajal|sakaratul', 'ingat|mengingat|persiapan+mati'),
    T('Syirik dan perdukunan', 'Larangan menyekutukan Allah.', 'syirik', '4:48 31:13', 'syirik|dukun|paranormal|jimat|sihir|santet|pesugihan|ramalan|zodiak'),
    T('Boros', 'Larangan menghamburkan harta.', 'boros', '17:26 17:27', 'boros|pemborosan|mubazir|foya|berfoya|hambur'),
    T('Persatuan, jangan berpecah', 'Menjaga persaudaraan sesama mukmin.', 'persaudaraan', '3:103 49:10', 'persatuan|persaudaraan|ukhuwah|perpecahan|berpecah|bercerai berai'),
    T('Mengejek dan merundung', 'Larangan memperolok dan memberi gelar buruk.', 'memperolok', '49:11', 'mengejek|ejek|olok|mengolok|menghina|hina|bully|bullying|merundung|perundungan'),
    T('Menepati janji', 'Janji akan dimintai pertanggungjawaban.', 'menepati janji', '17:34', 'janji|ingkar janji')
  ];
  const SLANG = { gak: 'tidak', ga: 'tidak', nggak: 'tidak', enggak: 'tidak', ngga: 'tidak', tak: 'tidak', males: 'malas', mager: 'malas', pengen: 'ingin', gimana: 'bagaimana', gmn: 'bagaimana', ortu: 'ortu', org: 'orang', yg: 'yang', dgn: 'dengan', sm: 'sama', ngomongin: 'ngomongin' };
  const norm = s => String(s || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean).map(w => SLANG[w] || w);
  const strip = w => w.replace(/(nya|lah|kah|ku|mu)$/, '');
  /* null bila bukan kalimat sehari-hari: rujukan nomor, teks Arab, "frasa persis", -kata tetap dicari apa adanya */
  function detect(q) {
    q = String(q || '').trim();
    if (!q || q.length > 200 || /^(wa|wal\w*|inna\w*|qul|alhamdu\w*|bismi\w*|ya ayyuha|ar ?rij\w*|fabi\w*)\b/i.test(q) || /["؀-ۿ]|\d|(^|\s)-\w|\bhr\b/i.test(q)) return null;
    const w = norm(q); if (!w.length) return null;
    const set = new Set(w.concat(w.map(strip))); const text = ' ' + w.join(' ') + ' ';
    const has = alt => alt.includes(' ') ? text.includes(' ' + alt + ' ') : set.has(alt);
    let best = null, score = 0;
    for (const t of TEMA) for (const p of t.pola) {
      const parts = p.split('+');
      if (parts.every(part => part.split('|').some(has)) && parts.length > score) { best = t; score = parts.length; }
    }
    return best;
  }
  root.PRMX = { detect, TEMA };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PRMX;
})(typeof window !== 'undefined' ? window : globalThis);
