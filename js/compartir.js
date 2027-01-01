// Dos formatos para contarlo todo en una sola subida: collage (una imagen) y vídeo MP4. Todo dentro del navegador.
(() => {
const SERIF = '"Libre Caslon Condensed",Georgia,serif', SANS = '"Libre Franklin","Segoe UI",sans-serif';
const fuentesListas = () => Promise.all([document.fonts.load(`700 60px ${SERIF}`), document.fonts.load(`600 40px ${SANS}`)]).catch(() => {});
const nuevo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Escribe en líneas que caben en el ancho y devuelve la altura final
const escribe = (g, t, x, y, ancho, alto) => { let l = ''; for (const p of t.split(' ')) { if (l && g.measureText(`${l} ${p}`).width > ancho) { g.fillText(l, x, y); y += alto; l = p; } else l = l ? `${l} ${p}` : p; } g.fillText(l, x, y); return y + alto; };

// Rejilla de 3x3 con la portada ocupando cuatro huecos. Como las tarjetas son 4:5, el conjunto también lo es
globalThis.collage = async (lienzos, {fondo, titulo, url}) => {
  await fuentesListas();
  const a = 660, g = 45, h = a * 1.25, todas = lienzos.length > 3, W = a * 3 + g * 4, H = todas ? h * 3 + g * 4 : h * 2 + g * 3 + 190;
  const c = nuevo(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = fondo; x.fillRect(0, 0, W, H);
  const pos = (i, j) => [g + j * (a + g), g + i * (h + g)];
  x.drawImage(lienzos[0], g, g, a * 2 + g, h * 2 + g);
  [[0, 2], [1, 2], [2, 0], [2, 1]].forEach((p, i) => { if (lienzos[i + 1]) x.drawImage(lienzos[i + 1], ...pos(...p), a, h); });
  x.fillStyle = '#fff'; x.textBaseline = 'top';
  if (todas) {
    const [px, py] = pos(2, 2); x.font = `700 112px ${SERIF}`; escribe(x, titulo, px + 24, py + 20, a - 30, 108);
    x.font = `600 38px ${SANS}`; x.fillText('Hecho gratis con', px + 24, py + h - 168); x.font = `700 62px ${SERIF}`; x.fillText('Linkrecap', px + 24, py + h - 122); x.font = `600 34px ${SANS}`; x.fillText(url, px + 24, py + h - 46);
  } else { const y = H - 168; x.font = `700 84px ${SERIF}`; x.fillText(titulo, g, y + 14); x.font = `600 38px ${SANS}`; x.textAlign = 'right'; x.fillText('Hecho gratis con Linkrecap', W - g, y + 14); x.fillText(url, W - g, y + 66); }
  return c;
};

// ---- Vídeo: 1080x1350, H.264 ----
const W = 1080, H = 1350, FPS = 30, QUIETA = 2.7, PASO = .5, CIERRE = 1.8;
const CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'];
const config = codec => ({codec, width: W, height: H, framerate: FPS, bitrate: 6e6, avc: {format: 'avc'}});
let elegido;
globalThis.hayVideo = () => elegido ??= (async () => { if (!globalThis.VideoEncoder) return null; for (const c of CODECS) try { if ((await VideoEncoder.isConfigSupported(config(c))).supported) return c; } catch {} return null; })();

const suave = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const pintor = (lienzos, {fondo, titulo, url}) => {
  const e = .87, cw = Math.round(W * e), ch = Math.round(H * e), mx = (W - cw) / 2, my = 48, n = lienzos.length;
  const chicas = lienzos.map(l => { const c = nuevo(cw, ch), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(l, 0, 0, cw, ch); return c; });
  const fin = nuevo(W, H), z = fin.getContext('2d'); z.fillStyle = fondo; z.fillRect(0, 0, W, H); z.fillStyle = '#fff'; z.textBaseline = 'top';
  z.font = `700 168px ${SERIF}`; escribe(z, titulo, 80, 300, W - 160, 160); z.font = `600 44px ${SANS}`; z.fillText('Hecho gratis con Linkrecap', 80, 1060); z.fillText(url, 80, 1124);
  const total = n * (QUIETA + PASO) + CIERRE;
  return {total, pinta(x, t) {
    const i = Math.min(n, Math.floor(t / (QUIETA + PASO))), q = t - i * (QUIETA + PASO), k = i < n ? suave(Math.max(0, (q - QUIETA) / PASO)) : 0;
    x.fillStyle = fondo; x.fillRect(0, 0, W, H);
    for (const j of [i, i + 1]) { const dx = (j - i - k) * W; if (Math.abs(dx) >= W) continue; if (j < n) x.drawImage(chicas[j], mx + dx, my); else if (j === n) x.drawImage(fin, dx, 0); }
    if (i < n) { const s = 12, w = (cw - s * (n - 1)) / n, y = my + ch + 40; x.globalAlpha = i === n - 1 ? 1 - k : 1; for (let j = 0; j < n; j++) { const a = x.globalAlpha; x.globalAlpha = a * .35; x.fillStyle = '#fff'; x.fillRect(mx + j * (w + s), y, w, 8); x.globalAlpha = a; x.fillRect(mx + j * (w + s), y, w * (j < i ? 1 : j > i ? 0 : Math.min(1, q / QUIETA)), 8); } x.globalAlpha = 1; }
  }};
};

// Contenedor MP4 mínimo: una pista de vídeo, índice al principio
const u32 = (...n) => { const d = new DataView(new ArrayBuffer(n.length * 4)); n.forEach((v, i) => d.setUint32(i * 4, v)); return new Uint8Array(d.buffer); };
const u16 = (...n) => { const d = new DataView(new ArrayBuffer(n.length * 2)); n.forEach((v, i) => d.setUint16(i * 2, v)); return new Uint8Array(d.buffer); };
const s = t => new TextEncoder().encode(t), une = l => { const r = new Uint8Array(l.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of l) { r.set(x, p); p += x.length; } return r; };
const caja = (t, ...l) => { const c = une(l); return une([u32(c.length + 8), s(t), c]); };
const MATRIZ = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
const mp4 = (trozos, avcC) => {
  const n = trozos.length, ESC = FPS * 1000, d = n * 1000, claves = trozos.flatMap((t, i) => t.clave ? [i + 1] : []);
  const ftyp = caja('ftyp', s('isom'), u32(512), s('isomiso2avc1mp41'));
  const moov = ini => caja('moov',
    caja('mvhd', u32(0, 0, 0, ESC, d, 0x10000), u16(0x100, 0), u32(0, 0), MATRIZ, u32(0, 0, 0, 0, 0, 0, 2)),
    caja('trak', caja('tkhd', u32(3, 0, 0, 1, 0, d, 0, 0), u16(0, 0, 0, 0), MATRIZ, u32(W * 65536, H * 65536)),
      caja('mdia', caja('mdhd', u32(0, 0, 0, ESC, d), u16(0x55C4, 0)), caja('hdlr', u32(0, 0), s('vide'), u32(0, 0, 0), s('Linkrecap\0')),
        caja('minf', caja('vmhd', u32(1, 0, 0)), caja('dinf', caja('dref', u32(0, 1), caja('url ', u32(1)))),
          caja('stbl', caja('stsd', u32(0, 1), caja('avc1', u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(W, H), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xFFFF), caja('avcC', avcC))),
            caja('stts', u32(0, 1, n, 1000)), caja('stss', u32(0, claves.length, ...claves)), caja('stsc', u32(0, 1, 1, n, 1)),
            caja('stsz', u32(0, 0, n, ...trozos.map(t => t.b.length))), caja('stco', u32(0, 1, ini)))))));
  const ini = ftyp.length + moov(0).length + 8, peso = trozos.reduce((a, t) => a + t.b.length, 0);
  return new Blob([ftyp, moov(ini), u32(peso + 8), s('mdat'), ...trozos.map(t => t.b)], {type: 'video/mp4'});
};
globalThis.video = async (lienzos, datos, paso = () => {}) => {
  const codec = await hayVideo(); if (!codec) throw new Error('sin-video'); await fuentesListas();
  const p = pintor(lienzos, datos), c = nuevo(W, H), x = c.getContext('2d'), trozos = [], n = Math.round(p.total * FPS); let avcC = null, mal = null;
  const enc = new VideoEncoder({output(t, m) { const b = new Uint8Array(t.byteLength); t.copyTo(b); trozos.push({b, clave: t.type === 'key'}); const r = m?.decoderConfig?.description; if (r) avcC = new Uint8Array(ArrayBuffer.isView(r) ? r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength) : r.slice(0)); }, error(e) { mal = e; }});
  // Sin fotogramas B (latencia baja): el orden de salida es el de reproducción
  enc.configure({...config(codec), latencyMode: 'realtime'});
  for (let i = 0; i < n && !mal; i++) {
    p.pinta(x, i / FPS); const f = new VideoFrame(c, {timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS)}); enc.encode(f, {keyFrame: i % 60 === 0}); f.close();
    while (enc.encodeQueueSize > 8 && !mal) await new Promise(r => setTimeout(r, 4));
    if (i % 15 === 0) { paso(i / n); await new Promise(r => setTimeout(r)); }
  }
  if (!mal) await enc.flush(); if (mal) throw mal; enc.close(); if (!avcC || !trozos.length) throw new Error('sin-video');
  return mp4(trozos, avcC);
};
})();
