{
const e=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const cab=(s,d)=>`<div class="cab">~/${d.ano} $ ${s}</div>`,fila=(a,v,max,b)=>`<div class="fila"><span>${e(a)}</span><i style="width:${v/max*100}%"></i><b>${b}</b></div>`;
PLANTILLAS.terminal={nombre:'Terminal',fondo:'#123524',
css:`
.terminal.c{background:#07130d;color:#d6f5df}
.terminal>div{font:500 4.3cqw/1.45 "JetBrains Mono",Consolas,monospace;position:absolute;inset:0;padding:7cqw;display:flex;flex-direction:column}
.terminal h2,.terminal p,.terminal ul{margin:0;padding:0;list-style:none}
.terminal .cab{font-size:3.9cqw;color:#6fe39a;margin-bottom:6cqw}
.terminal h2{font-weight:800;font-size:10.2cqw;line-height:1.12;text-wrap:balance;overflow-wrap:break-word}.terminal h2.m{font-size:8.4cqw}
.terminal .big{font-weight:800;font-size:25cqw;line-height:1;color:#6fe39a;margin-top:auto;letter-spacing:-.06em}
.terminal .pie{margin-top:4cqw}.terminal .ran{font-size:3.4cqw;color:#ffcf5c;margin-top:auto}
.terminal .fila{display:grid;grid-template-columns:var(--a,9cqw) 1fr 14cqw;gap:2cqw;align-items:center;font-size:3.8cqw;line-height:1.52}
.terminal .fila i{display:block;height:3.6cqw;background:repeating-linear-gradient(90deg,#6fe39a 0 1.8cqw,#0000 1.8cqw 2.3cqw)}.terminal .fila b{text-align:right;font-weight:500}
.terminal li{padding:2.6cqw 0;font-size:5.2cqw;line-height:1.3;font-weight:800;overflow-wrap:break-word}.terminal li small{display:block;font-weight:500;font-size:3.7cqw;color:#ffcf5c}
.terminal ol{list-style:none;margin:5cqw 0 0;padding:0}.terminal ol li{display:grid;grid-template-columns:17cqw 1fr;column-gap:2cqw;padding:0 0 3.2cqw;font-weight:500;font-size:4.2cqw;line-height:1.25}.terminal ol b{color:#6fe39a;font-weight:800;font-size:5cqw;line-height:1.05}.terminal ol i{grid-column:1/-1;height:2cqw;margin-top:1.2cqw;background:repeating-linear-gradient(90deg,#6fe39a 0 1.8cqw,#0000 1.8cqw 2.3cqw)}
.terminal .cur{display:inline-block;width:5cqw;height:9cqw;background:#6fe39a;vertical-align:-1.4cqw;margin-left:2cqw}`,
tarjetas:(d,c)=>[
`${cab('whoami',d)}<p>${e(d.n)}, ${d.ano}<br>${f(d.posts)} ${d.posts==1?'publicación':'publicaciones'}<br>${f(d.imp)} impresiones</p><h2 style="margin-top:auto">${e(d.h[0][1])}<span class="cur"></span></h2>`,
`${cab(c.num[1][0]=='+'?'wc -l seguidores':'cat impresiones',d)}<h2>${c.num[0]}</h2><div class="big">${c.num[1]}</div><p class="pie">${c.num[2]}</p>`,
d.sinM?'':`${cab('./meses.sh',d)}<h2 class="m" style="margin-bottom:auto">${c.meses[0]}</h2><div>${d.m.map((v,i)=>fila(MES[i].slice(0,3),v,Math.max(...d.m),f(v))).join('')}</div>`,
d.pub&&d.pub.z[0]?`${cab('traceroute publico',d)}<h2 class="m">Mi público está sobre todo en ${e(d.pub.z[0][0])}</h2><div style="--a:27cqw;margin-top:7cqw">${d.pub.z.map(z=>fila(z[0],z[1],d.pub.z[0][1],z[1]+' %')).join('')}</div><p class="pie">${f(d.pub.alc)} personas alcanzadas</p><p class="ran"># ${rango(d)}</p>`
:!(d.top||[])[0]?'':`${cab('sort -rn posts | head -'+Math.min(5,d.top.length),d)}<h2 class="m">Lo más visto</h2><ol>${d.top.slice(0,5).map(t=>`<li><b>${f(t[2])}</b><span>${e(t[1])}</span><i style="width:${t[2]/d.top[0][2]*100}%"></i></li>`).join('')}</ol><p class="ran"># impresiones de cada post</p>`,
`${cab('git log --hitos',d)}<h2>Lo que ${d.tipo==='empresa'?'recordaremos':'recordaré'}</h2><ul style="margin-top:4cqw">${d.h.map(h=>`<li><small>${e(h[0].toLowerCase())}</small>${e(h[1])}</li>`).join('')}</ul><p class="ran"># hecho con linkrecap</p>`
].filter(Boolean).map(x=>`<div>${x}</div>`)};
}
