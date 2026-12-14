// Construiește PDF-ul de pontaj. groups: [[nume, rows]], tot: rânduri totaluri, meta: {titlu, sub, G}
function buildPontajPdf(jsPDF, fontR, fontB, groups, tot, meta, ZI, dRo) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.addFileToVFS('dv.ttf', fontR); doc.addFont('dv.ttf', 'DV', 'normal');
  doc.addFileToVFS('dvb.ttf', fontB); doc.addFont('dvb.ttf', 'DV', 'bold');
  doc.setFont('DV', 'normal');
  const head = (t, s) => { doc.setFont('DV', 'bold'); doc.setFontSize(15); doc.text(t, 12, 14); doc.setFont('DV', 'normal'); doc.setFontSize(9); doc.setTextColor(90); doc.text(s, 12, 20); doc.setTextColor(0); };
  const st = { font: 'DV', fontSize: 8, cellPadding: 1.6, overflow: 'linebreak' };
  const hs = { fillColor: [30, 111, 217], textColor: [255, 255, 255], fontStyle: 'bold' };
  // întâi situația totală (totaluri + absențe), apoi detaliul pe fiecare șantier/firmă
  let pag = false; const nou = () => { if (pag) doc.addPage(); pag = true; };
  if (tot.length) { nou();
  head('Totaluri', meta.sub);
  doc.autoTable({
    startY: 24, styles: st, headStyles: hs, theme: 'grid',
    head: [meta.G === 'firma' ? ['Firmă', 'Muncitor', 'Șantier', 'Zile', 'Ore'] : ['Șantier', 'Muncitor', 'Firmă', 'Zile', 'Ore']],
    body: tot.filter(r => r.length).map(r => [r[0], r[1], r[2], r[3], String(r[4]).replace('.', ',')]),
    columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' } },
    didParseCell: d => { if (d.section === 'body' && (String(d.row.raw[0]).endsWith('— total') || String(d.row.raw[0]).startsWith('TOTAL'))) d.cell.styles.fontStyle = 'bold'; }
  }); }
  if (meta.absRows && meta.absRows.length) { // absențe: separat de ore
    nou(); head('Absențe', meta.sub);
    doc.autoTable({ startY: 24, styles: st, headStyles: hs, theme: 'grid', head: [['Muncitor', 'Firmă'].concat(meta.absHead)], body: meta.absSum,
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } } });
    doc.autoTable({ startY: doc.lastAutoTable.finalY + 8, styles: st, headStyles: hs, theme: 'grid',
      head: [['Data', 'Ziua', 'Muncitor', 'Firmă', 'Șantier', 'Motiv', 'Salvat de']], body: meta.absRows });
  }
  groups.forEach(([nume, rows], gi) => {
    nou();
    const sum = rows.reduce((t, r) => t + r.ore, 0);
    head((meta.G === 'firma' ? 'Firma: ' : 'Șantier: ') + nume, meta.sub + ' · ' + rows.length + ' zile-om · ' + (Math.round(sum * 100) / 100).toString().replace('.', ',') + ' ore');
    doc.autoTable({
      startY: 24, styles: st, headStyles: hs, theme: 'grid',
      head: [['Data', 'Ziua', 'Muncitor', 'Firmă', 'Șantier', 'Început', 'Sfârșit', 'Pauză', 'Ore', 'Observații', 'Salvat de']],
      body: rows.map(r => [dRo(r.data), ZI[new Date(r.data + 'T12:00').getDay()], r.nume, r.firma, r.santier, r.start, r.stop, r.pauza, String(r.ore).replace('.', ','), r.obs, r.sef]),
      foot: [['Total', '', '', '', '', '', '', '', (Math.round(sum * 100) / 100).toString().replace('.', ','), '', '']],
      footStyles: { fillColor: [23, 25, 29], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 7: { halign: 'right' }, 8: { halign: 'right' }, 9: { cellWidth: 55 } }
    });
  });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(120); doc.text(meta.titlu + ' · pagina ' + i + ' din ' + n, 12, 203); doc.setTextColor(0); }
  return doc;
}

// Tabele simple, câte o secțiune pe pagină (folosit la „Evidență pe om”). secs: [{t, sub, head, body}]
function buildTablesPdf(jsPDF, fontR, fontB, secs, titlu) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.addFileToVFS('dv.ttf', fontR); doc.addFont('dv.ttf', 'DV', 'normal');
  doc.addFileToVFS('dvb.ttf', fontB); doc.addFont('dvb.ttf', 'DV', 'bold');
  const st = { font: 'DV', fontSize: 8, cellPadding: 1.6, overflow: 'linebreak' };
  const hs = { fillColor: [30, 111, 217], textColor: [255, 255, 255], fontStyle: 'bold' };
  secs.filter(s => s.body.length).forEach((s, i) => {
    if (i) doc.addPage();
    doc.setFont('DV', 'bold'); doc.setFontSize(15); doc.text(s.t, 12, 14);
    doc.setFont('DV', 'normal'); doc.setFontSize(9); doc.setTextColor(90); doc.text(s.sub, 12, 20); doc.setTextColor(0);
    doc.autoTable({ startY: 24, styles: st, headStyles: hs, theme: 'grid', head: [s.head], body: s.body });
  });
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(120); doc.text(titlu + ' · pagina ' + i + ' din ' + n, 12, 203); doc.setTextColor(0); }
  return doc;
}
if (typeof module !== 'undefined') module.exports = { buildPontajPdf, buildTablesPdf };
