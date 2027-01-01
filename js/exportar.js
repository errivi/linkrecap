// Convierte las tarjetas en imágenes 1080x1350, en ZIP y en PDF, todo dentro del navegador.
(() => {
const W = 1080, H = 1350, cache = new Map();
// Las fuentes se incrustan: una imagen SVG no puede cargarlas de fuera. Cada estilo trae las suyas la primera vez que se descarga
const fuentes = id => {
  if (!cache.has(id)) cache.set(id, new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/fuentes/${id}.js`; s.onload = () => ok(FUENTES[id]); s.onerror = () => no(new Error('fuente')); document.head.append(s); }).catch(e => { cache.delete(id); throw e; }));
  return cache.get(id);
};
const espera = ms => new Promise(r => setTimeout(r, ms));
async function lienzo(id, html) {
  const T = PLANTILLAS[id], css = await fuentes(id), caja = document.createElement('div');
  caja.innerHTML = `<div class="c ${id}" style="width:${W}px;height:${H}px;position:relative;overflow:hidden;container-type:inline-size">${html}</div>`;
  const estilo = document.createElement('style'); estilo.textContent = `${css}\n*{box-sizing:border-box;min-width:0}\n${T.css}`; caja.prepend(estilo);
  // Un carácter de control o medio emoji en un título haría inválido el SVG y fallaría la descarga
  const x = new XMLSerializer().serializeToString(caja).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, ''), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${x}</foreignObject></svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  // Algunos navegadores pintan antes de tener listas las fuentes incrustadas: se dibuja hasta que dos pasadas coinciden
  let antes = '';
  for (let i = 0; i < 8; i++) { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0); const d = c.toDataURL('image/jpeg', .3); if (i > 1 && d === antes) break; antes = d; await espera(120); }
  return c;
}
const blob = (c, t, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('lienzo')), t, q));
const bytes = async b => new Uint8Array(await b.arrayBuffer()), txt = s => new TextEncoder().encode(s);

const CRC = Uint32Array.from({length: 256}, (_, n) => { for (let k = 8; k--;) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; });
const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
function zip(arch) { // sin comprimir: los PNG ya lo están
  const partes = [], indice = []; let pos = 0;
  for (const [nombre, b] of arch) {
    const n = txt(nombre), cab = new DataView(new ArrayBuffer(26)); [20, 0x800, 0, 0, 0x5C21].forEach((v, i) => cab.setUint16(i * 2, v, true));
    cab.setUint32(10, crc(b), true); cab.setUint32(14, b.length, true); cab.setUint32(18, b.length, true); cab.setUint16(22, n.length, true);
    const c = new Uint8Array(cab.buffer), fin = new DataView(new ArrayBuffer(14)); fin.setUint32(10, pos, true);
    partes.push(new Uint8Array([80, 75, 3, 4]), c, n, b); indice.push(new Uint8Array([80, 75, 1, 2, 20, 0]), c, new Uint8Array(fin.buffer).subarray(0, 14), n);
    pos += 30 + n.length + b.length;
  }
  const t = indice.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, arch.length, true); e.setUint16(10, arch.length, true); e.setUint32(12, t, true); e.setUint32(16, pos, true);
  return new Blob([...partes, ...indice, e.buffer], {type: 'application/zip'});
}
function pdf(jpgs) {
  const partes = [], ref = []; let pos = 0; const pon = x => { const b = typeof x === 'string' ? txt(x) : x; partes.push(b); pos += b.length; };
  const obj = (n, ...x) => { ref[n] = pos; pon(`${n} 0 obj\n`); x.forEach(pon); pon('\nendobj\n'); };
  pon('%PDF-1.4\n%\xe2\xe3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${jpgs.length}/Kids[${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  jpgs.forEach((b, i) => { const n = 3 + i * 3, s = '810 0 0 1012.5 0 0 cm /I Do';
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 810 1012.5]/Contents ${n + 1} 0 R/Resources<</XObject<</I ${n + 2} 0 R>>>>>>`);
    obj(n + 1, `<</Length ${s.length}>>stream\n${s}\nendstream`);
    obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`, b, '\nendstream'); });
  ref.push(0); const info = ref.length - 1; obj(info, '<</Title(Linkrecap)/Creator(Linkrecap)/Producer(Linkrecap)>>');
  const x = pos, n = ref.length; pon(`xref\n0 ${n}\n0000000000 65535 f \n${ref.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${n}/Root 1 0 R/Info ${info} 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(partes, {type: 'application/pdf'});
}
globalThis.lienzoDe = lienzo;
globalThis.exportar = async (formato, id, tarjetas, nombre, paso = () => {}) => {
  const r = [];
  for (const [i, h] of tarjetas.entries()) { paso(i + 1, tarjetas.length); const c = await lienzo(id, h); r.push(await bytes(await blob(c, formato === 'pdf' ? 'image/jpeg' : 'image/png', .93))); }
  return formato === 'pdf' ? pdf(r) : zip(r.map((b, i) => [`${nombre}-${i + 1}.png`, b]));
};
})();
