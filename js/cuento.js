// Reglas que convierten los datos en titulares. Compartido por todas las plantillas.
// Perfil: n nombre, posts, imp impresiones 2026, seg seguidores totales, mas seguidores nuevos,
// m impresiones por mes (12), h hitos [cuándo, texto], de 1 a 3.
// pub: datos del público. Vienen en un único total, sin desglose por fechas, así que SIEMPRE se enseñan con su rango (rango(d)).
//   alc personas alcanzadas, z zonas [nombre, %], desde y hasta, tomadas del propio Excel.
// Las páginas de empresa no traen seguidores ni público en su Excel de contenido: seg, mas y pub valen null
//   y la cuarta tarjeta pasa a ser top, los posts más vistos: [cuándo, título, impresiones], de mayor a menor.
// sinM: true si no hay desglose por meses (cifras escritas a mano). ano: el año del resumen.
// cuento(d) devuelve pic (índices de meses altos), meses [titular, regla], num [titular, cifra, pie, regla].
window.PLANTILLAS={};
const MES='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),N='cero un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' ');
const f=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.'),M=s=>s[0].toUpperCase()+s.slice(1);
// Reglas: de los datos al titular
const numeros=d=>{const k=d.seg?d.mas/d.seg:0;
// Proporción de seguidores nuevos: [desde, titular, regla, partes, de]
const R=[[.95,'Casi todos los seguidores llegaron este año','Al menos el 95 % son nuevos',3,3],[.7,'Tres de cada cuatro seguidores llegaron este año','Entre el 70 y el 80 % son nuevos',3,4],[.63,'Dos de cada tres seguidores llegaron este año','Entre el 63 y el 70 % son nuevos',2,3],[.55,'Más de la mitad de los seguidores llegaron este año','Entre el 55 y el 63 % son nuevos',2,3],[.45,'La mitad de los seguidores llegaron este año','Entre el 45 y el 55 % son nuevos',1,2],[.38,'Dos de cada cinco seguidores llegaron este año','Entre el 38 y el 45 % son nuevos',2,5],[.29,'Uno de cada tres seguidores llegó este año','Entre el 29 y el 38 % son nuevos',1,3]];
if(k>=.8&&k<.95)R.unshift([.8,'La gran mayoría de los seguidores llegaron este año','Entre el 80 y el 95 % son nuevos',4,5]);
const r=R.find(x=>k>=x[0]);
const num=r?[r[1],'+'+f(d.mas),`hasta ser ${f(d.seg)}`,r[2],r[3],r[4]]:[!d.posts?'El perfil se movió sin publicar':d.posts==1?'Un post bastó':`${M(N[d.posts]||f(d.posts))} posts bastaron`,f(d.imp),'impresiones en todo el año','Pocos posts: se cuenta lo que consiguieron, no lo que falta'];
return num};
const cuento=d=>{if(d.sinM)return{pic:[],meses:['',''],num:numeros(d)};const max=Math.max(...d.m),pic=d.m.map((v,i)=>v>=max*.35?i:-1).filter(i=>i>=0),ver=(d.m[5]+d.m[6]+d.m[7])/d.imp,min=MES[d.m.indexOf(Math.min(...d.m))];
const igual=Math.min(...d.m)>=max*.8;const meses=igual?['Doce meses sin bajar el ritmo','Todos los meses se parecen']:pic.length>8?[`${M(N[pic.length])} meses arriba y ${min} para respirar`,'Casi todos los meses altos: se nombra el que descansa']:pic.length==1?[`Todo pasó en ${MES[pic[0]]}`,'Un solo mes destaca']:pic.length==2?[`Todo pasó entre ${MES[pic[0]]} y ${MES[pic[1]]}`,'Dos meses destacan']:[`${M(N[pic.length])} meses altos${ver<.1?' y un verano tranquilo':''}`,`${M(N[pic.length])} meses destacan${ver<.1?' y el verano baja del 10 %':''}`];
return{pic,meses,num:numeros(d)}};
const rango=d=>`Datos del ${d.pub.desde} al ${d.pub.hasta}`;
Object.assign(window,{rango,MES,N,f,M,cuento});
