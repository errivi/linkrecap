// Plantilla "Periódico": un diario impreso de cinco páginas. Todo lo que se lee y se dibuja sale del perfil.
(() => {
const e = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const C = v => +v.toFixed(2);

/* ---------- Medida de titulares: ancho de cada letra (milésimas de em / 10) para elegir el cuerpo sin depender del navegador ---------- */
const LETRAS = ' abcdefghijklmnopqrstuvwxyzñáABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,+%';
const tabla = s => Object.fromEntries(s.split(' ').map((w, i) => [LETRAS[i], w / 100]));
const CASLON = tabla('20 46 52 44 53 48 33 46 55 29 26 53 28 80 55 51 54 53 39 37 32 53 49 76 52 49 45 55 46 62 60 64 70 58 54 68 73 34 32 64 55 85 70 69 55 69 62 51 62 65 62 96 67 59 58 51 36 47 45 47 44 48 42 49 48 22 22 39 80');
const COOK = tabla('24 45 43 38 41 39 27 47 44 23 23 35 27 66 45 42 46 43 40 44 28 48 46 63 41 48 38 45 45 69 71 53 63 59 50 72 60 52 55 71 57 92 67 79 63 79 70 72 62 69 60 88 68 66 59 51 36 54 50 48 48 47 48 47 46 25 25 62 77');
const ancho = (s, T) => [...s].reduce((a, ch) => a + (T[ch] || T[ch.normalize('NFD')[0]] || .6), 0);
// Mayor cuerpo (cqw) con el que el texto cabe en `w` y en `lineas`
const talla = (s, w, lineas, max, min = 3) => {
  const ps = s.trim().split(/\s+/).map(p => ancho(p, CASLON));
  for (let z = max; z > min; z -= .1) {
    let n = 1, x = 0, ok = true;
    for (const p of ps) { const q = p * z * 1.03; if (q > w) { ok = false; break; } if (x && x + .2 * z + q > w) { n++; x = q; } else x += (x ? .2 * z : 0) + q; }
    if (ok && n <= lineas) return C(z);
  }
  return min;
};
// En una sola línea se permite un cuerpo algo mayor; a partir de tres, se quita una línea si apenas cuesta cuerpo
const cuerpoTit = (s, w, lineas, max) => {
  const z = Math.max(talla(s, w, lineas, max), talla(s, w, 1, max * 1.25)), menos = lineas > 2 ? talla(s, w, lineas - 1, max) : 0;
  return menos >= z * .82 ? menos : z;
};
const tit = (s, w, lineas, max) => `<h2 class="tit" style="font-size:${cuerpoTit(s, w, lineas, max)}cqw">${e(s)}</h2>`;

/* ---------- Partición silábica: sin ella, la columna justificada de un diario se llena de huecos ---------- */
const guion = s => s.replace(/ %/g, '\u00A0%').replace(/[a-záéíóúüñ]{5,}(?!\S*$)/gi, p => {
  const V = 'aeiouáéíóúü', es = ch => V.includes(ch.toLowerCase()), cortes = [];
  for (let i = 1; i < p.length - 1; i++) {
    if (es(p[i]) || !es(p[i + 1])) continue;
    let k = i;
    const par = p.slice(i - 1, i + 1).toLowerCase();
    if (/^([bcdfgpt]r|[bcfgp]l|ch|ll|rr)$/.test(par)) k = i - 1;
    if (k >= 2 && p.length - k >= 3 && /[aeiouáéíóúü]/i.test(p.slice(0, k))) cortes.push(k);
  }
  return [...p].map((ch, i) => (cortes.includes(i) ? '\u00AD' : '') + ch).join('');
});
const parr = (s, cls = '') => `<p${cls ? ` class="${cls}"` : ''}>${e(guion(s))}</p>`;
const lad = s => `<h4>${e(s)}</h4>`;

/* ---------- Datos y frases ---------- */
const cuantos = (n, uno, varios, fem) => `${n === 1 ? (fem ? 'una' : 'un') : n < 10 ? N[n] : f(n)} ${n === 1 ? uno : varios}`;
const publis = n => cuantos(n, 'publicación', 'publicaciones', true);
const impr = n => n === 1 ? 'una impresión' : `${f(n)} impresiones`;
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(a[a.length - 1]) ? ' e ' : ' y ') + a[a.length - 1];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const dec = v => f(Math.floor(Math.round(v * 10) / 10)) + (Math.round(v * 10) % 10 ? ',' + Math.round(v * 10) % 10 : '');
const mesDe = s => MES.indexOf(String(s).trim().toLowerCase());

const lee = (d, c) => {
  const ano = d.ano || 2026, tot = d.imp, max = Math.max(...d.m), iMax = d.m.indexOf(max);
  const vivos = d.m.map((v, i) => [v, i]).filter(x => x[0] > 0), ini = vivos.length ? vivos[0][1] : 0;
  const [vMin, iMin] = vivos.reduce((a, b) => b[0] < a[0] ? b : a, vivos[0] || [0, 0]);
  const s1 = d.m.slice(0, 6).reduce((a, b) => a + b, 0), s2 = d.m.slice(6).reduce((a, b) => a + b, 0);
  const picos = c.pic.slice(), sumaPic = picos.reduce((a, i) => a + d.m[i], 0);
  const antes = Math.max(0, d.seg - d.mas), porPost = d.posts ? Math.round(tot / d.posts) : 0;
  const orden = i => d.m.filter(v => v > d.m[i]).length + 1;
  const sig = c.num[1][0] === '+';
  // cuento() no contempla el caso de una sola publicación o de ninguna
  const numTit = !sig && d.posts === 1 ? 'Un post bastó' : !sig && !d.posts ? 'El perfil también se movió sin publicar' : c.num[0];
  const t0 = (d.top || [])[0], pctTop = t0 ? pct(t0[2], tot) : 0;
  const z = d.pub ? d.pub.z || [] : [], zona = !d.pub ? '' : !z.length ? d.pub.alc === 1 ? 'Una persona al otro lado' : `${f(d.pub.alc)} personas al otro lado` : z[1] && z[1][1] === z[0][1] ? `${z[0][0]} y ${z[1][0]} comparten la primera plaza` : `${z[0][0]} es la primera plaza del público`;
  const ult = ['Un titular para todo un año', 'Dos titulares para un año', 'Tres titulares para un año'][Math.min(3, d.h.length) - 1] || 'El año, en titulares';
  return {ano, tot, max, iMax, vivos, ini, vMin, iMin, s1, s2, picos, sumaPic, antes, porPost, orden, sig, numTit, z, zona, ult, t0, pctTop, conM: !d.sinM, con4: !!(d.pub || t0), pags: 3 + !d.sinM + !!(d.pub || t0)};
};
const ORD = ['', 'el mejor', 'el segundo mejor', 'el tercer mejor', 'el cuarto mejor'];

/* ---------- Grabado e imprenta ---------- */
const azar = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const ruido = x => { const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return azar(i) * (1 - u) + azar(i + 1) * u; };
const trozo = (pts) => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');

// Portada: cordillera con una cumbre por mes (altura proporcional a sus impresiones). Cielo en semitono, roca a buril.
const relieve = (d, k) => {
  const W = 900, H = 640, base = 574, alto = 212, mes = mesDe(d.h[0][0]), max = k.max || 1;
  const px = i => 37.5 + i * 75, h = d.m.map(v => v / max * alto);
  const forma = t => t >= 1 ? 0 : Math.pow(1 - t, 1.22);
  const cima = (i, x) => { const t = Math.abs(x - px(i)) / (62 + h[i] * .2); return h[i] * forma(t) * (1 - .16 * Math.min(1, t * 5) * ruido(x / 13 + i * 40)); };
  const alt = x => { let m = 0, q = -1; for (let i = 0; i < 12; i++) { const v = cima(i, x); if (v > m) { m = v; q = i; } } return [m + 5 + 5 * ruido(x / 24), q]; };
  const cresta = []; for (let x = 0; x <= W; x += 3) cresta.push([x, base - alt(x)[0]]);
  // Sol: tinta de color sobre el mes del titular
  const sx = px(mes >= 0 ? mes : k.iMax), sy = base - Math.max(142, Math.min(alto * .72, h[mes >= 0 ? mes : k.iMax] + 40)), R = 66;
  // Cielo de puntos girado 45 grados, agrupado por grosor
  const grupos = {}, paso = 8.4;
  for (let a = -90; a < 200; a++) for (let b = -90; b < 200; b++) {
    const x = (a - b) * paso * .7071 + 200, y = (a + b) * paso * .7071;
    if (x < -4 || x > W + 4 || y < -4 || y > base) continue;
    if (y > base - alt(Math.max(0, Math.min(W, x)))[0] + 3) continue;
    const r = Math.hypot(x - sx, y - sy); if (r < R + 5) continue;
    const nube = ruido(x / 120 + y / 34 + 7) * ruido(y / 19 + x / 260 + 60);
    let tono = .62 - y / base * .52 + nube * .34 - .5 * Math.exp(-(r - R) / 75);
    if (tono < .05) continue;
    const g = Math.min(9, Math.round(tono * 11)); if (g > 0) (grupos[g] = grupos[g] || []).push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
  }
  const cielo = Object.entries(grupos).map(([g, p]) => `<path d="${p.join('')}" stroke-width="${C(1.1 + g * .78)}"/>`).join('');
  // Roca: tallas que bajan por la ladera, finas a la luz y gruesas a la sombra
  let luz = '', sombra = '', cruz = '';
  for (let x = 2; x < W; x += 5.2) {
    const [a, i] = alt(x); if (i < 0 || a < 14) continue;
    const quiebro = px(i) + (ruido(x / 9) - .5) * 5, osc = x > quiebro, dir = osc ? 1 : -1, y0 = base - a;
    const pts = []; for (let y = y0; y < base; y += 9) pts.push([x + dir * (y - y0) * (osc ? .16 : .1) + (ruido(y / 22 + x / 90) - .5) * 7, y]);
    if (pts.length < 2) continue;
    if (osc) { sombra += trozo(pts); if (a > 40) cruz += trozo(pts.slice(0, Math.ceil(pts.length * .7)).map(p => [p[0] - (p[1] - y0) * .3 + 3, p[1]])); }
    else luz += trozo(pts.slice(0, Math.max(2, Math.ceil(pts.length * (.3 + .6 * azar(x))))));
  }
  // Llano: líneas de buril horizontales
  let llano = ''; for (let j = 0, y = base + 6; y < 604; y += 5 + j * .5, j++) for (let x = -20 + azar(j) * 40; x < W;) { const l = 60 + azar(x + j) * 190; llano += `M${x.toFixed(0)} ${y.toFixed(1)}h${l.toFixed(0)}`; x += l + 8 + azar(x) * 26; }
  const roca = trozo(cresta) + `L${W} ${base}L0 ${base}Z`;
  const letras = d.m.map((v, i) => `<text x="${px(i)}" y="634"${i === mes ? ' class="r"' : ''}>${M(MES[i].slice(0, 3))}</text>`).join('');
  return `<svg class="gra" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Relieve de las impresiones de cada mes"><circle cx="${sx}" cy="${C(sy)}" r="${R}" class="sol"/><g fill="none" stroke="#141414" stroke-linecap="round">${cielo}</g><path d="${roca}" fill="#fcfcfa"/><g fill="none" stroke="#141414" clip-path="url(#per-roca)"><path d="${luz}" stroke-width="1"/><path d="${sombra}" stroke-width="3.1"/><path d="${cruz}" stroke-width="1.5"/></g><clipPath id="per-roca"><path d="${roca}"/></clipPath><path d="${trozo(cresta)}" fill="none" stroke="#141414" stroke-width="3" stroke-linejoin="round"/><path d="${llano}" stroke="#141414" stroke-width="1.5"/><rect y="610" width="${W}" height="30" fill="#fcfcfa"/>${letras}</svg>`;
};

// Página 2: dos esferas a buril con áreas proporcionales
const esfera = (cx, cy, r, col) => {
  let s = ''; const paso = 4.6;
  for (let y = -r + paso * .6; y < r; y += paso) {
    const w = Math.sqrt(Math.max(0, r * r - y * y)); if (w < 3) continue;
    const arr = [], ab = [], n = Math.max(6, Math.ceil(w / 5));
    for (let i = 0; i <= n; i++) {
      const u = -1 + 2 * i / n, x = u * w, yy = y + (1 - u * u) * r * .12 * Math.sqrt(1 - y * y / r / r), nz = Math.sqrt(Math.max(0, 1 - Math.min(1, (x * x + y * y) / (r * r))));
      const l = Math.max(0, (-x * .55 - y * .62) / r * .82 + nz * .6), rebote = .16 * Math.max(0, (x + y) / r / 1.41) ** 3;
      const g = paso * Math.max(.1, Math.min(.93, 1.02 - l * 1.02 - rebote)) / 2;
      arr.push([cx + x, cy + yy - g]); ab.unshift([cx + x, cy + yy + g]);
    }
    s += trozo(arr.concat(ab)) + 'Z';
  }
  return `<path d="${s}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="1.6"/>`;
};
const esferas = (a, b, ta, tb) => { // a (contexto) y b (protagonista): [valor]
  const m = Math.max(a, b, 1), R = 196, ra = a ? Math.max(5, R * Math.sqrt(a / m)) : 0, rb = Math.max(5, R * Math.sqrt(b / m)), suelo = 398, ancha = 2 * ra + 2 * rb + 38, k = Math.min(1, 590 / ancha);
  const A = ra * k, B = rb * k, x0 = a ? (600 - (2 * A + 2 * B + 38 * k)) / 2 : 300 - B, ca = x0 + A, cb = a ? x0 + 2 * A + 38 * k + B : 300;
  const sombra = (x, r) => { let s = ''; for (let i = 0; i < 6; i++) s += `M${(x - r * (.5 - i * .05)).toFixed(0)} ${suelo + 3 + i * 5}h${(r * (1.75 - i * .22)).toFixed(0)}`; return `<path d="${s}" stroke="#141414" stroke-width="2"/>`; };
  const rotulo = (x, v, t, cls) => { const m = Math.max(ancho(f(v), CASLON) * 36, 106); x = C(Math.max(m, Math.min(600 - m, x))); return `<text x="${x}" y="492" class="v ${cls}">${f(v)}</text><text x="${x}" y="532" class="${cls}">${t}</text>`; };
  return `<svg class="esf" viewBox="0 0 600 540" role="img" aria-label="${e(ta)}: ${f(a)}. ${e(tb)}: ${f(b)}">${a ? sombra(ca, A) + esfera(ca, suelo - A, A, '#141414') : ''}${sombra(cb, B) + esfera(cb, suelo - B, B, '#d20a2e')}${a ? rotulo(ca, a, ta, '') : ''}${rotulo(cb, b, tb, 'r')}</svg>`;
};

// Página 4: hemiciclo de cien escaños
const hemiciclo = (z, alc) => {
  const filas = 6, rs = Array.from({length: filas}, (_, i) => 192 + i * 42), sum = rs.reduce((a, b) => a + b, 0);
  const n = rs.map(r => Math.round(100 * r / sum)); n[filas - 1] += 100 - n.reduce((a, b) => a + b, 0);
  const pl = rs.flatMap((r, j) => Array.from({length: n[j]}, (_, i) => { const t = Math.PI * (1 - i / (n[j] - 1)); return [t, 450 + r * Math.cos(t), 424 - r * Math.sin(t)]; })).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  let cn = 130; const an = ancho(f(alc), CASLON); while (cn > 20 && cn * an / 2 > Math.sqrt(168 ** 2 - Math.min(167, 24 + .68 * cn) ** 2)) cn--;
  let k = 0; const de = pl.map((_, i) => { let ac = 0; for (k = 0; k < z.length; k++) { ac += z[k][1]; if (i < ac) return k; } return 9; });
  return `<svg class="hem" viewBox="0 0 900 446" role="img" aria-label="${e(z.map(x => `${x[0]} ${x[1]} %`).join(', '))}"><defs><pattern id="per-h1" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fcfcfa"/><rect width="3.6" height="7" fill="#141414"/></pattern></defs>${pl.map((p, i) => `<circle cx="${p[1].toFixed(1)}" cy="${p[2].toFixed(1)}" r="17.5" class="e${de[i]}"${de[i] === 2 ? ' style="fill:url(#per-h1)"' : ''}/>`).join('')}<text x="450" y="400" class="n" font-size="${cn}">${f(alc)}</text><text x="450" y="436" class="l">${alc === 1 ? 'persona alcanzada' : 'personas alcanzadas'}</text></svg>`;
};

/* ---------- Piezas de página ---------- */
const folio = (d, k, n, sec) => `<header class="fol"><b>${n}</b><span class="mini">El ${k.ano} de ${e(d.n)}</span><strong>${sec}</strong><span class="ed">Edición anual</span></header>`;
const fuente = (d, t) => `<footer class="fue">${t}</footer>`;

const portada = (d, c, k) => {
  const cab = `El ${k.ano} de ${d.n}`, zc = Math.min(15.5, 89 / (ancho(cab, COOK) * 1.02)), [cu, tx] = d.h[0], i = mesDe(cu);
  const cuerpo = [
    `Con esta frase resume ${d.n} ${i >= 0 ? `su mes de ${MES[i]}` : 'su año'}, y con ella abre la edición.`,
    `El año suma ${impr(k.tot)}${k.max ? `, con el punto más alto en ${MES[k.iMax]}` : ''}. ${!d.seg && !k.t0 ? '' : !d.seg ? `El post más visto llegó a ${f(k.t0[2])}, el ${k.pctTop} % del total.` : `${d.mas ? `${d.mas === 1 ? 'Una persona nueva sigue' : `Hay ${f(d.mas)} personas nuevas que siguen`} el perfil, que` : 'El perfil'} cierra ${k.ano} con ${cuantos(d.seg, 'seguidor', 'seguidores')}.`}`
  ];
  const indice = [['Balance', c.num[1]], k.conM && ['Gráfico', M(MES[k.iMax])], !k.con4 ? 0 : d.pub ? ['Público', f(d.pub.alc)] : ['Lo más visto', f(k.t0[2])], ['Titulares', d.h.length]].filter(Boolean);
  return `<div class="pag p1"><div class="ore"><span>Edición anual</span><span>${d.posts ? M(publis(d.posts)) : M(impr(k.tot))}</span><span>Página 1 de ${k.pags}</span></div>
<h1 style="font-size:${C(zc)}cqw">${e(cab)}</h1><div class="dob"></div>
<div class="ant">${e(cu)}</div>${tit(tx, 90, tx.length > 32 ? 3 : 2, tx.length > 32 ? 11 : 14)}
<figure>${relieve(d, k)}<figcaption>${k.conM ? 'Cada cumbre es un mes y su altura, sus impresiones.' : ''}${i >= 0 ? ` El sol sale por ${MES[i]}.` : ''}</figcaption></figure>
<div class="tres"><div class="col2">${cuerpo.map((t, j) => parr(t, j ? '' : 'cap')).join('')}</div><aside><h4>Páginas interiores</h4>${indice.map(([t, v], j) => `<p><b>${j + 2}</b><span>${t}</span><em style="font-size:${C(Math.min(3.6, 11.5 / ancho(String(v), CASLON)))}cqw">${v}</em></p>`).join('')}</aside></div></div>`;
};

const cifra = (d, c, k) => {
  const n = c.num[1], z = Math.min(37, 88 / (ancho(n, CASLON) * 1.02));
  const a = k.sig ? k.antes : d.seg || (k.t0 ? k.t0[2] : 0), b = k.sig ? d.seg : k.tot, ta = k.sig ? 'Ya estaban' : d.seg ? 'Seguidores' : 'El más visto', tb = k.sig ? 'Al cierre' : 'Impresiones';
  const ps = k.sig ? [
    ['', `A lo largo de ${k.ano} ${d.mas === 1 ? 'se sumó una persona' : `se sumaron ${f(d.mas)} personas`} al perfil de ${d.n}. ${k.antes ? `${k.antes === 1 ? 'La otra ya estaba' : `Las otras ${f(k.antes)} ya estaban`} ahí.` : ''}`],
    ['De cada cien', `De cada cien personas que hoy siguen el perfil, ${pct(d.mas, d.seg)} llegaron este año.${d.mas >= 52 ? ` Es un ritmo de ${dec(d.mas / 52)} por semana.` : ''}`],
    d.posts ? ['Lo publicado', `${d.posts === 1 ? 'Hubo una publicación' : `Hubo ${publis(d.posts)}`} y ${impr(k.tot)}: ${d.posts === 1 ? 'todas para ella' : `${f(k.porPost)} por cada una`}.`] : ['Lo visto', `El perfil sumó ${impr(k.tot)}.`]
  ] : [
    ['', d.posts ? `El perfil de ${d.n} cierra ${k.ano} con ${publis(d.posts)} y ${impr(k.tot)}${d.posts > 1 ? `: salen a ${f(k.porPost)} por cada una` : ''}.` : `El perfil de ${d.n} sumó ${impr(k.tot)} en ${k.ano}.`],
    !d.seg && !k.t0 ? ['El mejor mes', `${M(MES[k.iMax])} reunió ${impr(k.max)}.`] : !d.seg ? ['El más visto', `Un solo post, de ${k.t0[0].toLowerCase()}, reunió ${impr(k.t0[2])}: el ${k.pctTop} % del año.`] : k.tot / d.seg >= 1.5 ? ['Por seguidor', `Salen ${dec(k.tot / d.seg)} impresiones por cada seguidor que tiene hoy el perfil.`] : ['En casa', `El perfil cierra el año con ${cuantos(d.seg, 'seguidor', 'seguidores')}.`],
    d.mas ? ['Caras nuevas', `${d.mas === 1 ? 'Una persona empezó' : `${f(d.mas)} personas empezaron`} a seguir el perfil, el ${pct(d.mas, d.seg)} % de quienes están hoy.`] : !k.conM || !d.seg && !k.t0 ? ['La suma', `Todo ${k.ano} cabe en ${impr(k.tot)}.`] : ['El mejor mes', `${M(MES[k.iMax])} reunió ${impr(k.max)}.`]
  ];
  return `<div class="pag p2">${folio(d, k, 2, 'Balance')}
<div class="ant">${k.sig ? 'Seguidores nuevos' : 'Impresiones del año'}</div><div class="cif"><div class="num" style="font-size:${C(z)}cqw">${n}</div>${z * ancho(n, CASLON) < 66 ? `<p>${c.num[2]}</p>` : ''}</div>
${tit(k.numTit, 90, 2, 12)}
<div class="mit gr"><figure>${esferas(a, b, ta, tb)}<figcaption>La superficie de cada esfera es proporcional a su cifra.</figcaption></figure><div class="txt">${ps.map(([l, t], j) => (l ? lad(l) : '') + parr(t, j ? '' : 'cap')).join('')}</div></div></div>`;
};

const meses = (d, c, k) => {
  const bruto = k.max / 3 || 1, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto && Number.isInteger(x)) || Math.ceil(bruto), tope = k.max * 1.0 || 1, media = k.tot / 12;
  const rej = []; for (let v = paso; v < tope; v += paso) rej.push(v);
  const izq = i => C((8 + (i + .5) / 12 * 82) / .9), pico = new Set(c.pic), todos = c.pic.length > 6;
  const con = d.m.map((v, i) => v && i !== k.iMax && (pico.has(i) || (i === k.iMin && k.vivos.length === 12))), miles = d.m.some((v, i) => con[i] && v >= 10000);
  const rot = v => miles ? dec(v / 1000) : f(v), cz = C(Math.min(4, 6.5 / Math.max(...d.m.map((v, i) => con[i] ? ancho(rot(v), CASLON) : 1))));
  const lado = k.iMax < 3 ? 'a' : k.iMax > 8 ? 'b' : 'm';
  const alto = [k.iMax - 1, k.iMax + 1].some(i => con[i] && d.m[i] > k.max * .78) || con.some((v, i) => v && Math.abs(i - k.iMax) < 8 && (lado === 'a' ? i > k.iMax : lado === 'b' ? i < k.iMax : Math.abs(i - k.iMax) < 5) && d.m[i] > k.max * .78);
  const barras = d.m.map((v, i) => `<i class="${i === k.iMax ? 'top' : pico.has(i) ? 'y' : ''}" style="height:${C(v / tope * 100)}%">${con[i] ? `<u style="font-size:${cz}cqw">${rot(v)}</u>` : ''}</i>`).join('');
  const notas = [
    ['El techo', `${M(MES[k.iMax])} reunió ${impr(k.max)}, el ${pct(k.max, k.tot)} % de todo el año${k.vivos.length > 1 && k.max > media ? ` y ${dec(k.max / media)} veces la media mensual` : ''}.`],
    k.vivos.length < 12 ? ['El arranque', k.ini ? `La actividad empieza en ${MES[k.ini]}. Desde ahí, ${k.vivos.length === 1 ? 'un mes con lecturas' : `${cuantos(k.vivos.length, 'mes', 'meses')} con impresiones`}.` : `${M(cuantos(k.vivos.length, 'mes', 'meses'))} del año ${k.vivos.length === 1 ? 'tuvo' : 'tuvieron'} impresiones.`] : ['La calma', `${M(MES[k.iMin])} fue el mes más sereno, con ${impr(k.vMin)}.`],
    c.pic.length > 1 && !todos ? ['Los picos', `${M(lista(c.pic.map(i => MES[i])))} juntan ${f(k.sumaPic)}: el ${pct(k.sumaPic, k.tot)} % del total.`] : k.vivos.length < 12 ? ['La media', `Repartidas entre los doce meses, salen a ${f(Math.round(media))} al mes.`] : ['Las mitades', k.s1 === k.s2 ? `Los dos semestres empatan a ${f(k.s1)}.` : `De enero a junio, ${f(k.s1)}. De julio a diciembre, ${f(k.s2)}: ganó la ${k.s2 > k.s1 ? 'segunda' : 'primera'} parte.`]
  ];
  return `<div class="pag p3">${folio(d, k, 3, 'El año en gráfico')}
${tit(c.meses[0], 90, 2, 12.4)}
<div class="ent">Impresiones de cada mes. En total, ${f(k.tot)}</div>
<div class="gfx${alto ? ' gs' : ''}"><div class="lienzo">${rej.map(v => `<s style="bottom:${C(v / tope * 100)}%"><em>${rot(v)}</em></s>`).join('')}<s class="med" style="bottom:${C(media / tope * 100)}%"></s><div class="bar">${barras}</div><div class="call ${lado}${alto ? ' sube' : ''}" style="left:${izq(k.iMax)}%"><b>${f(k.max)}</b><span>${M(MES[k.iMax])}, el mes más alto</span></div></div><div class="eje">${MES.map((m, i) => `<span class="${pico.has(i) ? 'y' : ''}">${M(m.slice(0, 3))}</span>`).join('')}</div><div class="ley"><span><i class="q1"></i>Meses altos</span><span><i class="q2"></i>Resto</span><span><i class="q3"></i>Media: ${f(Math.round(media))}</span>${miles ? '<span>Eje y barras, en miles</span>' : ''}</div></div>
<div class="tres notas">${notas.map(([l, t]) => `<div>${lad(l)}${parr(t)}</div>`).join('')}</div>
${fuente(d, `Fuente: analíticas del propio perfil, ${k.ano}. Elaboración propia`)}</div>`;
};

