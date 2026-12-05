// Dictado Armónico · Introducciones animadas de cada tema: un guion por tema para el reproductor de presentacion.js (el mismo
// <dialog> y el mismo aspecto que la presentación). Cada intro tiene 3 o 4 escenas de unos 3 s, todo en Do mayor. Las notas se
// escriben por su nombre y de ahí salen el dibujo y el sonido (no pueden separarse); los cifrados salen del motor de teoría.
// Sale sola la primera vez que se entra en un tema (mirarIntro en interfaz.js, con debeMostrarIntro) y se repite con «Ver la introducción».
// Script clásico: comparte el ámbito global con los demás de js/. Lo de arriba de «Abrirla» no toca el DOM (las pruebas lo cargan).
'use strict';

/* ---------- Ayudas para escribir los guiones ---------- */
// una nota dibujada: inN('mib4', casilla, retraso, color) → {st, s, d, c, alt?, m}; la alteración solo se dibuja si la hay (Do mayor)
const inN=(nombre,s,d,c='t')=>{ const n=nota(nombre); return {st:paso(n),s,d,c,...(n.a?{alt:n.a}:{}),m:midi(n)}; };
// varias notas en la misma casilla (un intervalo armónico o un acorde); c: un color para todas o uno por nota
const inA=(nombres,s,d,c='t')=>nombres.map((x,i)=>inN(x,s,d,Array.isArray(c)?c[i]:c));
// un evento de sonido a partir de nombres de nota
const inS=(t,nombres,d,extra)=>({t,m:nombres.map(x=>midi(nota(x))),d,...extra});
// acorde con su bajo: el bajo (r:'bass') no se dibuja; las demás notas son las del pentagrama
const inAc=(t,bajo,nombres,d)=>[inS(t,[].concat(bajo),d,{v:0.7,r:'bass'}),inS(t,nombres,d,{r:'chord'})];
const inT=(s,txt,d,c)=>({s,txt,d,...(c?{c}:{})});
const ivTxt=(a,b)=>{ const x=intervalo(nota(a),nota(b)); return x.num+x.cal; };
const ivSemis=(a,b)=>intervalo(nota(a),nota(b)).semis;
const cifDe=(f,tipo)=>cifrado(acorde(nota(f),tipo));

