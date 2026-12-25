import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { parseTable, parseVamas, readSpectrumFile, cleanSeries, SpectrumReadError } from '../src/lib/spectrum-io.ts';
const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('\n');
const enc = (s) => new TextEncoder().encode(s).buffer;

test('reads tab, comma, semicolon and space separated files with headers', () => {
  for (const sep of ['\t', ',', ';', '   ']) {
    const t = parseTable(`Region: C1s\nBinding Energy${sep}Counts\neV${sep}cps\n` + rows(20, (i) => `${280 + i * 0.1}${sep}${1000 + i}`));
    assert.equal(t.x.length, 20, sep); assert.equal(t.columns.length, 1); assert.equal(t.columns[0].y[19], 1019);
  }
});
test('decimal comma is not confused with comma separation', () => {
  const eu = parseTable(rows(10, (i) => `284,${i};1200,5`));
  assert.equal(eu.x[3], 284.3); assert.equal(eu.columns[0].y[0], 1200.5);
  const eu2 = parseTable(rows(10, (i) => `284,${i}\t1200`));
  assert.equal(eu2.x[3], 284.3);
  const csv = parseTable(rows(10, (i) => `${200 + i},${i}`));
  assert.equal(csv.x[3], 203); assert.equal(csv.columns[0].y[3], 3);
});
test('keeps several samples and their names; blanks become NaN', () => {
  const t = parseTable('Wavelength\tTiO2\tZnO\n' + rows(12, (i) => `${300 + i}\t0.${i + 10}\t${i === 4 ? '' : '0.5'}`));
  assert.deepEqual(t.columns.map((c) => c.name), ['TiO2', 'ZnO']);
  assert.ok(Number.isNaN(t.columns[1].y[4]));
});
test('Avantage-style sheet: long header, blank second column, offset start', () => {
  const t = parseTable(['Title\tC1s Scan', 'Pass Energy\t20', 'Binding Energy (E)\t\tCounts / s\tBackgnd.', 'eV\t\t(Residuals × 2)\t', ...Array.from({ length: 30 }, (_, i) => `${298 - i * 0.1}\t\t${900 + i}\t${800 + i}`)].join('\n'));
  assert.equal(t.x.length, 30); assert.equal(t.columns.length, 2); assert.equal(t.columns[0].y[0], 900);
});
test('picks the longest data block and rejects files without a spectrum', () => {
  const t = parseTable(rows(6, (i) => `${i} 1`) + '\nsecond scan\n' + rows(50, (i) => `${i + 100} 2`));
  assert.equal(t.x.length, 50);
  assert.throws(() => parseTable('hello\nworld'), SpectrumReadError);
  assert.throws(() => parseTable(''), SpectrumReadError);
});
test('cleanSeries sorts and averages repeated x', () => {
  assert.deepEqual(cleanSeries([3, 1, 2, 2, NaN], [30, 10, 20, 40, 5]), { x: [1, 2, 3], y: [10, 30, 30] });
});

function vamas({ nCorr = 1, label = 'kinetic energy', start = 1190, step = 0.5, scan = 'REGULAR' } = {}) {
  const y = [10, 20, 30, 40, 30, 20];
  const block = ['C1s block', 'Sample A', 2026, 1, 2, 3, 4, 5, 0, 1, 'a comment', 'XPS', 'Al', 1486.6, 100, 1, 1, 0, 0, 'FAT', 20, 1, 4.5, 0, 1, 1, 0, 0, 'C', '1s', -1, label, 'eV', start, step, nCorr, ...(nCorr === 2 ? ['Intensity', 'd', 'Transmission', 'd'] : ['Intensity', 'd']), 'pulse counting', 0.1, 1, 0, 0, 0, 0, 1, 'extra', 'd', 5, y.length * nCorr, ...(nCorr === 2 ? [10, 40, 1, 1] : [10, 40]), ...(nCorr === 2 ? y.flatMap((v) => [v, 1]) : y)];
  return ['VAMAS Surface Chemical Analysis Standard Data Transfer Format 1988 May 4', 'inst', 'model', 'op', 'exp', 1, 'comment', 'NORM', scan, 1, 0, 0, 0, 0, 0, 2, ...block, ...block, 'end of experiment'].join('\r\n');
}
test('VAMAS: converts kinetic to binding energy, reads every block and skips transmission', () => {
  for (const nCorr of [1, 2]) {
    const r = parseVamas(vamas({ nCorr }));
    assert.equal(r.length, 2); assert.equal(r[0].name, 'C 1s · Sample A');
    assert.ok(Math.abs(r[0].x[0] - 296.6) < 1e-9 && Math.abs(r[0].x[1] - 296.1) < 1e-9);
    assert.deepEqual(r[0].columns[0].y, [10, 20, 30, 40, 30, 20]);
  }
  assert.equal(parseVamas(vamas({ label: 'binding energy', start: 290 }))[0].x[0], 290);
});
test('VAMAS: unsupported or truncated files fail instead of guessing', () => {
  assert.throws(() => parseVamas(vamas({ scan: 'IRREGULAR' })), (e) => e.issue === 'vamas-mode');
  assert.throws(() => parseVamas(vamas().split('\r\n').slice(0, 60).join('\r\n')), (e) => e.issue === 'vamas');
});

function zip(files) {
  const parts = [], central = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = Buffer.from(name), raw = Buffer.from(text), data = deflateRawSync(raw);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    parts.push(h, n, data); central.push(c, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(central), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(files).length, 10); e.writeUInt32LE(dir.length, 12); e.writeUInt32LE(at, 16);
  const all = Buffer.concat([...parts, dir, e]);
  return all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
}
test('xlsx: reads each sheet with data, shared strings and skipped cells', async () => {
  const cell = (r, v) => `<c r="${r}"><v>${v}</v></c>`;
  const data = Array.from({ length: 10 }, (_, i) => `<row r="${i + 2}">${cell(`A${i + 2}`, 290 - i)}${cell(`C${i + 2}`, 100 + i)}</row>`).join('');
  const buf = zip({
    'xl/workbook.xml': '<workbook><sheets><sheet name="Titles" sheetId="1" r:id="rId1"/><sheet name="C1s &amp; more" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Target="/xl/worksheets/sheet2.xml" Id="rId2"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><t>Binding Energy</t></si><si><r><t>Coun</t></r><r><t>ts</t></r></si></sst>',
    'xl/worksheets/sheet1.xml': '<sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row></sheetData>',
    'xl/worksheets/sheet2.xml': `<sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row>${data}</sheetData>`,
  });
  const r = await readSpectrumFile('a.xlsx', buf);
  assert.equal(r.length, 1); assert.equal(r[0].name, 'C1s & more'); assert.equal(r[0].axis, 'binding');
  assert.equal(r[0].columns[0].name, 'Counts'); assert.equal(r[0].columns[0].y[9], 109);
});
test('text files keep their name and axis; binary and old Excel are refused', async () => {
  const r = await readSpectrumFile('My scan.txt', enc('Kinetic Energy\tcounts\n' + rows(8, (i) => `${1200 + i}\t5`)));
  assert.equal(r[0].name, 'My scan'); assert.equal(r[0].axis, 'kinetic');
  await assert.rejects(readSpectrumFile('a.spe', new Uint8Array([1, 0, 2, 0, 3]).buffer), (e) => e.issue === 'binary');
  await assert.rejects(readSpectrumFile('a.xls', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0]).buffer), (e) => e.issue === 'old-excel');
});
