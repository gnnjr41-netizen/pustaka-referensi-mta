/* Unduh bahan kajian (PRME): PDF (lewat cetak browser), Word (.docx), PowerPoint (.pptx).
   Isi hanya kutipan yang diberikan; teks panjang dibagi ke beberapa slide, tidak dipotong.
   Pustaka: PptxGenJS 4.0.1 dan docx 9.5.1 (lisensi MIT), dimuat saat tombol ditekan. */
(function (root) {
  'use strict';
  const NOTE = 'Disusun dari Pustaka Referensi MTA. Hanya kutipan sumber, bukan fatwa. Periksa sumber asli sebelum disampaikan.';
  const nama = (j, ext) => 'Bahan Kajian ' + (String(j).replace(/[^\p{L}\p{N} _-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'MTA') + '.' + ext;
  const bersih = s => String(s || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const isArab = s => (s.match(/[؀-ۿ]/g) || []).length > s.replace(/\s/g, '').length / 2;
  function muat(src, ok) {
    if (ok()) return Promise.resolve();
    return new Promise((res, rej) => { const e = document.createElement('script'); e.src = src; e.onload = res; e.onerror = () => { e.remove(); rej(new Error('Pustaka unduhan gagal dimuat. Periksa sambungan internet.')); }; document.head.appendChild(e); });
  }
  function potong(text, max) { // bagi per kata, tanpa membuang apa pun
    const out = []; let cur = '';
    for (const w of bersih(text).split(/\s+/).filter(Boolean)) { if (cur && cur.length + w.length + 1 > max) { out.push(cur); cur = w; } else cur += (cur ? ' ' : '') + w; }
    if (cur) out.push(cur); return out;
  }
  async function pptx(judul, items) {
    await muat('data/lib/pptxgen.bundle.js', () => !!root.PptxGenJS);
    const p = new root.PptxGenJS(); p.layout = 'LAYOUT_WIDE'; const HIJAU = '0F6B50';
    let s = p.addSlide(); s.background = { color: HIJAU };
    s.addText(bersih(judul), { x: .7, y: 2, w: 12, h: 2, fontSize: 40, bold: true, color: 'FFFFFF', align: 'center', fit: 'shrink' });
    s.addText('Bahan Kajian · Pustaka Referensi MTA', { x: .7, y: 4.3, w: 12, h: .6, fontSize: 18, color: 'FFFFFF', align: 'center' });
    for (const it of items) {
      const parts = [];
      for (const t of potong(it.arab, 300)) parts.push([t, true]);
      for (const t of potong(it.teks, 420)) parts.push([t, isArab(t)]);
      parts.forEach(([t, ar], k) => {
        const sl = p.addSlide();
        sl.addText(bersih(it.judul) + (parts.length > 1 ? '  (' + (k + 1) + '/' + parts.length + ')' : ''), { x: .5, y: .25, w: 12.3, h: .8, fontSize: 22, bold: true, color: HIJAU, fit: 'shrink' });
        sl.addText(t, { x: .6, y: 1.3, w: 12.1, h: 5, fontSize: ar ? 30 : 26, align: ar ? 'right' : 'left', rtlMode: ar, lang: ar ? 'ar-SA' : 'id-ID', valign: 'middle', fit: 'shrink', color: '1A1A1A' });
        sl.addText(bersih(it.sumber), { x: .5, y: 6.6, w: 12.3, h: .6, fontSize: 11, color: '666666', fit: 'shrink' });
      });
    }
    s = p.addSlide(); s.addText(NOTE, { x: 1, y: 2.5, w: 11.3, h: 2.5, fontSize: 22, align: 'center' });
    await p.writeFile({ fileName: nama(judul, 'pptx') });
  }
  async function docx(judul, items) {
    await muat('data/lib/docx.iife.js', () => !!root.docx);
    const D = root.docx; const ch = [new D.Paragraph({ heading: D.HeadingLevel.TITLE, text: bersih(judul) }), new D.Paragraph({ children: [new D.TextRun({ text: NOTE, italics: true })] })];
    const para = (t, ar) => new D.Paragraph({ bidirectional: ar, alignment: ar ? D.AlignmentType.START : D.AlignmentType.JUSTIFIED, spacing: { after: 160 }, children: [new D.TextRun({ text: t, rightToLeft: ar, size: ar ? 32 : 24, sizeComplexScript: ar ? 32 : 24 })] });
    let bag = '';
    for (const it of items) {
      if (it.bagian !== bag) { bag = it.bagian; ch.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, text: bag })); }
      ch.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, text: bersih(it.judul) }));
      for (const [text] of [[it.arab], [it.teks]]) for (const t of bersih(text).split(/\n+/).filter(x => x.trim())) ch.push(para(t, isArab(t)));
      ch.push(new D.Paragraph({ children: [new D.TextRun({ text: 'Sumber: ' + bersih(it.sumber), size: 18, color: '666666' })] }));
    }
    const blob = await D.Packer.toBlob(new D.Document({ sections: [{ children: ch }] }));
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama(judul, 'docx'); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function pdf(judul, items) {
    const esc = s => bersih(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let box = document.getElementById('cetakBox'); if (box) box.remove();
    box = document.createElement('div'); box.id = 'cetakBox';
    box.innerHTML = '<h1>' + esc(judul) + '</h1><p><i>' + NOTE + '</i></p>' + items.map(it => '<section><h3>' + esc(it.judul) + '</h3>' + (it.arab ? '<p class="car" dir="rtl" lang="ar">' + esc(it.arab) + '</p>' : '') + bersih(it.teks).split(/\n+/).map(t => '<p' + (isArab(t) ? ' class="car" dir="rtl"' : '') + '>' + esc(t) + '</p>').join('') + '<small>Sumber: ' + esc(it.sumber) + '</small></section>').join('');
    document.body.appendChild(box); document.body.classList.add('cetak-ekspor');
    const lama = document.title; document.title = nama(judul, 'pdf').slice(0, -4);
    const off = () => { document.body.classList.remove('cetak-ekspor'); document.title = lama; box.remove(); root.removeEventListener('afterprint', off); };
    root.addEventListener('afterprint', off); setTimeout(() => root.print(), 100);
  }
  root.PRME = { pdf, docx, pptx };
})(window);
