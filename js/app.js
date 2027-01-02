(() => {
const URL_PUBLICA = 'linkrecap.pages.dev'; // dirección que sale en el texto del post
const ESTILOS = ['periodico', 'terminal', 'noventas'];
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, x => `&#${x.charCodeAt(0)};`);
const EJEMPLO = {tipo: 'persona', n: 'Marta', ano: 2026, cub: 12, posts: 2, imp: 610, seg: 140, mas: 31, m: [0, 0, 0, 0, 380, 40, 150, 20, 10, 10, 0, 0], top: [], h: [['Mayo', 'Dejé la banca por la educación'], ['Julio', 'Máster terminado']], pub: {alc: 402, z: [['Valencia', 41], ['Madrid', 12], ['Castellón', 9]], desde: '1/1/2026', hasta: '31/12/2026'}};
let D = null, postTocado = false;

for (const i of ESTILOS) {
  const s = document.createElement('style'); s.textContent = PLANTILLAS[i].css; document.head.append(s);
}
// Cada copia de una tarjeta lleva sus propios id de SVG: si se repiten, un dibujo oculto deja sin trama a los demás
let copia = 0, id = 'periodico';
const tarjeta = (i, h) => { const k = `-k${++copia}`; return `<article class="c ${i}">${h.replace(/\bid="([\w-]+)"/g, `id="$1${k}"`).replace(/url\(#([\w-]+)\)/g, `url(#$1${k})`)}</article>`; };
const portada = (i, d) => tarjeta(i, PLANTILLAS[i].tarjetas(d, cuento(d))[0]);
const CORTO = {periodico: 'Periódico', terminal: 'Terminal', noventas: 'Code URV'};
$('abanico').innerHTML = ESTILOS.map(i => `<button type="button" tabindex="-1" data-estilo="${i}" aria-label="Estilo ${CORTO[i]}"><span aria-hidden="true"></span></button>`).join('');
$('nombres').innerHTML = ESTILOS.map(i => `<button type="button" data-estilo="${i}">${CORTO[i]}</button>`).join('');
$('paginas').innerHTML = ['Portada', 'Balance', 'Meses', 'Público', 'Titulares'].map(x => `<button type="button"><span aria-hidden="true"></span>${x}</button>`).join('');
// Las tres barajas enseñan la misma página, para comparar estilos sin empezar nada
const pagina = n => {
  [...$('abanico').children].forEach((b, k) => { const e = ESTILOS[k]; b.firstChild.innerHTML = tarjeta(e, PLANTILLAS[e].tarjetas(EJEMPLO, cuento(EJEMPLO))[n]); });
  [...$('paginas').children].forEach((b, k) => b.setAttribute('aria-pressed', k === n));
};
$('estilos').innerHTML = ESTILOS.map(i => `<label><input type="radio" name="estilo" value="${i}"><span class="w-mini" aria-hidden="true"></span><b>${CORTO[i]}</b></label>`).join('');
const IDEAS = ['Nuevo trabajo', 'Terminé los estudios', 'Mi primera charla', 'Lancé un proyecto'], IDEAS_PAGINA = ['Primer evento', 'Nuevo equipo', 'Lanzamos un proyecto', 'Ganamos un premio'];
$('hitos').innerHTML = [0, 1, 2].map(i => `<div class="w-hito"><div class="w-fila"><select aria-label="Cuándo, momento ${i + 1}"><option>Todo el año</option>${MES.map(m => `<option>${M(m)}</option>`).join('')}</select><button type="button" class="w-sube" ${i ? '' : 'hidden'}>Poner en portada</button><span class="w-tag" ${i ? 'hidden' : ''}>Titular de tu portada</span><button type="button" class="w-quita" aria-label="Quitar momento ${i + 1}" ${i ? '' : 'hidden'}>Quitar</button></div><input maxlength="45" aria-label="Momento ${i + 1}" placeholder="${['Escríbelo como un titular', 'Otro momento', 'Y uno más'][i]}"></div>`).join('') + `<p class="w-ideas" id="ideas">${IDEAS.map(x => `<button type="button">${x}</button>`).join('')}</p>`;
const hitos = [...document.querySelectorAll('.w-hito')], cuando = x => x.querySelector('select'), que = x => x.querySelector('input');
const estilo = () => id;
const viste = i => {
  id = i; document.documentElement.style.setProperty('--f', PLANTILLAS[i].fondo);
  document.querySelector(`[name=estilo][value=${i}]`).checked = true;
  const n = ESTILOS.indexOf(i); [...$('abanico').children].forEach((b, k) => { b.dataset.pos = (n - k + 3) % 3; b.setAttribute('aria-pressed', k === n); $('nombres').children[k].setAttribute('aria-pressed', k === n); });
  const hs = PLANTILLAS[i].tarjetas(EJEMPLO, cuento(EJEMPLO)); [...$('paginas').children].forEach((b, k) => b.firstChild.innerHTML = tarjeta(i, hs[k]));
};
const PEST = ['historia', 'numeros', 'post'];
const pestana = x => { $('otros').hidden = x === 'post' || !$('manda').hidden; PEST.forEach(p => { const si = p === x; $(`p-${p}`).hidden = !si; $(`t-${p}`).setAttribute('aria-selected', si); $(`t-${p}`).tabIndex = si ? 0 : -1; }); };
// Solo lo que hace falta rellenar: los huecos vacíos no se enseñan hasta pedirlos
let huecos = 1;
const ordena = () => { hitos.forEach((x, i) => x.hidden = i >= huecos); $('mas').hidden = huecos > 2; $('ideas').hidden = !!que(hitos[0]).value.trim(); };
const pon = l => hitos.forEach((x, i) => { const h = l[i] || ['Todo el año', '']; cuando(x).value = h[0]; que(x).value = h[1]; });
const lista = () => hitos.slice(0, huecos).map(x => [cuando(x).value, que(x).value]);
const falta = () => !D || !D.sinM ? null : !entero('c-imp') ? ['c-imp', 'impresiones'] : !entero('c-seg') ? ['c-seg', 'seguidores'] : null;
const entero = i => +$(i).value.replace(/\D/g, '') || 0;
const perfil = () => {
  const d = {...D, n: $('nombre').value.trim() || (nos(D) ? 'nuestra página' : 'mi perfil')};
  if (D.sinM) { Object.assign(d, {imp: entero('c-imp'), posts: entero('c-posts'), seg: entero('c-seg') || null}); d.mas = d.seg ? Math.min(entero('c-mas'), d.seg) : null; }
  d.h = lista().map(x => [x[0], x[1].trim()]).filter(x => x[1]);
  if (!d.h.length) d.h = [['Todo el año', `${Mi(d)} ${d.ano} en portada`]];
  if (d.top.length) d.top = d.top.map((t, i) => [t[0], ($('tops').children[i].value.trim() || t[1]), t[2]]);
  return d;
};
const tarjetas = d => PLANTILLAS[estilo()].tarjetas(d, cuento(d));
// Tres propuestas de texto. Solo usan lo que la persona ha escrito o lo que dice su Excel
const numerosDe = d => `${d.posts ? `${f(d.posts)} ${d.posts === 1 ? 'publicación' : 'publicaciones'} y ` : ''}${f(d.imp)} impresiones`;
// Las páginas de empresa o asociación hablan en plural
const nos = d => d.tipo === 'empresa', mi = d => nos(d) ? 'nuestro' : 'mi', Mi = d => nos(d) ? 'Nuestro' : 'Mi';
const TONOS = {
  historia: ['Historia', d => [`Si ${mi(d)} ${d.ano} fuera un periódico, la portada diría: «${d.h[0][1]}».`, ...(d.h.length > 1 ? ['', `También lo ${nos(d) ? 'recordaremos' : 'recordaré'} por:`, ...d.h.slice(1).map(h => `- ${h[1]}${h[0] === 'Todo el año' ? '' : ` (${h[0].toLowerCase()})`}`)] : []), '', `${d.posts && d.posts <= 12 ? 'No hace falta publicar mucho para tener un año que contar. En ' + mi(d) + ' caso' : 'En números'}: ${numerosDe(d)}.`, '', `¿Cuál sería tu titular de ${d.ano}?`]],
  cifras: ['Con cifras', d => [`${Mi(d)} ${d.ano} en LinkedIn, en portada:`, '', ...d.h.map(h => `- ${h[0]}: ${h[1]}`), '', `En números: ${numerosDe(d)}.${d.mas ? ` ${d.mas === 1 ? 'Una persona nueva' : `${f(d.mas)} personas nuevas`} por aquí. ¡Gracias!` : ''}`]],
  breve: ['Breve', d => [`${Mi(d)} ${d.ano} en un titular: «${d.h[0][1]}».`, '', '¿Y el tuyo?']],
};
let tono = 'historia', formato = 'pdf', listo = null;
const textoPost = d => [...TONOS[tono][1](d), '', `Lo ${nos(d) ? 'hemos' : 'he'} hecho gratis con Linkrecap: ${URL_PUBLICA}`].join('\n');
const FORMATOS = {
  pdf: ['Carrusel', 'Un PDF que se pasa página a página.', 'pdf', 'Descargar carrusel', 'Elige añadir un documento y sube el PDF. Ponle de título «Mi año en portada».'],
  video: ['Vídeo', 'Las tarjetas pasan solas.', 'mp4', 'Descargar vídeo', 'Elige añadir contenido multimedia y sube el vídeo.'],
  collage: ['Collage', 'Una sola imagen con todas.', 'png', 'Descargar collage', 'Elige añadir una foto y sube el collage.'],
  png: ['Sueltas', 'Un ZIP con cada imagen.', 'zip', 'Descargar imágenes', 'Descomprime el ZIP, elige añadir fotos y selecciónalas todas a la vez, en orden.'],
};
$('formatos').innerHTML = Object.entries(FORMATOS).map(([k, x]) => `<label><input type="radio" name="formato" value="${k}"${k === 'pdf' ? ' checked' : ''}><i class="w-ico w-i-${k}" aria-hidden="true"><u></u><u></u><u></u></i><span><strong>${x[0]}${k === 'pdf' ? ' <em>Recomendado</em>' : ''}</strong><small>${x[1]}</small></span></label>`).join('');
$('tonos').innerHTML = Object.entries(TONOS).map(([k, x]) => `<button type="button" data-tono="${k}" aria-pressed="${k === tono}">${x[0]}</button>`).join('');
const ofrece = () => {
  const F = FORMATOS[formato], no = falta(); $('baja').textContent = no ? `Falta: ${no[1]}` : F[3];
  $('pasos').innerHTML = ['Descarga el archivo y copia el texto.', `<a href="https://www.linkedin.com/feed/" target="_blank" rel="noopener">Abre LinkedIn</a> y crea una publicación.`, D && nos(D) ? F[4].replace('«Mi año', '«Nuestro año') : F[4], 'Pega el texto y publica.'].map(x => `<li>${x}</li>`).join('');
};
const olvida = () => { listo = null; $('manda').hidden = true; $('otros').hidden = !$('p-post').hidden; };
const pinta = () => {
  if (!D) return;
  olvida(); const no = falta(), d = perfil(), t = $('tarjetas'), x = t.scrollLeft;
  t.innerHTML = tarjetas(no ? {...d, imp: d.imp || 0, seg: d.seg || 0, mas: d.mas || 0} : d).map(h => tarjeta(id, h)).join(''); t.scrollLeft = meta < 0 ? x : Math.min(meta, t.children.length - 1) * paso();
  document.querySelectorAll('.w-mini').forEach((m, i) => m.innerHTML = portada(ESTILOS[i], d));
  ofrece();
  $('delano').textContent = `El ${d.ano} de`;
  if (!postTocado) $('post').value = textoPost(d);
  ordena(); cual();
};
const paso = () => $('tarjetas').children[1].offsetLeft - $('tarjetas').children[0].offsetLeft;
const cual = () => { const t = $('tarjetas'), n = t.children.length, fin = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4; $('cual').textContent = `${t.scrollLeft > 4 && fin ? n : Math.min(n, Math.round(t.scrollLeft / paso()) + 1)} de ${n}`; };
const suave = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
let meta = -1; // tarjeta a la que va la vista mientras se escribe en su campo
const ve = n => { meta = n; const t = $('tarjetas'); t.scrollTo({left: Math.min(n, t.children.length - 1) * paso(), behavior: suave()}); };
const mover = n => { meta = -1; $('tarjetas').scrollBy({left: n * paso(), behavior: suave()}); };

const abre = (d, aviso) => {
  D = d; postTocado = false; meta = -1; $('estado').classList.remove('w-dice'); $('estado').textContent = 'Un solo archivo con todas las tarjetas.'; $('inicio').hidden = true; $('taller').hidden = $('otra').hidden = false; $('error').hidden = true;
  $('cifras').hidden = !d.sinM; $('aviso').hidden = !aviso; $('aviso').textContent = aviso || ''; $('nombre').value = d.n || '';
  pon(d.h || []); huecos = Math.max(1, (d.h || []).length); document.body.classList.add('w-editando');
  $('leidas').hidden = !!d.sinM;
  $('recuerdo').textContent = `¿Qué ${nos(d) ? 'recordaréis' : 'recordarás'} del año?`; [...$('ideas').children].forEach((b, i) => b.textContent = (nos(d) ? IDEAS_PAGINA : IDEAS)[i]);
  $('resumen').innerHTML = [['Impresiones', d.imp], ['Publicaciones', d.posts], ['Seguidores', d.seg], ['Seguidores nuevos', d.mas]].filter(x => x[1] != null).map(x => `<div><dt>${x[0]}</dt><dd>${f(x[1])}</dd></div>`).join('');
  pestana(d.sinM ? 'numeros' : 'historia');
  $('titulos').hidden = !d.top.length; $('tops').innerHTML = d.top.map((t, i) => `<input maxlength="45" aria-label="Título del post ${i + 1}" value="${esc(t[1])}">`).join('');
  $('tarjetas').scrollLeft = 0; pinta(); scrollTo(0, 0);
};
const fallo = t => { if (D) { $('aviso').textContent = t; $('aviso').hidden = false; $('p-historia').parentNode.scrollTop = 0; return; } $('error').textContent = t; $('error').hidden = false; };
const lee = async a => {
  if (!a) return; $('error').hidden = true;
  if (/\.(zip|csv)$/i.test(a.name)) return fallo('Este archivo parece el de «Descargar mis datos», que no trae tus impresiones. Necesitas el Excel que sale al pulsar Exportar en tus estadísticas de contenido.');
  try {
    const d = perfilDesde(await leerLibro(new Uint8Array(await a.arrayBuffer())));
    if (!d.imp) return fallo('Este Excel no tiene impresiones de ningún mes. Prueba a exportar un periodo más largo.');
    const dia = x => `${x[0]} de ${MES[x[1] - 1]}`, av = [];
    if (d.fin[1] < 12 || d.fin[0] < 31) av.push(`Tu Excel tiene datos de ${d.ano} del ${dia(d.ini)} al ${dia(d.fin)}. Si quieres el año completo, exporta uno nuevo cuando acabe diciembre.`);
    else if (d.ini[0] + d.ini[1] > 2) av.push(`Tu Excel empieza el ${dia(d.ini)}, así que lo anterior no está en las cifras. Pasa al exportar los últimos 365 días con el año ya acabado.`);
    if (d.tope) av.push('LinkedIn solo incluye 50 publicaciones en el Excel, así que puede que publicaras más de las que salen.');
    if (d.tipo === 'empresa') av.push('Es de una página, así que no trae seguidores ni público: en su lugar verás los posts más vistos.');
    const n = /^AnalisisConjunto_([^_]+)_/i.exec(a.name); if (n) d.n = n[1].split(' ')[0].slice(0, 18);
    if (D) { const n = $('nombre').value.trim(), h = lista().filter(x => x[1].trim()), post = postTocado && $('post').value; if (n) d.n = n; d.h = h; abre(d, av.join(' ') || 'Excel leído. Tus textos siguen aquí.'); if (post) { postTocado = true; $('post').value = post; } }
    else abre(d, av.join(' '));
  } catch (e) {
    console.error(e);
    fallo(e.message === 'sin-datos' ? 'No encuentro las impresiones por día. Comprueba que sea el Excel de todo tu contenido y no el de un solo post.' : 'No he podido leer este archivo. Tiene que ser el Excel (.xlsx o .xls) tal como lo descargas de tus estadísticas.');
  }
};
$('archivo').onchange = $('archivo2').onchange = e => { lee(e.target.files[0]); e.target.value = ''; };
for (const [t, si] of [['dragenter', 1], ['dragover', 1], ['dragleave', 0], ['drop', 0]]) document.addEventListener(t, e => { e.preventDefault(); $('suelta').classList.toggle('w-encima', !!si); $('tengo').classList.toggle('w-encima', !!si); if (t === 'drop' && (!D || D.sinM)) lee(e.dataTransfer.files[0]); });
const hoy = new Date();
const aMano = aviso => abre({tipo: 'persona', sinM: true, ano: hoy.getFullYear() - (hoy.getMonth() < 6 ? 1 : 0), cub: 12, m: Array(12).fill(0), imp: 0, posts: 0, seg: null, mas: null, pub: null, top: []}, aviso);
$('mano').onclick = () => aMano('Con las cifras a mano salen tres tarjetas. Las de los meses y el público necesitan el Excel.');
$('prepara').onclick = () => { aMano('Ve escribiendo tu historia. Cuando tengas el Excel, suéltalo en esta página o súbelo en «Tus números».'); pestana('historia'); };
$('ejemplo').onclick = () => abre({...EJEMPLO}, 'Marta es un perfil inventado. Cambia lo que quieras para ver cómo reacciona.');
// No deja rastro del recap anterior en la página
$('otra').onclick = () => { D = null; postTocado = false; olvida(); pon([]); huecos = 1; $('form').querySelectorAll('input:not([type]),input[type=text],textarea').forEach(x => x.value = ''); for (const i of ['tops', 'tarjetas', 'resumen', 'aviso']) $(i).textContent = ''; document.querySelectorAll('.w-mini').forEach(x => x.textContent = ''); $('inicio').hidden = false; $('taller').hidden = $('otra').hidden = true; document.body.classList.remove('w-editando'); scrollTo(0, 0); };
$('form').oninput = e => { if (e.target.name === 'estilo') return; if (e.target.name === 'formato') { formato = e.target.value; olvida(); ofrece(); return; } if (e.target.id === 'post') postTocado = true; else pinta(); };
$('form').onsubmit = e => e.preventDefault();
$('tarjetas').onscroll = cual; $('ant').onclick = () => mover(-1); $('sig').onclick = () => mover(1); addEventListener('resize', () => D && cual());
$('tarjetas').onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); mover(e.key === 'ArrowRight' ? 1 : -1); } };
const baja = async () => {
  $('estado').classList.add('w-dice');
  const no = falta(); if (no) { $('estado').textContent = `Escribe tus ${no[1]} para poder descargar.`; pestana('numeros'); $(no[0]).focus(); return; }
  const d = perfil(), nombre = `linkrecap-${d.ano}`, F = FORMATOS[formato], di = t => { $('estado').textContent = t; }; $('baja').disabled = true;
  try {
    const hs = tarjetas(d), va = (i, n) => di(`Preparando la tarjeta ${i} de ${n}…`); let b;
    if (formato === 'pdf' || formato === 'png') b = await exportar(formato, estilo(), hs, nombre, va);
    else {
      const l = [], datos = {fondo: PLANTILLAS[estilo()].fondo, titulo: /^(mi perfil|nuestra página)$/.test(d.n) ? `${Mi(d)} ${d.ano}` : `El ${d.ano} de ${d.n}`, url: URL_PUBLICA};
      for (const [i, h] of hs.entries()) { va(i + 1, hs.length); l.push(await lienzoDe(estilo(), h)); }
      if (formato === 'collage') { di('Montando el collage…'); const c = await collage(l, datos); b = await new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('lienzo')), 'image/png')); }
      else b = await video(l, datos, k => di(`Montando el vídeo, ${Math.round(k * 100)} %`));
    }
    const fichero = new File([b], `${nombre}.${F[2]}`, {type: b.type});
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fichero.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    di('Descargado. En «Compartir» tienes el texto y los pasos.');
    // En el móvil se puede mandar directo a la app
    if (formato !== 'png' && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({files: [fichero]})) { listo = fichero; $('manda').hidden = false; $('otros').hidden = true; }
  } catch (e) { console.error(e); di(e.message === 'sin-video' ? 'Este navegador no puede crear el vídeo. Prueba el carrusel o el collage.' : 'No se ha podido crear el archivo. Comprueba la conexión y vuelve a intentarlo.'); }
  $('baja').disabled = false;
};
$('manda').onclick = () => { if (listo) navigator.share({files: [listo], text: $('post').value}).catch(() => {}); };
$('otros').onclick = () => { pestana('post'); $('p-post').scrollIntoView({block: 'nearest'}); document.querySelector('[name=formato]:checked').focus(); };
$('tonos').onclick = e => { const b = e.target.closest('button'); if (!b) return; tono = b.dataset.tono; postTocado = false; [...$('tonos').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('post').value = textoPost(perfil()); };
hayVideo().then(c => { if (!c) { const i = document.querySelector('[name=formato][value=video]'); i.disabled = true; i.closest('label').querySelector('small').textContent = 'Este navegador no puede crearlo.'; } });
$('abanico').onclick = $('nombres').onclick = e => { const b = e.target.closest('button'); if (b) viste(b.dataset.estilo); };
$('estilos').onchange = e => { viste(e.target.value); pinta(); };
PEST.forEach((p, i) => { $(`t-${p}`).onclick = () => pestana(p); $(`t-${p}`).onkeydown = e => { const s = {ArrowRight: 1, ArrowLeft: 2}[e.key]; if (s) { const q = PEST[(i + s) % 3]; pestana(q); $(`t-${q}`).focus(); } }; });
$('mas').onclick = () => { huecos++; ordena(); que(hitos[huecos - 1]).focus(); };
$('ideas').onclick = e => { const b = e.target.closest('button'); if (b) { que(hitos[0]).value = b.textContent; pinta(); que(hitos[0]).focus(); } };
hitos.forEach((x, i) => {
  x.querySelector('.w-sube').onclick = () => { const l = lista(); l.unshift(...l.splice(i, 1)); pon(l); pinta(); ve(0); que(hitos[0]).focus(); };
  x.querySelector('.w-quita').onclick = () => { const l = lista(); l.splice(i, 1); huecos--; pon(l); pinta(); que(hitos[Math.max(0, i - 1)]).focus(); };
});
// Al entrar en un campo, la vista previa va a la tarjeta que ese campo cambia. Y al revés: tocar una tarjeta lleva a su campo
$('form').addEventListener('focusin', e => { const t = e.target, n = t.id === 'nombre' || hitos[0].contains(t) ? 0 : $('hitos').contains(t) ? 9 : $('cifras').contains(t) ? 1 : $('tops').contains(t) ? 3 : -1; if (n >= 0 && t.matches('input,select')) ve(n); });
for (const t of ['pointerdown', 'wheel', 'touchstart']) $('tarjetas').addEventListener(t, () => { meta = -1; }, {passive: true});
$('tarjetas').onclick = e => {
  const c = e.target.closest('.c'); if (!c) return; const n = [...$('tarjetas').children].indexOf(c), fin = n === $('tarjetas').children.length - 1;
  if (!n || fin) { pestana('historia'); que(hitos[fin ? huecos - 1 : 0]).focus(); } else { pestana('numeros'); const i = $('p-numeros').querySelector(n === 1 ? '#cifras:not([hidden]) input' : '#tops input'); if (i) i.focus(); ve(n); }
};
const gira = n => viste(ESTILOS[(ESTILOS.indexOf(id) + n + 3) % 3]);
$('antes').onclick = () => gira(-1); $('luego').onclick = () => gira(1);
$('paginas').onclick = e => { const b = e.target.closest('button'); if (b) pagina([...$('paginas').children].indexOf(b)); };
viste('periodico'); pagina(0);
$('baja').onclick = baja;
$('copia').onclick = async () => { try { await navigator.clipboard.writeText($('post').value); } catch { $('post').select(); document.execCommand('copy'); } $('copia').textContent = 'Copiado'; setTimeout(() => $('copia').textContent = 'Copiar texto', 1800); };
})();