const publico = (d, c, k) => {
  const z = k.z.slice(0, 4), suma = z.reduce((a, x) => a + x[1], 0), resto = Math.max(0, 100 - suma);
  const filas = [...z.map((x, i) => [x[0], x[1], i]), ...(resto && z.length ? [['Otros lugares', resto, 9]] : [])];
  const ps = [`Los contenidos de ${d.n} llegaron a ${d.pub.alc === 1 ? 'una persona' : `${f(d.pub.alc)} personas`} en este periodo.${z.length ? ` De cada cien, ${z[0][1]} ${z[0][1] === 1 ? 'está' : 'están'} en ${z[0][0]}.` : ''}`,
    z.length > 1 ? `${z[1][0]} aporta el ${z[1][1]} %${z[2] ? ` y ${z[2][0]}, el ${z[2][1]} %` : ''}. ${z.length === 2 ? 'Las dos' : z.length === 3 ? 'Las tres' : 'Las cuatro'} plazas suman ${suma} de cada cien personas${resto ? `; las otras ${resto} se reparten por otros lugares` : ''}.` : ''].filter(Boolean);
  return `<div class="pag p4">${folio(d, k, 3 + k.conM, 'Público')}
<div class="ran">${e(rango(d))}</div>
<figure>${z.length ? hemiciclo(z, d.pub.alc) : `<div class="cen"><b style="font-size:${C(Math.min(46, 86 / ancho(f(d.pub.alc), CASLON)))}cqw">${f(d.pub.alc)}</b><span>${d.pub.alc === 1 ? 'persona alcanzada' : 'personas alcanzadas'}</span></div>`}</figure>
<div class="ptd" style="grid-template-columns:repeat(${filas.length || 1},1fr)${z.length ? '' : ';display:none'}">${filas.map(([n, p, i]) => `<div><i class="e${i}"></i><b>${p}<small>%</small></b><span>${e(n)}</span></div>`).join('')}</div>
${tit(k.zona, 90, 2, 12)}
<div class="dos">${ps.map((t, j) => parr(t, j ? '' : 'cap')).join('')}</div>
${fuente(d, `${z.length ? 'Cada punto es el 1 % del público alcanzado. ' : ''}${e(rango(d))}`)}</div>`;
};

