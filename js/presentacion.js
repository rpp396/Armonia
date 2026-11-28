// Dictado Armónico · Presentación: una animación con sonido (unos 11 s, todo en Do mayor) que recorre los nueve temas con un gesto
// cada uno, en un <dialog> modal (marcado en index.html). Sale la primera vez antes de la guía (inicio.js) y se vuelve a ver con
// «Ver la presentación» en la portada. El sonido solo arranca al pulsar «Escuchar» y suena con tocar(), con el instrumento elegido.
// Script clásico: comparte el ámbito global con los demás de js/. Lo de arriba no toca el DOM (las pruebas lo cargan).
'use strict';

/* ---------- Los gestos ---------- */
// st: paso diatónico (do4 = 28; la línea superior, fa5, = 38); s: casilla (0 a 7); d: retraso visual en décimas de segundo (clase pr-dN);
// c: color (t tinta, a azul, r rojo). sonido: [{t, m:[midi], d, v, r}], el formato de las secuencias de la app.
const PRESENTACION=[
  {nums:[1],t:0,etiqueta:'Tema I',titulo:'Intervalos',cifra:'5j',detalle:'do – sol, 7 semitonos',
    notas:[{st:28,s:1.5,d:0,c:'t'},{st:32,s:5,d:4,c:'a'}],
    sonido:[{t:0,m:[60],d:0.5},{t:0.45,m:[67],d:0.65}]},
  {nums:[2],t:1.15,etiqueta:'Tema II',titulo:'Tríadas',cifra:'C',detalle:'do, mi y sol, por terceras',
    notas:[{st:28,s:3.5,d:0,c:'t'},{st:30,s:3.5,d:1,c:'t'},{st:32,s:3.5,d:3,c:'t'}],
    sonido:[{t:0,m:[60],d:1},{t:0.14,m:[64],d:0.86},{t:0.28,m:[67],d:0.72}]},
  {nums:[3],t:2.3,etiqueta:'Tema III',titulo:'Tétradas',cifra:'Cmaj7',detalle:'la tríada y su séptima mayor',
    notas:[{st:28,s:3.5,d:0,c:'t'},{st:30,s:3.5,d:0,c:'t'},{st:32,s:3.5,d:0,c:'t'},{st:34,s:3.5,d:0,c:'a'}],
    sonido:[{t:0,m:[48],d:1.05,v:0.7,r:'bass'},{t:0,m:[60,64,67,71],d:1.05,r:'chord'}]},
  {nums:[4],t:3.45,etiqueta:'Tema IV',titulo:'Notas con función melódica',cifra:'C',detalle:'mi – fa – sol: el fa es nota de paso',
    notas:[{st:30,s:1,d:0,c:'t'},{st:31,s:3.5,d:3,c:'a'},{st:32,s:6,d:6,c:'t'}],
    sonido:[{t:0,m:[48,52,55],d:1.2,v:0.55,r:'chord'},{t:0,m:[64],d:0.34},{t:0.32,m:[65],d:0.34},{t:0.64,m:[67],d:0.6}]},
  {nums:[5],t:4.75,etiqueta:'Tema V',titulo:'Tensiones',cifra:'Cmaj9',detalle:'la novena, re, sobre Cmaj7',
    notas:[{st:28,s:3.5,d:0,c:'t'},{st:30,s:3.5,d:0,c:'t'},{st:32,s:3.5,d:0,c:'t'},{st:34,s:3.5,d:0,c:'t'},{st:36,s:3.5,d:3,c:'a'}],
    sonido:[{t:0,m:[48],d:1.15,v:0.7,r:'bass'},{t:0,m:[60,64,67,71],d:1.15,r:'chord'},{t:0.28,m:[74],d:0.9}]},
  {nums:[6],t:6,etiqueta:'Tema VI',titulo:'Campo diatónico y escalas',cifra:'Do mayor',detalle:'la escala de do a do',
    notas:[28,29,30,31,32,33,34,35].map((st,i)=>({st,s:i,d:i,c:i===7?'a':'t'})),
    sonido:[60,62,64,65,67,69,71,72].map((m,i)=>({t:+(i*0.12).toFixed(2),m:[m],d:i===7?0.55:0.2}))},
  {nums:[7,8],t:7.3,etiqueta:'Temas VII y VIII',titulo:'Grados de la tonalidad',cifra:'Am · Dm',detalle:'VIm y IIm de Do mayor; Im y IVm de la menor',
    notas:[{st:33,s:1.5,d:0,c:'t'},{st:35,s:1.5,d:0,c:'t'},{st:37,s:1.5,d:0,c:'t'},{st:29,s:5.5,d:5,c:'t'},{st:31,s:5.5,d:5,c:'t'},{st:33,s:5.5,d:5,c:'t'}],
    sonido:[{t:0,m:[45],d:0.58,v:0.7,r:'bass'},{t:0,m:[69,72,76],d:0.58,r:'chord'},{t:0.55,m:[50],d:0.7,v:0.7,r:'bass'},{t:0.55,m:[62,65,69],d:0.7,r:'chord'}]},
  {nums:[9],t:8.6,etiqueta:'Tema IX',titulo:'Funciones armónicas',cifra:'G7 → C',detalle:'el tritono si – fa (5-) se cierra en do – mi',
    notas:[{st:32,s:1.5,d:0,c:'t'},{st:34,s:1.5,d:0,c:'r'},{st:36,s:1.5,d:0,c:'t'},{st:38,s:1.5,d:0,c:'r'},
      {st:32,s:5.5,d:8,c:'t'},{st:35,s:5.5,d:8,c:'a'},{st:37,s:5.5,d:8,c:'a'}],
    sonido:[{t:0,m:[43],d:0.82,v:0.7,r:'bass'},{t:0,m:[67,71,74,77],d:0.82,r:'chord'},{t:0.8,m:[36,48],d:2.3,v:0.7,r:'bass'},{t:0.8,m:[67,72,76],d:2.3,r:'chord'}]},
];
const PR_FIN=10.7;   // cuando aparece la pantalla final (el C sigue sonando)
const PR_FINAL=[{st:28,s:3.5,d:0,c:'a'},{st:30,s:3.5,d:1,c:'a'},{st:32,s:3.5,d:2,c:'a'}];
// toda la presentación como una sola secuencia para tocar()
const secPresentacion=()=>PRESENTACION.flatMap(g=>g.sonido.map(e=>({...e,t:+(g.t+e.t).toFixed(3)})));