/* ---------- Los guiones ---------- */
// gesto: {t (s desde el principio), marca (rótulo corto de la fila de escenas), etiqueta, titulo, cifra, detalle, notas, textos, sonido}
const INTROS={
  1:{curso:'Tema I',titulo:'Intervalos',subtitulo:'Número y calidad, con cuatro ejemplos que suenan.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, cómo se nombra y se mide un intervalo.',
    cierre:{titulo:'Listo para practicar',detalle:'Primero el número, contando los nombres; después la calidad, contando los semitonos.'},
    fin:11.2, final:[inN('do4',2.5,0,'a'),inN('sol4',4.5,3,'a')],
    gestos:[
      {t:0,marca:'Número',etiqueta:'Número',titulo:'Se cuentan los nombres',cifra:String(intervalo(nota('do4'),nota('mi4')).num),
        detalle:'do, re, mi: tres nombres, una tercera',
        notas:[inN('do4',1.5,0),inN('re4',3.5,3,'g'),inN('mi4',5.5,6,'a')],
        textos:[inT(1.5,'1',0),inT(3.5,'2',3),inT(5.5,'3',6,'a')],
        sonido:[inS(0,['do4'],0.4),inS(0.3,['re4'],0.4,{v:0.5}),inS(0.6,['mi4'],0.6),inS(1.35,['do4','mi4'],1.2)]},
      {t:2.9,marca:'Calidad',etiqueta:'Calidad',titulo:'Se cuentan los semitonos',cifra:`${ivTxt('do4','mi4')} · ${ivTxt('do4','mib4')}`,
        detalle:`do – mi, ${ivSemis('do4','mi4')} semitonos; do – mi♭, ${ivSemis('do4','mib4')}`,
        notas:[...inA(['do4','mi4'],1.5,0),...inA(['do4','mib4'],5.5,5,['t','a'])],
        textos:[inT(1.5,ivTxt('do4','mi4'),0),inT(5.5,ivTxt('do4','mib4'),5,'a')],
        sonido:[inS(0,['do4','mi4'],1),inS(1.1,['do4','mib4'],1.4)]},
      {t:5.8,marca:'Melódico o armónico',etiqueta:'Melódico y armónico',titulo:'Una tras otra o juntas',cifra:ivTxt('do4','sol4'),
        detalle:`do – sol, ${ivSemis('do4','sol4')} semitonos`,
        notas:[inN('do4',0.5,0),inN('sol4',2.5,3),...inA(['do4','sol4'],5.5,6,'a')],
        textos:[inT(1.5,'melódico',3),inT(5.5,'armónico',6,'a')],
        sonido:[inS(0,['do4'],0.45),inS(0.4,['sol4'],0.55),inS(1.05,['do4','sol4'],1.3)]},
      {t:8.7,marca:'Complementario',etiqueta:'Complementario',titulo:'Invertido, completa la octava',
        cifra:`${ivTxt('do4','mi4')} + ${ivTxt('mi4','do5')} = ${ivTxt('do4','do5')}`,
        detalle:`do – mi y mi – do: ${ivSemis('do4','mi4')} + ${ivSemis('mi4','do5')} = ${ivSemis('do4','do5')} semitonos`,
        notas:[...inA(['do4','mi4'],1.5,0),...inA(['mi4','do5'],5.5,5,['t','a'])],
        textos:[inT(1.5,ivTxt('do4','mi4'),0),inT(5.5,ivTxt('mi4','do5'),5,'a')],
        sonido:[inS(0,['do4','mi4'],1),inS(1.1,['mi4','do5'],1.5)]},
    ]},
  9:{curso:'Tema IX',titulo:'Funciones armónicas',subtitulo:'Reposo, alejamiento y tensión, en Do mayor.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, las tres funciones y la resolución del tritono.',
    cierre:{titulo:'Listo para practicar',detalle:'Tónica, subdominante y dominante: el papel de cada grado respecto del centro tonal.'},
    fin:11, final:inA(['do4','mi4','sol4'],3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      // funcion: la función y los grados que la representan (las pruebas lo comparan con FUNCIONES)
      {t:0,marca:'Tónica',etiqueta:'Tónica',titulo:'Reposo',cifra:`${cifDe('do','M')} · ${cifDe('la','m')}`,funcion:{f:'T',grados:['I','VI']},
        detalle:`el I, ${CERT_NOM[FUNCIONES.M.T.I]}; el VIm, ${CERT_NOM[FUNCIONES.M.T.VI]}`,
        notas:[...inA(['do4','mi4','sol4'],1.5,0),...inA(['la4','do5','mi5'],5.5,5)],
        textos:[inT(1.5,'I',0),inT(5.5,'VIm',5)],
        sonido:[...inAc(0,'do3',['do4','mi4','sol4'],1.2),...inAc(1.25,'la2',['la4','do5','mi5'],1.4)]},
      {t:2.95,marca:'Subdominante',etiqueta:'Subdominante',titulo:'Se aleja de la tónica',cifra:`${cifDe('fa','M')} · ${cifDe('re','m')}`,funcion:{f:'S',grados:['IV','II']},
        detalle:'el IV y el IIm: tienen el 4.º grado, fa, y no la sensible',
        notas:[...inA(['fa4','la4','do5'],1.5,0,['a','t','t']),...inA(['re4','fa4','la4'],5.5,5,['t','a','t'])],
        textos:[inT(1.5,'IV',0),inT(5.5,'IIm',5)],
        sonido:[...inAc(0,'fa2',['fa4','la4','do5'],1.2),...inAc(1.25,'re3',['re4','fa4','la4'],1.4)]},
      {t:5.9,marca:'Dominante',etiqueta:'Dominante',titulo:'Tensión',cifra:cifDe('sol','7'),funcion:{f:'D',grados:['V']},
        detalle:`la sensible, si, y el 4.º grado, fa, forman un tritono (${ivTxt('si4','fa5')})`,
        notas:inA(['sol4','si4','re5','fa5'],3.5,0,['t','r','t','r']),
        textos:[inT(3.5,'V7',0)],
        sonido:[...inAc(0,'sol2',['sol4','si4','re5','fa5'],2.2)]},
      {t:8.5,marca:'Resolución',etiqueta:'Resolución',titulo:'El tritono se cierra',cifra:`${cifDe('sol','7')} → ${cifDe('do','M')}`,
        detalle:`si sube a do y fa baja a mi: de ${ivSemis('si4','fa5')} a ${ivSemis('do5','mi5')} semitonos`,
        notas:[...inA(['sol4','si4','re5','fa5'],1.5,0,['t','r','t','r']),...inA(['sol4','do5','mi5'],5.5,6,['t','a','a'])],
        textos:[inT(1.5,'V7',0),inT(5.5,'I',6,'a')],
        sonido:[...inAc(0,'sol2',['sol4','si4','re5','fa5'],0.85),...inAc(0.85,['do2','do3'],['sol4','do5','mi5'],2.2)]},
    ]},
};
// el guion para el reproductor: la fila de marcas son las escenas y cada gesto marca la suya
function guionIntro(n){ const I=INTROS[n]; if(!I) return null;
  const gestos=I.gestos.map((g,i)=>({...g,nums:[i+1]}));
  return {...I,gestos,sin:'Ir al tema sin escucharla',marcasAria:'Las escenas de la introducción',
    marcas:()=>gestos.map(g=>`<span class="esc">${esc(g.marca)}</span>`)}; }
const hayIntro=n=>has(INTROS,n);

/* ---------- Abrirla ---------- */
// alCerrar: en la primera visita, guardar la marca y devolver el foco al título del tema
function abrirIntro(n,alCerrar){ const G=guionIntro(n); if(G) abrirAnimacion(G,alCerrar); }