// Página 4 sin datos de público (páginas de empresa): clasificación de los posts más vistos
const vistos = (d, c, k) => {
  const t = d.top.slice(0, 5), s = t.reduce((a, x) => a + x[2], 0);
  const ps = [`El post más visto salió en ${t[0][0].toLowerCase()} y reunió ${impr(t[0][2])}${d.posts > 1 ? `, ${dec(t[0][2] / k.porPost)} veces la media de los ${f(d.posts)} del año` : ''}.`, t.length > 1 ? `${M(cuantos(t.length, 'post', 'posts'))} juntan ${f(s)} impresiones, el ${pct(s, k.tot)} % de todo lo que sumó ${d.n} en ${k.ano}.` : ''].filter(Boolean);
  return `<div class="pag p4">${folio(d, k, 3 + k.conM, 'Lo más visto')}
<div class="ran">Los posts con más impresiones de ${k.ano}</div>
<ol class="cla">${t.map(([cu, n, v], i) => `<li${i ? '' : ' class="top"'}><b>${i + 1}</b><div><p>${e(n)}</p><i style="width:${C(v / t[0][2] * 100)}%"></i></div><em>${f(v)}<small>${e(cu)}</small></em></li>`).join('')}</ol>
${tit(t.length > 1 ? `Un solo post reunió el ${k.pctTop} % del año` : 'Un post para todo un año', 90, 2, 12)}
<div class="dos">${ps.map((x, j) => parr(x, j ? '' : 'cap')).join('')}</div>
${fuente(d, `Fuente: analíticas de la página, ${k.ano}. Elaboración propia`)}</div>`;
};

