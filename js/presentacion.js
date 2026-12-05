// Dictado Armónico · Animaciones con sonido en un <dialog> modal (marcado en index.html): la presentación (unos 11 s, todo en
// Do mayor, un gesto por tema; sale la primera vez antes de la guía y se vuelve a ver con «Ver la presentación» en la portada) y el
// reproductor que también usan las introducciones de cada tema (intros.js). Cada animación es un guion: {curso, titulo, subtitulo,
// marcas, gestos, fin, final, inicio, cierre}. El sonido solo arranca al pulsar «Escuchar» y suena con tocar(), con el instrumento elegido.
// Script clásico: comparte el ámbito global con los demás de js/. Lo de arriba de «El diálogo» no toca el DOM (las pruebas lo cargan).
'use strict';

/* ---------- Los gestos ---------- */
// st: paso diatónico (do4 = 28; la línea superior, fa5, = 38); s: casilla (0 a 7); d: retraso visual en décimas de segundo (clase pr-dN, de 0 a 24);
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
// un guion entero como una sola secuencia para tocar()
const secGuion=gestos=>gestos.flatMap(g=>g.sonido.map(e=>({...e,t:+(g.t+e.t).toFixed(3)})));
const secPresentacion=()=>secGuion(PRESENTACION);
// el guion de la presentación; las marcas son los nueve temas en romanos (ROMANOS está en interfaz.js: se lee al abrir)
const GUION_PRES={curso:'Curso de armonía',titulo:'Dictado Armónico',subtitulo:'De los intervalos a las funciones, en Do mayor.',
  marcasAria:'Los nueve temas del curso', marcas:()=>ROMANOS.map((r,i)=>`<span class="rom" aria-hidden="true">${r}</span><span class="sr-only">Tema ${i+1}</span>`),
  gestos:PRESENTACION, fin:PR_FIN, final:PR_FINAL, sin:'Saltear la presentación', pista:'Toca un tema para volver a verlo y escucharlo.',
  inicio:'Pulsa «Escuchar»: en unos diez segundos suenan los nueve temas del curso, uno tras otro.',
  cierre:{titulo:'Te damos la bienvenida',detalle:'De una quinta justa a la resolución del tritono: todo eso vas a practicar, de teoría y de oído.'}};

/* ---------- El pentagrama (SVG; las posiciones van en atributos, nada de estilos en línea) ---------- */
const PR_SP=10, PR_W=300, PR_H=86, PR_TOP=20, PR_X0=44, PR_SLOT=(PR_W-PR_X0-12)/8;
const prY=st=>PR_TOP+(38-st)*PR_SP/2, prX=s=>+(PR_X0+s*PR_SLOT+PR_SLOT/2).toFixed(1);
function pautaBase(){
  const k=PR_SP*7/628, lin=[0,1,2,3,4].map(i=>`<path class="pr-l pr-l${i+1}" pathLength="1" d="M0 ${PR_TOP+i*PR_SP}H${PR_W}"/>`).join('');
  return `<svg class="pr-base" viewBox="0 0 ${PR_W} ${PR_H}" aria-hidden="true" focusable="false">${lin}
    <path class="pr-clave" pathLength="1" transform="translate(3.5 ${PR_TOP+3*PR_SP}) scale(${k.toFixed(4)})" d="${GLYPHS.gClef.d}"/></svg>`;
}
// notas: {st, s, d, c, alt?}: c es t (tinta), a (azul), r (rojo) o g (tenue); alt, la alteración (−2 a 2), se dibuja delante.
// Las notas de la misma casilla forman un acorde: la de arriba de una segunda se desplaza a la derecha y las alteraciones
// que chocarían se reparten en columnas. textos: {s, txt, d, pos: 'abajo' | 'arriba', c?}: un rótulo corto centrado en la casilla s.
function pautaNotas(notas,textos=[]){
  const rx=PR_SP*0.67, ry=PR_SP*0.49, dx=new Map(), col=new Map();
  for(const s of new Set(notas.map(n=>n.s))){
    const gr=notas.filter(n=>n.s===s).sort((a,b)=>a.st-b.st);
    gr.forEach((n,i)=>{ if(i&&n.st-gr[i-1].st===1&&!dx.get(gr[i-1])) dx.set(n,rx*1.9); });
    const puestas=[]; for(const n of gr.filter(n=>Number.isInteger(n.alt)).reverse()){ let c=0;
      while(puestas.some(p=>p.c===c&&Math.abs(p.st-n.st)<6)) c++; puestas.push({st:n.st,c}); col.set(n,c); }
  }
  const g=notas.map(n=>{ const x0=prX(n.s), x=+(x0+(dx.get(n)||0)).toFixed(1), y=prY(n.st), xa=x0-rx*1.7, xb=x+rx*1.7;
    // líneas adicionales: por debajo desde el do4 (st 28) y por encima desde el la5 (st 40)
    let ad=''; for(let l=28;l>=n.st;l-=2) ad+=`<path class="pr-ad" d="M${xa.toFixed(1)} ${prY(l)}H${xb.toFixed(1)}"/>`;
    for(let l=40;l<=n.st;l+=2) ad+=`<path class="pr-ad" d="M${xa.toFixed(1)} ${prY(l)}H${xb.toFixed(1)}"/>`;
    const alt=Number.isInteger(n.alt)&&n.alt>=-2&&n.alt<=2?`<g class="pr-alt pr-f${n.c}">${accSVG(n.alt,x0-rx*1.25-PR_SP*0.2-(col.get(n)||0)*PR_SP*1.45,y,PR_SP*0.9)}</g>`:'';
    return `<g class="pr-n pr-d${n.d}">${ad}${alt}<ellipse class="pr-${n.c}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(-18 ${x} ${y})"/></g>`; }).join('');
  const tx=textos.map(t=>`<g class="pr-n pr-d${t.d}"><text class="pr-tx${t.c?' pr-tx-'+t.c:''}" x="${prX(t.s)}" y="${t.pos==='arriba'?8:PR_H-2}" text-anchor="middle">${esc(t.txt)}</text></g>`).join('');
  return `<svg class="pr-notas" viewBox="0 0 ${PR_W} ${PR_H}" aria-hidden="true" focusable="false">${g}${tx}</svg>`;
}

