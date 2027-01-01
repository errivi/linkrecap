// Lee un libro de Excel (.xlsx o .xls antiguo) en el navegador, sin librerías y sin enviar nada.
// leerLibro(Uint8Array) -> [{nombre, filas: [[celda, …], …]}]; cada celda es texto o número.
(() => {
const col = s => [...s].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;
// Topes: el Excel de LinkedIn es pequeño. Un archivo manipulado no puede agotar la memoria ni colgar la pestaña
const MAX_ARCHIVO = 20e6, MAX_XML = 60e6, MAX_FILAS = 2e4, MAX_COLS = 256, MAX_CELDAS = 1e6;
const grande = () => new Error('Archivo demasiado grande');
const poner = (filas, r, c, v) => { if (!(r >= 0 && r < MAX_FILAS && c >= 0 && c < MAX_COLS)) return; (filas[r] = filas[r] || [])[c] = v; };
const limpiar = filas => Array.from(filas, f => Array.from(f || [], v => v === undefined ? '' : v));

/* ---------- .xlsx: un ZIP con XML dentro ---------- */
async function descomprime(raw, queda) {
  const l = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), partes = []; let n = 0;
  for (;;) { const {done, value} = await l.read(); if (done) break; n += value.length; if (n > queda) { l.cancel().catch(() => {}); throw grande(); } partes.push(value); }
  const o = new Uint8Array(n); let p = 0; for (const x of partes) { o.set(x, p); p += x.length; } return o;
}
// Trozos entre una etiqueta y su cierre, en tiempo lineal aunque falten cierres
const entre = (x, abre, cierra) => x.split(abre).slice(1).map(t => t.split(cierra, 1)[0]);
async function xlsx(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), F = Object.create(null), td = new TextDecoder();
  let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('ZIP incompleto');
  let p = v.getUint32(e + 16, true), queda = MAX_XML;
  for (let n = v.getUint16(e + 10, true); n--;) {
    const met = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), l = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true), nombre = td.decode(b.subarray(p + 46, p + 46 + l));
    if (/\.(xml|rels)$/.test(nombre)) {
      const s = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), raw = b.slice(s, s + tam);
      const x = met ? await descomprime(raw, queda) : raw; queda -= x.length; if (queda < 0) throw grande();
      F[nombre] = td.decode(x);
    }
    p += 46 + l + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const ent = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, x) => x[0] === '#' ? String.fromCodePoint(x[1] === 'x' ? parseInt(x.slice(2), 16) : +x.slice(1)) : ({amp: '&', lt: '<', gt: '>', quot: '"', apos: "'"}[x] || m));
  const textos = x => [...x.matchAll(/<t(?:\s[^<>]*)?>([^<]*)<\/t>/g)].map(m => ent(m[1])).join('');
  const S = entre(F['xl/sharedStrings.xml'] || '', '<si>', '</si>').map(textos);
  const rel = Object.fromEntries([...(F['xl/_rels/workbook.xml.rels'] || '').matchAll(/<Relationship\s[^<>]*>/g)].map(m => [/\bId="([^"]*)/.exec(m[0])[1], /Target="([^"]*)/.exec(m[0])[1]]));
  return [...(F['xl/workbook.xml'] || '').matchAll(/<sheet\s[^<>]*>/g)].map(m => {
    const t = rel[/r:id="([^"]*)/.exec(m[0])[1]] || '', x = F[t[0] === '/' ? t.slice(1) : 'xl/' + t] || '', filas = [];
    let n = 0;
    for (const trozo of entre(x, /<c(?=\s)/, '</c>')) {
      const i = trozo.indexOf('>'); if (i < 0) continue; if (++n > MAX_CELDAS) throw grande();
      const c = [0, trozo.slice(0, i), trozo[i - 1] === '/' ? '' : trozo.slice(i + 1)];
      const r = /\br="([A-Z]+)(\d+)"/.exec(c[1]), t = (/\bt="(\w+)"/.exec(c[1]) || [])[1], val = (/<v(?:\s[^<>]*)?>([^<]*)/.exec(c[2] || '') || [])[1];
      if (r) poner(filas, r[2] - 1, col(r[1]), t === 's' ? S[val] : t === 'inlineStr' ? textos(c[2]) : val === undefined ? '' : t === 'str' ? ent(val) : +val);
    }
    return {nombre: ent(/\bname="([^"]*)/.exec(m[0])[1]), filas: limpiar(filas)};
  });
}