const contra = (d, c, k) => {
  const h = d.h.slice(0, 3), n = h.length;
  const tira = i => { if (!k.conM) return ''; const mx = k.max || 1; return `<div class="tira">${d.m.map((v, j) => `<i class="${i < 0 || j === i ? 'y' : ''}" style="height:${C(9 + v / mx * 91)}%"></i>`).join('')}</div>`; };
  const texto = i => {
    if (i < 0 && !k.conM) return `Vale por todo ${k.ano}.`;
    if (i < 0) return `Un titular sin fecha única: vale por los doce meses, ${d.posts ? `${publis(d.posts)} y ` : ''}${impr(k.tot)}.`;
    if (!d.m[i]) return `${M(MES[i])} tiene su titular propio en el ${k.ano} de ${d.n}.`;
    const o = k.orden(i);
    return `${M(MES[i])} sumó ${impr(d.m[i])}${o <= 4 ? `, ${ORD[o]} mes del año` : `, el ${pct(d.m[i], k.tot) || 'menos del 1'} % del año`}.`;
  };
  const pieza = (x, w, l, max, cls) => { const i = mesDe(x[0]); return `<article class="${cls}"><div class="cu">${n === 1 ? tira(i) : ''}<div class="ant">${e(x[0])}</div>${n === 1 ? '' : tira(i)}</div>${tit(x[1], w, l, max)}${parr(texto(i))}</article>`; };
  const cuerpo = n === 1 ? pieza(h[0], 90, 4, 18, 'uno') : n === 2 ? h.map(x => pieza(x, 90, 2, 13, 'uno')).join('') : pieza(h[0], 90, 2, 11.8, 'uno') + `<div class="par">${h.slice(1).map(x => pieza(x, 41, 3, 8.6, 'med')).join('')}</div>`;
  const tot = [d.posts ? [f(d.posts), d.posts === 1 ? 'publicación' : 'publicaciones'] : [f(d.mas), d.mas === 1 ? 'seguidor nuevo' : 'seguidores nuevos'], [f(k.tot), 'impresiones'], d.seg ? [f(d.seg), d.seg === 1 ? 'seguidor' : 'seguidores'] : k.t0 ? [f(k.t0[2]), 'el post más visto'] : [f(k.max), 'el mejor mes']];
  return `<div class="pag p5 h${n}">${folio(d, k, k.pags, 'Contraportada')}
<div class="lema">${k.ult}<small>Hecho con Linkrecap</small></div>${cuerpo}
<div class="neg">${tot.map(([a, b]) => `<div><b style="font-size:${C(Math.min(8.4, 25 / ancho(a, CASLON)))}cqw">${a}</b><span>${b}</span></div>`).join('')}</div></div>`;
};