/* ---------- El diálogo ---------- */
// guion: la animación abierta; fase: inicio | sonando (todo el guion) | solo (un gesto, al tocar su marca) | pausa (el gesto tocado ya
// sonó y sigue a la vista) | fin; alCerrar: lo que se hace al cerrarla (en la primera visita, abrir la guía); desde: a dónde vuelve
// el foco; anim: la animación de la barra de avance
const P={guion:GUION_PRES,fase:'inicio',paso:0,relojes:[],alCerrar:null,desde:null,anim:null};
const sinMovimiento=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// cifraHtml (opcional, ya escapado): el cifrado con superíndices, p. ej. el de cifradoEstructura
function prRotulo(g){ return `<p class="pr-et">${esc(g.etiqueta)}</p><p class="pr-tt">${esc(g.titulo)}</p><p class="pr-dt"><span class="cif">${g.cifraHtml||esc(g.cifra)}</span> · ${esc(g.detalle)}</p>`; }
function prPintar(){
  const d=$('#pres'), G=P.guion, g=G.gestos[P.paso], suena=P.fase==='sonando'||P.fase==='solo', escena=suena||P.fase==='pausa', fin=P.fase==='fin';
  $('#prNotas').innerHTML=escena?pautaNotas(g.notas,g.textos):fin?pautaNotas(G.final,G.finalTextos):'';
  $$('#prNums li').forEach((li,k)=>{ const i=G.gestos.findIndex(x=>x.nums.includes(k+1));
    li.className=fin?'hecho':P.fase==='sonando'?(i===P.paso?'actual':i<P.paso?'hecho':''):escena?(i===P.paso?'actual':''):''; });
  const pista=G.pista&&!suena?`<p class="pr-pista">${esc(G.pista)}</p>`:'';
  $('#prRot').innerHTML=escena?prRotulo(g)+pista
    :fin?`<p class="pr-tt">${esc(G.cierre.titulo)}</p><p class="pr-dt">${esc(G.cierre.detalle)}</p>${pista}`
    :`<p class="pr-dt">${esc(G.inicio)}</p>${pista}`;
  $('#prSaltar').hidden=!suena; $('#prIni').hidden=P.fase!=='inicio'; $('#prFinB').hidden=!(fin||P.fase==='pausa');
  // la barra avanza desde el primer gesto hasta la pantalla final (solo al escuchar todo); sin movimiento, se queda a medias mientras suena
  const b=$('#prBarra');
  if(P.fase!=='sonando'||P.paso===0){ if(P.anim){ P.anim.cancel(); P.anim=null; } b.classList.remove('corre'); }
  if(P.fase==='sonando'&&P.paso===0){ b.classList.add('corre');
    if(!sinMovimiento()&&typeof b.animate==='function') P.anim=b.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:(G.fin-0.1)*1000,easing:'linear',fill:'forwards'}); }
  b.classList.toggle('lleno',fin);
  d.classList.toggle('sonando',suena);
}
function prParar(){ P.relojes.forEach(clearTimeout); P.relojes=[]; detener(); }
function prAnunciar(i){ const g=P.guion.gestos[i]; say(`${g.etiqueta}: ${g.titulo}. ${g.cifra}, ${g.detalle}.`); }
function prPaso(i){ P.fase='sonando'; P.paso=i; prPintar(); prAnunciar(i); }
function prFin(foco){ P.fase='fin'; prPintar(); say(P.guion===GUION_PRES?'Fin de la presentación.':'Fin de la introducción.'); if(foco) $('#prEmpezar').focus(); }
function prEscuchar(){
  const G=P.guion; prParar(); tocar(secGuion(G.gestos));   // sin audio, la animación sigue igual
  // tocar() empieza 90 ms después de llamarlo
  prPaso(0); G.gestos.forEach((g,i)=>{ if(i) P.relojes.push(setTimeout(()=>prPaso(i),g.t*1000+90)); });
  P.relojes.push(setTimeout(()=>prFin(true),G.fin*1000+90));
}
// al tocar una marca (un tema de la presentación, una escena de una intro): solo ese gesto, que se queda a la vista al terminar
function prSolo(i){
  const g=P.guion.gestos[i]; if(!g) return; prParar(); tocar(secGuion([{...g,t:0}]));
  P.fase='solo'; P.paso=i; prPintar(); prAnunciar(i);
  const dur=Math.max(...g.sonido.map(e=>e.t+e.d));
  P.relojes.push(setTimeout(()=>{ P.fase='pausa'; prPintar(); },dur*1000+90));
}
// abre un guion (la presentación o la introducción de un tema)
function abrirAnimacion(G,alCerrar){
  const d=$('#pres'); if(d.open) return; const a=document.activeElement;
  P.desde=a&&a!==document.body&&!d.contains(a)?a:null; P.alCerrar=alCerrar||null; P.guion=G; P.fase='inicio'; P.paso=0;
  $('#prCurso').textContent=G.curso; $('#prT').textContent=G.titulo; $('#prSub').textContent=G.subtitulo; $('#prSin').textContent=G.sin;
  const marcas=G.marcas(), ol=$('#prNums');
  // cada marca es un botón que vuelve a mostrar y tocar su gesto (en la presentación, VII y VIII comparten uno)
  ol.setAttribute('aria-label',G.marcasAria); ol.className='pr-nums n'+marcas.length;
  ol.innerHTML=marcas.map((m,k)=>`<li><button type="button" class="pr-marca" data-gesto="${G.gestos.findIndex(x=>x.nums.includes(k+1))}"><span class="sr-only">Escuchar: </span>${m}</button></li>`).join('');
  $('#prPauta').classList.remove('trazar'); void $('#prPauta').offsetWidth; $('#prPauta').classList.add('trazar');
  prPintar(); d.showModal(); $('#prT').focus();
}
const abrirPresentacion=alCerrar=>abrirAnimacion(GUION_PRES,alCerrar);
function iniciarPresentacion(){
  const d=$('#pres');
  $('#prBase').innerHTML=pautaBase();
  d.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-gesto')) prSolo(+b.dataset.gesto);
    else if(b.id==='prEscuchar'||b.id==='prOtra') prEscuchar();
    else if(b.id==='prSaltar'){ prParar(); prFin(true); }
    else if(b.id==='prSin'||b.id==='prEmpezar') d.close(b.id); });
  // Esc, «Saltear la presentación» o «Empezar»: se detiene el sonido, vuelve el foco y, si toca, se hace lo siguiente (abrir la guía…)
  d.addEventListener('close',()=>{ prParar(); P.fase='inicio'; d.classList.remove('sonando'); if(P.anim){ P.anim.cancel(); P.anim=null; }
    const f=P.desde&&P.desde.isConnected?P.desde:$('#app'), sigue=P.alCerrar; P.alCerrar=null;
    if(sigue) sigue(); else f.focus({preventScroll:true}); });
}