/* ---------- El pentagrama (SVG; las posiciones van en atributos, nada de estilos en línea) ---------- */
const PR_SP=10, PR_W=300, PR_H=86, PR_TOP=20, PR_X0=44, PR_SLOT=(PR_W-PR_X0-12)/8;
const prY=st=>PR_TOP+(38-st)*PR_SP/2;
function pautaBase(){
  const k=PR_SP*7/628, lin=[0,1,2,3,4].map(i=>`<path class="pr-l pr-l${i+1}" pathLength="1" d="M0 ${PR_TOP+i*PR_SP}H${PR_W}"/>`).join('');
  return `<svg class="pr-base" viewBox="0 0 ${PR_W} ${PR_H}" aria-hidden="true" focusable="false">${lin}
    <path class="pr-clave" pathLength="1" transform="translate(3.5 ${PR_TOP+3*PR_SP}) scale(${k.toFixed(4)})" d="${GLYPHS.gClef.d}"/></svg>`;
}
function pautaNotas(notas){
  const rx=PR_SP*0.67, ry=PR_SP*0.49;
  const g=notas.map(n=>{ const x=+(PR_X0+n.s*PR_SLOT+PR_SLOT/2).toFixed(1), y=prY(n.st);
    const ad=n.st<=28?`<path class="pr-ad" d="M${(x-rx*1.7).toFixed(1)} ${PR_TOP+5*PR_SP}H${(x+rx*1.7).toFixed(1)}"/>`:'';
    return `<g class="pr-n pr-d${n.d}">${ad}<ellipse class="pr-${n.c}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(-18 ${x} ${y})"/></g>`; }).join('');
  return `<svg class="pr-notas" viewBox="0 0 ${PR_W} ${PR_H}" aria-hidden="true" focusable="false">${g}</svg>`;
}