PLANTILLAS.periodico = {
  nombre: 'Periódico',
  fondo: '#b8092a',
  css: `
.periodico{text-rendering:geometricPrecision;background:#fcfcfa;color:#141414;--r:#d20a2e;--s:"Libre Franklin","Franklin Gothic Medium","Arial Narrow",Arial,sans-serif;--t:"Libre Caslon Condensed","Times New Roman",Times,serif;--x:"Source Serif 4",Georgia,serif}
/* Tamaño óptico fijo: si no, el texto parte distinto a 270 px y a 1080 px */
.periodico *{font-variation-settings:"opsz" 24 !important}
.periodico :is(h1,h2,h4,p,figure,b,strong,i,s,u,em){margin:0;font-style:normal;text-decoration:none}
.periodico .pag{position:absolute;inset:0;padding:4cqw 5cqw 4.4cqw;display:flex;flex-direction:column}
.periodico .tit{font-family:var(--t);font-weight:700;line-height:.99;letter-spacing:-.012em;text-wrap:balance;overflow-wrap:anywhere;padding-bottom:.09em}
.periodico p{font:400 2.75cqw/1.3 var(--x);text-align:justify;hyphens:manual;orphans:2;widows:2}
.periodico p+p{text-indent:2.6cqw}
.periodico .cap::first-letter{font:700 8.4cqw/.74 var(--t);float:left;padding:.55cqw .9cqw 0 0;color:var(--r)}
.periodico h4{font:800 2.75cqw/1.2 var(--s);margin-bottom:.7cqw}
.periodico .ant{font:800 3.7cqw/1.1 var(--s);color:var(--r)}
.periodico .ent{font:600 3.7cqw/1.25 var(--x);text-wrap:balance}
.periodico figcaption,.periodico .fue{font:500 2.35cqw/1.3 var(--s);color:#444}
.periodico .r{color:var(--r);fill:var(--r)}
.periodico .tres{display:grid;grid-template-columns:repeat(3,1fr);column-gap:4cqw;position:relative}
.periodico .col2{grid-column:span 2}
.periodico .fol{display:flex;align-items:flex-end;gap:2cqw;border-bottom:.9cqw double #141414;padding-bottom:1.3cqw;font:500 2.5cqw/1 var(--s);white-space:nowrap}
.periodico .fol b{font:700 6cqw/.74 var(--t)}
.periodico .fol .mini{font:700 3.5cqw/.9 "UnifrakturCook","Times New Roman",serif}
.periodico .fol strong{margin-left:auto;font:800 3.3cqw/.9 var(--s)}
.periodico .fol .ed{display:none}

.periodico .ore{display:flex;justify-content:space-between;font:500 2.5cqw/1 var(--s)}
.periodico h1{font-family:"UnifrakturCook","Old English Text MT","Times New Roman",serif;font-weight:700;line-height:1;text-align:center;white-space:nowrap;margin:.6cqw 0 1.6cqw}
.periodico .dob{border-top:.75cqw solid #141414;border-bottom:.2cqw solid #141414;height:1.45cqw;margin-bottom:2.2cqw;flex:none}
.periodico .p1 .tit{margin:.6cqw 0 2.4cqw}
.periodico .p1 figure{flex:1;min-height:30cqw;display:flex;flex-direction:column}
.periodico .gra{flex:1;min-height:0;width:100%;height:0;display:block}
.periodico .gra .sol{fill:var(--r)}
.periodico .gra text{font:600 20px var(--s);text-anchor:middle;fill:#141414}
.periodico .gra text.r{fill:var(--r);font-weight:800}
.periodico .p1 figcaption{padding:.8cqw 0 1.4cqw;border-bottom:.2cqw solid #141414;margin-bottom:1.8cqw}
.periodico .p1 .tres{column-gap:3.4cqw}
.periodico .p1 .col2{columns:2;column-gap:3.4cqw;column-rule:.2cqw solid #999}
.periodico :is(.p1 .col2,.txt,.notas,.p5) p{text-align:left;text-wrap:pretty}
.periodico .p1 aside{border-left:.2cqw solid #999;padding-left:2cqw;margin-left:-2cqw}
.periodico .p1 aside p{display:flex;gap:1.4cqw;text-indent:0;align-items:baseline;text-align:left;font:600 2.75cqw/1 var(--x);padding:.75cqw 0 .8cqw;border-top:.2cqw solid #999}
.periodico .p1 aside b{font:700 3.6cqw/.8 var(--t);color:var(--r)}
.periodico .p1 aside em{margin-left:auto;font-family:var(--t);font-weight:700;line-height:.8;white-space:nowrap}

.periodico .p2 .ant{margin-top:3cqw}
.periodico .num{font-family:var(--t);font-weight:700;line-height:.8;letter-spacing:-.03em;color:var(--r);white-space:nowrap;margin:2cqw 0 3cqw}
.periodico .cif{display:flex;align-items:flex-end;gap:3cqw}
.periodico .cif p{font:600 5.4cqw/1.08 var(--x);text-align:left;text-wrap:balance;padding-bottom:4.6cqw;flex:1}
.periodico .p2 .tit{border-top:.75cqw solid #141414;padding-top:2cqw}
.periodico .p2 .tit{margin-bottom:2.4cqw}
.periodico .mit{display:grid;grid-template-columns:1fr 1fr;column-gap:4cqw}
.periodico .gr{flex:1;min-height:0;border-top:.2cqw solid #141414;padding-top:2.2cqw}
.periodico .gr figure{display:flex;flex-direction:column;min-height:0}
.periodico .esf{flex:1;min-height:0;height:0;width:100%}
.periodico .esf text{font:600 36px var(--s);text-anchor:middle}
.periodico .esf .v{font:700 72px var(--t)}
.periodico .gr figcaption{text-align:center;padding-top:1.4cqw}
.periodico .gr .txt{border-left:.2cqw solid #999;padding-left:2cqw;margin-left:-2cqw}
.periodico .gr .txt h4{margin-top:1.4cqw}

.periodico .p3 .tit{margin:2.4cqw 0 1.4cqw}
.periodico .gfx{flex:1;min-height:0;display:flex;flex-direction:column;margin-top:2.4cqw;border-top:.2cqw solid #141414;padding-top:9.4cqw}
.periodico .gs{padding-top:13.8cqw}
.periodico .lienzo{flex:1;position:relative;border-bottom:.5cqw solid #141414}
.periodico .lienzo s{position:absolute;left:0;right:0;border-top:.16cqw solid #b5b5b5}
.periodico .lienzo em{position:absolute;left:0;bottom:.3cqw;font:500 2.4cqw/1 var(--s);color:#444;background:#fcfcfa;padding-right:.6cqw}
.periodico .lienzo .med{left:8cqw;border-top:.4cqw dashed #141414}
.periodico .bar{position:absolute;inset:0 0 0 8cqw;display:grid;grid-template-columns:repeat(12,1fr);align-items:end}
.periodico .bar i{position:relative;margin:0 .75cqw;background:radial-gradient(circle,#141414 36%,#0000 40%) 0 0/1.05cqw 1.05cqw #fcfcfa;min-height:.3cqw}
.periodico .bar .y{background:#141414}.periodico .bar .top{background:var(--r)}
.periodico .bar u{position:absolute;bottom:calc(100% + .7cqw);left:50%;transform:translateX(-50%);font:700 4cqw/1 var(--t);background:#fcfcfa;padding:0 .3cqw}
.periodico .call.sube{padding-bottom:5.6cqw}.periodico .sube::after{content:"";position:absolute;bottom:0;height:4.8cqw;border-left:.3cqw solid var(--r);left:50%}.periodico .sube.a::after{left:2.9cqw}.periodico .sube.b::after{left:auto;right:2.9cqw}
.periodico .call{position:absolute;bottom:100%;padding-bottom:.9cqw;display:flex;align-items:baseline;gap:1.4cqw;white-space:nowrap;transform:translateX(-50%)}
.periodico .call.a{transform:translateX(-2.9cqw)}.periodico .call.b{transform:translateX(calc(-100% + 2.9cqw));flex-direction:row-reverse}
.periodico .call b{font:700 8.4cqw/.8 var(--t);color:var(--r)}
.periodico .call span{font:600 2.8cqw/1 var(--s)}
.periodico .eje{display:grid;grid-template-columns:repeat(12,1fr);text-align:center;font:500 2.6cqw/1 var(--s);padding:1.2cqw 0 1.2cqw 8cqw}
.periodico .eje .y{font-weight:800}
.periodico .ley{display:flex;gap:4cqw;font:500 2.5cqw/1 var(--s);padding:.4cqw 0 2cqw}
.periodico .ley span{display:flex;align-items:center;gap:1cqw}
.periodico .ley i{width:2.4cqw;height:2.4cqw;background:#141414}
.periodico .ley .q2{background:radial-gradient(circle,#141414 36%,#0000 40%) 0 0/.8cqw .8cqw}
.periodico .ley .q3{height:0;width:4cqw;background:none;border-top:.4cqw dashed #141414}
.periodico .notas{border-top:.2cqw solid #141414;padding:1.8cqw 0}
.periodico .notas p{text-align:left}
.periodico .notas>div+div{border-left:.2cqw solid #999;padding-left:2cqw;margin-left:-2cqw}
.periodico .fue{border-top:.2cqw solid #141414;padding-top:1.1cqw;margin-top:auto}

.periodico .ran{font:800 3.3cqw/1.1 var(--s);color:var(--r);text-align:center;padding:2.2cqw 0 1.4cqw}
.periodico .p4 figure{position:relative;flex:1;min-height:0;display:flex}
.periodico .hem{width:100%;height:100%;min-height:0}
.periodico .cen{margin:auto;text-align:center}
.periodico .hem .n{font-family:var(--t);font-weight:700;text-anchor:middle;fill:#141414}
.periodico .hem .l{font:600 25px var(--s);text-anchor:middle;fill:#141414}
.periodico .cen b{display:block;font-family:var(--t);font-weight:700;line-height:.85}
.periodico .cen span{font:600 2.7cqw/1.3 var(--s)}
.periodico .e0{fill:var(--r);background:var(--r)}.periodico .e1{fill:#141414;background:#141414}
.periodico .e2{fill:url(#per-h1);stroke:#141414;stroke-width:2;background:repeating-linear-gradient(45deg,#141414 0 .36cqw,#fcfcfa .36cqw .7cqw)}
.periodico .e3{fill:#8d8d8d;background:#8d8d8d}
.periodico .e9{fill:#fcfcfa;stroke:#141414;stroke-width:2.4;background:#fcfcfa}
.periodico .ptd{display:grid;border-top:.2cqw solid #141414;margin-top:1.6cqw}
.periodico .ptd div{padding:1.6cqw 1cqw 1.6cqw 1.6cqw;font:600 2.7cqw/1.1 var(--s);overflow-wrap:anywhere}
.periodico .ptd div+div{border-left:.2cqw solid #999}.periodico .ptd div:first-child{padding-left:0}
.periodico .ptd i{display:inline-block;width:3cqw;height:3cqw;border-radius:50%;border:.25cqw solid #141414;margin-right:1.2cqw}
.periodico .ptd .e0{border-color:var(--r)}
.periodico .ptd b{font:700 7cqw/.9 var(--t)}.periodico .ptd small{font-size:.6em}
.periodico .ptd span{display:block;margin-top:.6cqw}
.periodico .p4 .tit{border-top:.75cqw solid #141414;padding-top:2cqw;margin-bottom:2.2cqw}
.periodico .dos p{break-inside:avoid;text-indent:0}.periodico .dos p:only-child{column-span:all}
.periodico .dos{columns:2;column-gap:4cqw;column-rule:.2cqw solid #999;margin-bottom:2cqw}

.periodico .cla{list-style:none;margin:0;padding:0;flex:1;min-height:0;display:flex;flex-direction:column;border-top:.2cqw solid #141414}
.periodico .cla li{flex:1;display:grid;grid-template-columns:7cqw 1fr 15cqw;column-gap:2cqw;align-items:center;border-bottom:.2cqw solid #999}.periodico .cla li:last-child{border:0}
.periodico .cla b{font:700 9cqw/.8 var(--t)}.periodico .cla p{font:600 3.6cqw/1.12 var(--x);text-align:left;text-indent:0}
.periodico .cla i{display:block;height:2.2cqw;margin-top:1.1cqw;background:repeating-linear-gradient(90deg,#141414 0 .22cqw,#0000 .22cqw .7cqw)}.periodico .cla .top i{background:var(--r)}.periodico .cla .top b,.periodico .cla .top em{color:var(--r)}
.periodico .cla em{font:700 6.4cqw/.85 var(--t);text-align:right}.periodico .cla small{display:block;font:500 2.5cqw/1.2 var(--s);color:#444;margin-top:.7cqw}

.periodico .lema{font:600 3.5cqw/1.2 var(--x);padding:1.2cqw 0;border-bottom:.2cqw solid #141414;text-align:center}
.periodico .lema small{font:500 2.35cqw/1 var(--s);color:#444;margin-left:2.4cqw}
.periodico .p5 article{display:flex;flex-direction:column}
.periodico .p5 .uno{flex:1;padding:1.8cqw 0;min-height:0}
.periodico .cu{display:flex;align-items:flex-end;gap:3cqw}.periodico .cu .ant{white-space:nowrap}
.periodico .cu .tira{flex:1;height:6cqw}
.periodico .h1 .cu{flex:1;flex-direction:column;align-items:stretch;gap:2.2cqw;min-height:0}.periodico .h1 .tira{height:auto}
.periodico :is(.h2,.h3) .uno .cu{flex:1;min-height:5cqw;max-height:22cqw}.periodico :is(.h2,.h3) .uno .tira{height:100%}
.periodico .tira{display:grid;grid-template-columns:repeat(12,1fr);gap:.7cqw;align-items:end;border-bottom:.3cqw solid #141414}
.periodico .tira i{background:repeating-linear-gradient(0deg,#141414 0 .22cqw,#0000 .22cqw .7cqw)}
.periodico .tira .y{background:var(--r)}
.periodico .p5 .tit{margin:.8cqw 0 1.6cqw}
.periodico .par{display:grid;grid-template-columns:1fr 1fr;column-gap:6cqw;border-top:.2cqw solid #141414;padding:1.8cqw 0}
.periodico .par .med+.med{border-left:.2cqw solid #999;padding-left:3cqw;margin-left:-3cqw}
.periodico .h2 .uno+.uno{border-top:.2cqw solid #141414}
.periodico .neg{background:#141414;color:#fcfcfa;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:2cqw 0 1.6cqw;margin-top:auto}
.periodico .neg b{display:block;font-family:var(--t);font-weight:700;line-height:.9}
.periodico .neg span{font:600 2.8cqw/1.3 var(--s)}
.periodico .neg div+div{border-left:.2cqw solid #777}
`,
  tarjetas: (d, c) => { const k = lee(d, c); return [portada, cifra, k.conM && meses, k.con4 && (d.pub ? publico : vistos), contra].filter(Boolean).map(t => t(d, c, k)); }
};
})();