/* ---------- .xls: contenedor OLE con registros BIFF8 ---------- */
function flujo(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), S = 1 << v.getUint16(30, true), M = 1 << v.getUint16(32, true), pos = s => (s + 1) * S, FIN = 0xFFFFFFFA;
  const fat = [], difat = []; for (let i = 0; i < 109; i++) difat.push(v.getUint32(76 + i * 4, true));
  for (let s = v.getUint32(68, true), k = 0; s < FIN && k < 1e4; k++) { for (let i = 0; i < S / 4 - 1; i++) difat.push(v.getUint32(pos(s) + i * 4, true)); s = v.getUint32(pos(s) + S - 4, true); }
  for (const s of difat) if (s < FIN) for (let i = 0; i < S / 4; i++) fat.push(v.getUint32(pos(s) + i * 4, true));
  const cadena = (s, T, de) => { const r = []; for (let k = 0; s < FIN && k <= T.length; k++) { r.push(de(s)); s = T[s]; } const o = new Uint8Array(r.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of r) { o.set(x, p); p += x.length; } return o; };
  const sec = s => b.subarray(pos(s), pos(s) + S), dir = cadena(v.getUint32(48, true), fat, sec), d = new DataView(dir.buffer), ent = [];
  for (let p = 0; p + 128 <= dir.length; p += 128) ent.push({n: new TextDecoder('utf-16le').decode(dir.subarray(p, p + Math.max(0, d.getUint16(p + 64, true) - 2))), s: d.getUint32(p + 116, true), t: d.getUint32(p + 120, true)});
  const w = ent.find(x => x.n === 'Workbook' || x.n === 'Book'); if (!w) throw new Error('Sin libro dentro');
  if (w.t >= v.getUint32(56, true)) return cadena(w.s, fat, sec).slice(0, w.t);
  const mf = cadena(v.getUint32(60, true), fat, sec), mv = new DataView(mf.buffer), mfat = Array.from({length: mf.length / 4}, (_, i) => mv.getUint32(i * 4, true)), mini = cadena(ent[0].s, fat, sec);
  return cadena(w.s, mfat, s => mini.subarray(s * M, s * M + M)).slice(0, w.t);
}
function xls(b) {
  const w = flujo(b), v = new DataView(w.buffer), R = [];
  for (let p = 0; p + 4 <= w.length;) { const t = v.getUint16(p, true), l = v.getUint16(p + 2, true); R.push({t, p: p + 4, l}); p += 4 + l; }
  // Tabla de textos: puede partirse en registros CONTINUE, incluso a mitad de palabra
  const S = [], i0 = R.findIndex(r => r.t === 0xFC);
  if (i0 >= 0) {
    const seg = [R[i0]]; for (let i = i0 + 1; R[i] && R[i].t === 0x3C; i++) seg.push(R[i]);
    let k = 0, p = seg[0].p + 8; const total = v.getUint32(seg[0].p + 4, true), fin = () => seg[k].p + seg[k].l;
    const avanza = () => { if (p >= fin() && k + 1 < seg.length) { p = seg[++k].p; return true; } return false; };
    const by = () => { avanza(); return w[p++]; }, u16 = () => by() | by() << 8, u32 = () => u16() + u16() * 65536;
    for (let n = 0; n < total && (p < fin() || k + 1 < seg.length); n++) {
      const largo = u16(); let fl = by(); const rt = fl & 8 ? u16() : 0, ext = fl & 4 ? u32() : 0; let s = '';
      for (let i = 0; i < largo && (p < fin() || k + 1 < seg.length); i++) { if (avanza()) fl = w[p++]; if (fl & 1) { s += String.fromCharCode(v.getUint16(p, true)); p += 2; } else s += String.fromCharCode(w[p++]); }
      for (let i = 0; i < rt * 4 + ext && (p < fin() || k + 1 < seg.length); i++) by();
      S.push(s);
    }
  }
  const texto = (p, n, fl) => fl & 1 ? new TextDecoder('utf-16le').decode(w.subarray(p, p + n * 2)) : String.fromCharCode(...w.subarray(p, p + n));
  const rk = p => { const x = v.getInt32(p, true); let n; if (x & 2) n = x >> 2; else { const d = new DataView(new ArrayBuffer(8)); d.setInt32(4, x & ~3, true); n = d.getFloat64(0, true); } return x & 1 ? n / 100 : n; };
  return R.filter(r => r.t === 0x85).map(h => {
    const ini = v.getUint32(h.p, true), filas = []; let i = R.findIndex(r => r.p - 4 === ini), hondo = 0;
    for (; i >= 0 && i < R.length; i++) {
      const {t, p, l} = R[i], r = l >= 4 ? v.getUint16(p, true) : 0, c = l >= 4 ? v.getUint16(p + 2, true) : 0;
      if (t === 0x809) hondo++; else if (t === 0x0A) { if (!--hondo) break; } else if (hondo !== 1) continue;
      else if (t === 0xFD) poner(filas, r, c, S[v.getUint32(p + 6, true)] ?? '');
      else if (t === 0x203) poner(filas, r, c, v.getFloat64(p + 6, true));
      else if (t === 0x27E) poner(filas, r, c, rk(p + 6));
      else if (t === 0xBD) for (let j = 0; j < (l - 6) / 6 && c + j < MAX_COLS; j++) poner(filas, r, c + j, rk(p + 6 + j * 6));
      else if (t === 0x204) poner(filas, r, c, texto(p + 9, v.getUint16(p + 6, true), w[p + 8]));
      else if (t === 0x06 && v.getUint16(p + 12, true) !== 0xFFFF) poner(filas, r, c, v.getFloat64(p + 6, true));
    }
    return {nombre: texto(h.p + 8, w[h.p + 6], w[h.p + 7]), filas: limpiar(filas)};
  });
}
globalThis.leerLibro = async b => {
  if (b.length > MAX_ARCHIVO) throw grande();
  if (b[0] === 0x50 && b[1] === 0x4B) return xlsx(b);
  if (b[0] === 0xD0 && b[1] === 0xCF) return xls(b);
  throw new Error('No es un Excel');
};
})();