/* ---------- El diálogo ---------- */
// fase: inicio | sonando | fin; alCerrar: lo que se hace al cerrarla (en la primera visita, abrir la guía); desde: a dónde vuelve el foco
const P={fase:'inicio',paso:0,relojes:[],alCerrar:null,desde:null};
function prPintar(){
  const d=$('#pres'), g=PRESENTACION[P.paso], sonando=P.fase==='sonando', fin=P.fase==='fin';
  $('#prNotas').innerHTML=sonando?pautaNotas(g.notas):fin?pautaNotas(PR_FINAL):'';
  $$('#prNums li').forEach((li,k)=>{ const i=PRESENTACION.findIndex(x=>x.nums.includes(k+1));
    li.className=fin?'hecho':sonando?(i===P.paso?'actual':i<P.paso?'hecho':''):''; });
  $('#prRot').innerHTML=sonando?`<p class="pr-et">${g.etiqueta}</p><p class="pr-tt">${g.titulo}</p><p class="pr-dt"><span class="cif">${esc(g.cifra)}</span> · ${esc(g.detalle)}</p>`
    :fin?'<p class="pr-tt">Te damos la bienvenida</p><p class="pr-dt">De una quinta justa a la resolución del tritono: todo eso vas a practicar, de teoría y de oído.</p>'
    :'<p class="pr-dt">Pulsa «Escuchar»: en unos diez segundos suenan los nueve temas del curso, uno tras otro.</p>';
  $('#prSaltar').hidden=!sonando; $('#prIni').hidden=P.fase!=='inicio'; $('#prFinB').hidden=!fin;
  // la barra avanza con una animación de CSS que empieza en el primer gesto (reiniciarla exige un reflujo)
  const b=$('#prBarra'); if(!sonando||P.paso===0){ b.classList.remove('corre'); void b.offsetWidth; } if(sonando&&P.paso===0) b.classList.add('corre'); b.classList.toggle('lleno',fin);
  d.classList.toggle('sonando',sonando);
}
function prParar(){ P.relojes.forEach(clearTimeout); P.relojes=[]; detener(); }
function prPaso(i){ P.fase='sonando'; P.paso=i; prPintar(); const g=PRESENTACION[i]; say(`${g.etiqueta}: ${g.titulo}. ${g.cifra}, ${g.detalle}.`); }
function prFin(foco){ P.fase='fin'; prPintar(); say('Fin de la presentación.'); if(foco) $('#prEmpezar').focus(); }
function prEscuchar(){
  prParar(); tocar(secPresentacion());   // sin audio, la animación sigue igual
  // tocar() empieza 90 ms después de llamarlo
  prPaso(0); PRESENTACION.forEach((g,i)=>{ if(i) P.relojes.push(setTimeout(()=>prPaso(i),g.t*1000+90)); });
  P.relojes.push(setTimeout(()=>prFin(true),PR_FIN*1000+90));
}
function abrirPresentacion(alCerrar){
  const d=$('#pres'); if(d.open) return; const a=document.activeElement;
  P.desde=a&&a!==document.body&&!d.contains(a)?a:null; P.alCerrar=alCerrar||null; P.fase='inicio'; P.paso=0;
  $('#prPauta').classList.remove('trazar'); void $('#prPauta').offsetWidth; $('#prPauta').classList.add('trazar');
  prPintar(); d.showModal(); $('#prT').focus();
}
function iniciarPresentacion(){
  const d=$('#pres');
  $('#prBase').innerHTML=pautaBase();
  $('#prNums').innerHTML=ROMANOS.map((r,i)=>`<li><span class="rom" aria-hidden="true">${r}</span><span class="sr-only">Tema ${i+1}</span></li>`).join('');
  d.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(!b) return;
    if(b.id==='prEscuchar'||b.id==='prOtra') prEscuchar();
    else if(b.id==='prSaltar'){ prParar(); prFin(true); }
    else if(b.id==='prSin'||b.id==='prEmpezar') d.close(b.id); });
  // Esc, «Entrar sin sonido» o «Empezar»: se detiene el sonido, vuelve el foco y, si toca, se abre la guía
  d.addEventListener('close',()=>{ prParar(); P.fase='inicio'; d.classList.remove('sonando');
    const f=P.desde&&P.desde.isConnected?P.desde:$('#app'), sigue=P.alCerrar; P.alCerrar=null;
    if(sigue) sigue(); else f.focus({preventScroll:true}); });
}
