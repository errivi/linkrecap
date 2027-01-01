// Convierte el libro de Excel en el perfil que entienden las plantillas.
// Reconoce las hojas por su forma (fechas, enlaces, porcentajes) y no por su nombre, para que sirvan en cualquier idioma.
(() => {
const num = x => typeof x === 'number' ? x : /^\s*[\d.,\s\u00a0\u202f]+$/.test(x) ? +x.replace(/\D/g, '') : NaN;
const F = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/, ISO = /^(\d{4})-(\d{2})-(\d{2})/;
const texto = t => t.join('/');

globalThis.perfilDesde = libro => {
  // ¿Día/mes o mes/día? Lo dice cualquier fecha con un número mayor que 12
  let dmy = 0, mdy = 0;
  for (const h of libro) for (const r of h.filas) for (const x of r) { const m = typeof x === 'string' && F.exec(x.trim()); if (m) { if (+m[1] > 12) dmy++; if (+m[2] > 12) mdy++; } }
  const mesPrimero = mdy > dmy;
  const fecha = x => {
    if (typeof x === 'number') { if (x < 40000 || x > 60000) return null; const d = new Date(Math.round((x - 25569) * 864e5)); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; }
    const s = String(x).trim(), i = ISO.exec(s); if (i) return [+i[3], +i[2], +i[1]];
    const m = F.exec(s); return m ? mesPrimero ? [+m[2], +m[1], +m[3]] : [+m[1], +m[2], +m[3]] : null;
  };
  const orden = f => f[2] * 1e4 + f[1] * 100 + f[0];
  const diarias = libro.map(h => ({h, d: h.filas.map(r => [fecha(r[0]), r]).filter(x => x[0] && !Number.isNaN(num(x[1][1])))})).filter(x => x.d.length > 1);
  const empresa = diarias.find(x => x.d[0][1].length >= 12);
  const imp = empresa || diarias.find(x => x.d.some(y => y[1].length >= 3 && !Number.isNaN(num(y[1][2])))), seg = !empresa && diarias.find(x => x !== imp);
  if (!imp) throw new Error('sin-datos');

  // Año del resumen: el que tiene más días en el archivo
  const dias = {}; for (const [f] of imp.d) dias[f[2]] = (dias[f[2]] || 0) + 1;
  const ano = +Object.keys(dias).sort((a, b) => dias[b] - dias[a] || b - a)[0];
  const colImp = empresa ? 3 : 1, m = Array(12).fill(0), vistos = new Set();
  let ini = null, fin = null;
  for (const [f, r] of imp.d) if (f[2] === ano) { m[f[1] - 1] += num(r[colImp]) || 0; vistos.add(f[1]); if (!ini || orden(f) < orden(ini)) ini = f; if (!fin || orden(f) > orden(fin)) fin = f; }
  const d = {tipo: empresa ? 'empresa' : 'persona', ano, m, imp: m.reduce((a, b) => a + b, 0), cub: vistos.size, seg: null, mas: null, pub: null, top: [], posts: 0, ini, fin};

  if (seg) {
    d.mas = seg.d.reduce((a, [f, r]) => a + (f[2] === ano ? num(r[1]) || 0 : 0), 0);
    const t = seg.h.filas.slice(0, 5).find(r => r[0] && !fecha(r[0]) && r[1] !== '' && !Number.isNaN(num(r[1])));
    d.seg = t ? num(t[1]) : null; if (!d.seg) d.seg = d.mas = null;
  }

  // Publicaciones: cualquier enlace a LinkedIn seguido de su fecha
  const url = x => typeof x === 'string' && /^https?:\/\/([\w-]+\.)?linkedin\.com\//.test(x), ids = new Map();
  for (const h of libro) for (const r of h.filas) r.forEach((x, i) => {
    if (!url(x)) return;
    const f = r.slice(i + 1, i + 7).map(fecha).find(Boolean); if (!f || f[2] !== ano) return;
    const id = (/\d{15,}/.exec(x) || [x])[0], p = ids.get(id) || {f};
    if (empresa) { p.t = String(r[i - 1] || ''); p.v = num(r[i + 8]) || 0; }
    ids.set(id, p);
  });
  d.posts = ids.size;
  // La versión personal del Excel lista 50 publicaciones como máximo
  d.tope = !empresa && libro.some(h => h.filas.filter(r => r.some(url)).length >= 50);
  if (empresa) d.top = [...ids.values()].filter(p => p.v).sort((a, b) => b.v - a.v).slice(0, 5).map(p => [M(MES[p.f[1] - 1]), titulo(p.t), p.v]);

  // Público: un único total para todo el archivo, por eso va siempre con sus fechas
  for (const h of libro) {
    const g = String((h.filas[0] || [])[1] || '').split(/\s+[-–—]\s+/).map(fecha);
    if (g.length === 2 && g[0] && g[1]) { const n = h.filas.slice(1).map(r => num(r[1])).filter(x => !Number.isNaN(x)); if (n.length > 1) d.pub = {alc: n[1], z: [], desde: texto(g[0]), hasta: texto(g[1])}; }
  }
  if (d.pub) {
    const pct = x => typeof x === 'number' ? Math.round(x <= 1 ? x * 100 : x) : /^\s*(\d+)([.,]\d+)?\s*%/.test(x) ? parseInt(x, 10) : 0;
    const tablas = libro.map(h => h.filas.filter(r => r.length >= 3 && r.length <= 4 && /^(ubica|locat|lieu|local|stando|orte|posizion|regi)/i.test(r[0]) && pct(r[2]))).filter(t => t.length);
    if (tablas.length) d.pub.z = tablas[tablas.length - 1].slice(0, 3).map(r => [String(r[1]).replace(/\s+(y alrededores|i rodalies|metropolitan area|area|et périphérie)$/i, '').replace(/^greater\s+/i, ''), pct(r[2])]);
  }
  return d;
};

// Primera frase de un post, sin letras decorativas ni emojis, en 45 caracteres
const titulo = globalThis.tituloDe = s => {
  let t = String(s).normalize('NFKC').replace(/https?:\S+/g, '').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, '').trim().split(/\n|(?<=[.!?])\s/).map(x => x.trim()).find(x => x.length > 8) || String(s).trim() || 'Post sin título';
  t = t.replace(/\s+/g, ' ').replace(/[.:;,]+$/, '');
  if (t.length <= 45) return t;
  return t.slice(0, 44).replace(/\s+\S*$/, '').replace(/[\s,;:]+$/, '') + '…';
};
})();
