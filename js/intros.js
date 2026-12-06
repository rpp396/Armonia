// Dictado Armónico · Introducciones animadas de cada tema: un guion por tema para el reproductor de presentacion.js (el mismo
// <dialog> y el mismo aspecto que la presentación). Cada intro tiene 3 o 4 escenas de unos 3 s, en Do mayor (el tema VIII, en la menor). Las notas se
// escriben por su nombre y de ahí salen el dibujo y el sonido (no pueden separarse); los cifrados salen del motor de teoría.
// Sale sola la primera vez que se entra en un tema (mirarIntro en interfaz.js, con debeMostrarIntro) y se repite con «Ver la introducción».
// Script clásico: comparte el ámbito global con los demás de js/. Lo de arriba de «Abrirla» no toca el DOM (las pruebas lo cargan).
'use strict';

/* ---------- Ayudas para escribir los guiones ---------- */
// una nota: su nombre ('mib4') o la nota del motor de teoría ({l, a, o})
const inNota=x=>typeof x==='string'?nota(x):x;
// una nota dibujada: inN('mib4', casilla, retraso, color) → {st, s, d, c, alt?, m}; la alteración solo se dibuja si la hay (Do mayor)
const inN=(x,s,d,c='t')=>{ const n=inNota(x); return {st:paso(n),s,d,c,...(n.a?{alt:n.a}:{}),m:midi(n)}; };
// varias notas en la misma casilla (un intervalo armónico o un acorde); c: un color para todas o uno por nota
const inA=(xs,s,d,c='t')=>xs.map((x,i)=>inN(x,s,d,Array.isArray(c)?c[i]:c));
// un evento de sonido a partir de nombres de nota (o notas del motor)
const inS=(t,xs,d,extra)=>({t,m:[].concat(xs).map(x=>midi(inNota(x))),d,...extra});
// acorde con su bajo: el bajo (r:'bass') no se dibuja; las demás notas son las del pentagrama
const inAc=(t,bajo,xs,d)=>[inS(t,bajo,d,{v:0.7,r:'bass'}),inS(t,xs,d,{r:'chord'})];
const inT=(s,txt,d,c,pos)=>({s,txt,d,...(c?{c}:{}),...(pos?{pos}:{})});
const ivTxt=(a,b)=>{ const x=intervalo(nota(a),nota(b)); return x.num+x.cal; };
const ivSemis=(a,b)=>intervalo(nota(a),nota(b)).semis;
const ac=(f,tipo)=>acorde(nota(f),tipo), cifDe=(f,tipo)=>cifrado(ac(f,tipo));
const DO=nota('do'), LA=nota('la');
// los acordes de C y G bajo la melodía (tema IV)
const NFM_C=['do4','mi4','sol4'], NFM_G=['re4','sol4','si4'];
// el acorde que sigue sonando, dibujado otra vez bajo la nota siguiente de la melodía
const sigue=(xs,s,d)=>inA(xs,s,d).map(n=>({...n,liga:true}));
// el final de la menor natural, armónica y melódica (tema VI)
const MENORES=[['sol4','la4'],['sol#4','la4'],['fa#4','sol#4','la4']];
const inv7=e=>e===3?arriba8(disponer(ac('do','maj7'),3)):disponer(ac('do','maj7'),e);
const grado=(ton,esc,g,tet)=>acordeDeGrado(ton,esc,g,tet);
const bcDe=notas=>bajoCifrado(notas,0).cifras.join('/');
const estr=(f,base,tens)=>cifradoEstructura({fund:nota(f),base,sus:0,tens});
const tituloTema=n=>PROGRAMA[n-1].titulo;
// una octava más arriba, para que una nota grave no tape el rótulo de debajo
const arriba8=notas=>notas.map(n=>N(n.l,n.a,n.o+1));

/* ---------- Los guiones ---------- */
// gesto: {t (s desde el principio), marca (rótulo corto de la fila de escenas), etiqueta, titulo, cifra (cifraHtml?), detalle,
// notas, textos, sonido}. El retraso d de cada nota es, en décimas, cuándo empieza a sonar dentro de la escena.
const CIERRE='Listo para practicar';
const INTROS={
  1:{curso:'Tema I',titulo:tituloTema(1),subtitulo:'Número y calidad, con cuatro ejemplos que suenan.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, cómo se nombra y se mide un intervalo.',
    cierre:{titulo:CIERRE,detalle:'Primero el número, contando los nombres; después la calidad, contando los semitonos.'},
    fin:11.2, final:[inN('do4',2.5,0,'a'),inN('sol4',4.5,3,'a')],
    gestos:[
      {t:0,marca:'Número',etiqueta:'Número',titulo:'Se cuentan los nombres',cifra:String(intervalo(nota('do4'),nota('mi4')).num),
        detalle:'do, re, mi: tres nombres, una tercera',
        notas:[inN('do4',1.5,0),inN('re4',3.5,3,'g'),inN('mi4',5.5,6,'a')],
        textos:[inT(1.5,'1',0),inT(3.5,'2',3),inT(5.5,'3',6,'a')],
        sonido:[inS(0,['do4'],0.4),inS(0.3,['re4'],0.4,{v:0.5}),inS(0.6,['mi4'],0.6),inS(1.35,['do4','mi4'],1.2)]},
      {t:2.9,marca:'Calidad',etiqueta:'Calidad',titulo:'Se cuentan los semitonos',cifra:`${ivTxt('do4','mi4')} · ${ivTxt('do4','mib4')}`,
        detalle:`do – mi, ${ivSemis('do4','mi4')} semitonos; do – mi♭, ${ivSemis('do4','mib4')}`,
        notas:[...inA(['do4','mi4'],1.5,0),...inA(['do4','mib4'],5.5,11,['t','a'])],
        textos:[inT(1.5,ivTxt('do4','mi4'),0),inT(5.5,ivTxt('do4','mib4'),11,'a')],
        sonido:[inS(0,['do4','mi4'],1),inS(1.1,['do4','mib4'],1.4)]},
      {t:5.8,marca:'Melódico o armónico',etiqueta:'Melódico y armónico',titulo:'Una tras otra o juntas',cifra:ivTxt('do4','sol4'),
        detalle:`do – sol, ${ivSemis('do4','sol4')} semitonos`,
        notas:[inN('do4',0.5,0),inN('sol4',2.5,4),...inA(['do4','sol4'],5.5,10,'a')],
        textos:[inT(1.5,'melódico',4),inT(5.5,'armónico',10,'a')],
        sonido:[inS(0,['do4'],0.45),inS(0.4,['sol4'],0.55),inS(1.0,['do4','sol4'],1.3)]},
      {t:8.7,marca:'Complementario',etiqueta:'Complementario',titulo:'Invertido, completa la octava',
        cifra:`${ivTxt('do4','mi4')} + ${ivTxt('mi4','do5')} = ${ivTxt('do4','do5')}`,
        detalle:`do – mi y mi – do: ${ivSemis('do4','mi4')} + ${ivSemis('mi4','do5')} = ${ivSemis('do4','do5')} semitonos`,
        notas:[...inA(['do4','mi4'],1.5,0),...inA(['mi4','do5'],5.5,11,['t','a'])],
        textos:[inT(1.5,ivTxt('do4','mi4'),0),inT(5.5,ivTxt('mi4','do5'),11,'a')],
        sonido:[inS(0,['do4','mi4'],1),inS(1.1,['mi4','do5'],1.5)]},
    ]},
  2:{curso:'Tema II',titulo:tituloTema(2),subtitulo:'Terceras apiladas, cuatro tipos y tres estados.',
    inicio:'Pulsa «Escuchar»: en unos diez segundos, cómo se forma una tríada, sus tipos y sus inversiones.',
    cierre:{titulo:CIERRE,detalle:'Dos terceras apiladas: según cuáles sean, la tríada es mayor, menor, disminuida o aumentada.'},
    fin:9, final:inA(['do4','mi4','sol4'],3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      {t:0,marca:'Por terceras',etiqueta:'Por terceras',titulo:'Una tercera sobre otra',cifra:cifDe('do','M'),
        detalle:`do – mi, ${ivTxt('do4','mi4')}; mi – sol, ${ivTxt('mi4','sol4')}`,
        notas:[inN('do4',0.5,0),inN('mi4',2,3),inN('sol4',3.5,6),...inA(['do4','mi4','sol4'],6,11,'a')],
        textos:[inT(1.25,ivTxt('do4','mi4'),3),inT(2.75,ivTxt('mi4','sol4'),6),inT(6,cifDe('do','M'),11,'a')],
        sonido:[inS(0,'do4',0.4),inS(0.3,'mi4',0.4),inS(0.6,'sol4',0.5),...inAc(1.1,'do3',['do4','mi4','sol4'],1.6)]},
      {t:2.9,marca:'Cuatro tipos',etiqueta:'Cuatro tipos',titulo:'Cambian la tercera o la quinta',
        cifra:['M','m','dim','aug'].map(t=>cifDe('do',t)).join(' · '),detalle:'mayor, menor, disminuida y aumentada',
        notas:[...inA(['do4','mi4','sol4'],0.75,0),...inA(['do4','mib4','sol4'],2.5,6,['t','a','t']),
          ...inA(['do4','mib4','solb4'],4.25,12,['t','a','a']),...inA(['do4','mi4','sol#4'],6,18,['t','t','a'])],
        textos:[['M',0.75,0],['m',2.5,6],['dim',4.25,12],['aug',6,18]].map(([t,s,d])=>inT(s,cifDe('do',t),d)),
        sonido:[inS(0,['do4','mi4','sol4'],0.6),inS(0.6,['do4','mib4','sol4'],0.6),inS(1.2,['do4','mib4','solb4'],0.6),inS(1.8,['do4','mi4','sol#4'],1)]},
      {t:5.9,marca:'Inversiones',etiqueta:'Estado',titulo:'Otra nota en el bajo',
        cifra:[0,1,2].map(e=>cifrado(ac('do','M'),e)).join(' · '),detalle:'estado fundamental, 1.ª y 2.ª inversión, con su bajo cifrado',
        notas:[0,1,2].flatMap(e=>inA(disponer(ac('do','M'),e),1+e*2.5,e*7,['a','t','t'])),
        textos:[0,1,2].flatMap(e=>[inT(1+e*2.5,cifrado(ac('do','M'),e),e*7,null,'arriba'),...(e?[inT(1+e*2.5,bcDe(disponer(ac('do','M'),e)),e*7,'a')]:[])]),
        sonido:[0,1,2].map(e=>inS(e*0.7,disponer(ac('do','M'),e),e===2?1.8:0.7))},
    ]},
  3:{curso:'Tema III',titulo:tituloTema(3),subtitulo:'La tríada con su séptima, sus tipos y sus cuatro estados.',
    inicio:'Pulsa «Escuchar»: en unos diez segundos, cómo se forma una tétrada, sus tipos y sus inversiones.',
    cierre:{titulo:CIERRE,detalle:'Tríada más séptima: el tipo de tríada y el de séptima dan nombre a la tétrada.'},
    fin:9.1, final:inA(['do4','mi4','sol4','si4'],3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      {t:0,marca:'La séptima',etiqueta:'La séptima',titulo:'Una tercera más',cifra:`${cifDe('do','M')} → ${cifDe('do','maj7')}`,
        detalle:`sobre C se apila si, una ${ivTxt('do4','si4')} de do`,
        notas:[...inA(['do4','mi4','sol4'],2,0),...inA(['do4','mi4','sol4','si4'],5.5,10,['t','t','t','a'])],
        textos:[inT(2,cifDe('do','M'),0),inT(5.5,cifDe('do','maj7'),10,'a')],
        sonido:[...inAc(0,'do3',['do4','mi4','sol4'],0.95),...inAc(1.0,'do3',['do4','mi4','sol4','si4'],1.7)]},
      {t:2.8,marca:'Tipos',etiqueta:'Tipos',titulo:'Cambian la tríada o la séptima',
        cifra:['maj7','7','m7','m7b5'].map(t=>cifDe('do',t)).join(' · '),detalle:'mayor con 7M, mayor con 7m, menor con 7m y disminuida con 7m',
        notas:['maj7','7','m7','m7b5'].flatMap((t,i)=>inA(ac('do',t).notas,0.9+i*1.85,i*6,ac('do',t).notas.map(n=>n.a?'a':'t'))),
        textos:['maj7','7','m7','m7b5'].map((t,i)=>inT(0.9+i*1.85,cifDe('do',t),i*6)),
        sonido:['maj7','7','m7','m7b5'].map((t,i)=>inS(i*0.6,ac('do',t).notas,i===3?1:0.6))},
      {t:5.8,marca:'Inversiones',etiqueta:'Estado',titulo:'Cuatro estados',
        cifra:[0,1,2,3].map(e=>bcDe(inv7(e))).join(' · '),detalle:'estado fundamental y tres inversiones, con su bajo cifrado',
        notas:[0,1,2,3].flatMap(e=>inA(inv7(e),0.75+e*1.75,e*7,['a','t','t','t'])),
        textos:[0,1,2,3].flatMap(e=>[inT(0.75+e*1.75,cifrado(ac('do','maj7'),e),e*7,null,'arriba'),inT(0.75+e*1.75,bcDe(inv7(e)),e*7,'a')]),
        sonido:[0,1,2,3].map(e=>inS(e*0.7,inv7(e),e===3?1.4:0.7))},
    ]},
  4:{curso:'Tema IV',titulo:tituloTema(4),subtitulo:'Notas de la melodía que no son del acorde, sobre C y G.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, cuatro notas con función melódica, con el acorde debajo.',
    cierre:{titulo:CIERRE,detalle:'Cada una se reconoce por cómo llega y cómo sale: por grado conjunto, por salto o ligada.'},
    fin:10.2, final:inA(['do4','mi4','sol4'],3.5,0,'a').map((n,i)=>({...n,d:i})),
    // el acorde va dibujado debajo de cada nota de la melodía (NFM_C, NFM_G; repetido con sigue() mientras suena) y suena con su bajo;
    // la nota con función melódica, en azul
    gestos:[
      {t:0,marca:'De paso',etiqueta:'Nota de paso',titulo:'Une dos notas del acorde',cifra:cifDe('do','M'),
        detalle:'mi – fa – sol sobre C: el fa no es del acorde y va de paso, por grado conjunto',
        notas:[...inA(NFM_C,1.5,0),inN('mi5',1.5,0),...sigue(NFM_C,3.5,4),inN('fa5',3.5,4,'a'),...sigue(NFM_C,5.5,8),inN('sol5',5.5,8)],
        textos:[inT(1.5,cifDe('do','M'),0,null,'arriba'),inT(3.5,'paso',4,'a')],
        sonido:[...inAc(0,'do3',NFM_C,1.7),inS(0,'mi5',0.4),inS(0.4,'fa5',0.4),inS(0.8,'sol5',0.9)]},
      {t:2.6,marca:'Bordadura',etiqueta:'Bordadura',titulo:'Sale y vuelve a la misma nota',cifra:cifDe('do','M'),
        detalle:'mi – fa – mi sobre C: el fa no es del acorde y borda el mi',
        notas:[...inA(NFM_C,1.5,0),inN('mi5',1.5,0),...sigue(NFM_C,3.5,4),inN('fa5',3.5,4,'a'),...sigue(NFM_C,5.5,8),inN('mi5',5.5,8)],
        textos:[inT(1.5,cifDe('do','M'),0,null,'arriba'),inT(3.5,'bordadura',4,'a')],
        sonido:[...inAc(0,'do3',NFM_C,1.7),inS(0,'mi5',0.4),inS(0.4,'fa5',0.4),inS(0.8,'mi5',0.9)]},
      {t:5.2,marca:'Suspensión',etiqueta:'Suspensión',titulo:'Se queda y luego baja',cifra:`${cifDe('do','M')} → ${cifDe('sol','M')}`,
        detalle:'el do de C se mantiene sobre G, donde no es del acorde, y resuelve bajando a si',
        notas:[...inA(NFM_C,1.5,0),inN('do5',1.5,0),...inA(NFM_G,3.5,6),{...inN('do5',3.5,6,'a'),liga:true},...sigue(['re4','sol4'],5.5,12),inN('si4',5.5,12)],   // liga: la misma nota, que sigue sonando
        textos:[inT(1.5,cifDe('do','M'),0,null,'arriba'),inT(3.5,cifDe('sol','M'),6,null,'arriba'),inT(3.5,'suspensión',6,'a')],
        sonido:[...inAc(0,'do3',NFM_C,0.6),...inAc(0.6,'sol2',NFM_G,1.6),inS(0,'do5',1.2),inS(1.2,'si4',1)]},
      {t:7.8,marca:'Anticipación',etiqueta:'Anticipación',titulo:'Llega antes que su acorde',cifra:`${cifDe('sol','M')} → ${cifDe('do','M')}`,
        detalle:'el do suena sobre G, donde no es del acorde, antes de que llegue C',
        notas:[...inA(NFM_G,1.5,0),inN('re5',1.5,0),...sigue(NFM_G,3.5,6),inN('do5',3.5,6,'a'),...inA(NFM_C,5.5,10),inN('do5',5.5,10)],
        textos:[inT(1.5,cifDe('sol','M'),0,null,'arriba'),inT(5.5,cifDe('do','M'),10,null,'arriba'),inT(3.5,'anticipación',6,'a')],
        sonido:[...inAc(0,'sol2',NFM_G,1),...inAc(1,'do3',NFM_C,1.6),inS(0,'re5',0.6),inS(0.6,'do5',0.4),inS(1,'do5',1.3)]},
    ]},
  5:{curso:'Tema V',titulo:tituloTema(5),subtitulo:'Notas por encima de la séptima, sobre Cmaj7.',
    inicio:'Pulsa «Escuchar»: en unos diez segundos, la cáscara del acorde y tres tensiones encima.',
    cierre:{titulo:CIERRE,detalle:'Primero la cáscara (fundamental, tercera y séptima); después, la tensión que suena encima.'},
    fin:9.9, final:inA(['do4','mi4','si4','re5'],3.5,0,['t','t','t','a']).map((n,i)=>({...n,d:i})),
    gestos:[
      {t:0,marca:'Cáscara',etiqueta:'Cáscara',titulo:'Fundamental, tercera y séptima',cifra:estr('do','maj7',[]).txt,detalle:'do, mi y si: lo que define el acorde',
        notas:inA(['do4','mi4','si4'],3.5,0),textos:[inT(3.5,'1 3 7',0)],
        sonido:inAc(0,'do3',['do4','mi4','si4'],2)},
      {t:2.5,marca:'Novena',etiqueta:'Novena',titulo:'Re, encima de la séptima',cifra:estr('do','maj7',['9']).txt,cifraHtml:estr('do','maj7',['9']).html,
        detalle:`re es la 9 de do: una ${ivTxt('do4','re5')}`,
        notas:[...inA(['do4','mi4','si4'],1.5,0),...inA(['do4','mi4','si4','re5'],5.5,8,['t','t','t','a'])],textos:[inT(5.5,'9',8,'a')],
        sonido:[...inAc(0,'do3',['do4','mi4','si4'],0.8),...inAc(0.8,'do3',['do4','mi4','si4','re5'],1.5)]},
      {t:5.0,marca:'Oncena',etiqueta:'Oncena aumentada',titulo:'Fa sostenido',cifra:estr('do','maj7',['#11']).txt,cifraHtml:estr('do','maj7',['#11']).html,
        detalle:`fa♯ es la ♯11 de do: una ${ivTxt('do4','fa#5')}`,
        notas:[...inA(['do4','mi4','si4'],1.5,0),...inA(['do4','mi4','si4','fa#5'],5.5,8,['t','t','t','a'])],textos:[inT(5.5,'♯11',8,'a')],
        sonido:[...inAc(0,'do3',['do4','mi4','si4'],0.8),...inAc(0.8,'do3',['do4','mi4','si4','fa#5'],1.5)]},
      {t:7.5,marca:'Trecena',etiqueta:'Trecena',titulo:'Ocupa el lugar de la quinta',cifra:estr('do','maj7',['13']).txt,cifraHtml:estr('do','maj7',['13']).html,
        detalle:'la, la 13, sustituye a sol: no suenan juntas',
        notas:[...inA(['do4','mi4','sol4','si4'],1.5,0,['t','t','g','t']),...inA(['do4','mi4','la4','si4'],5.5,9,['t','t','a','t'])],textos:[inT(1.5,'5',0),inT(5.5,'13',9,'a')],
        sonido:[...inAc(0,'do3',['do4','mi4','sol4','si4'],0.9),...inAc(0.9,'do3',['do4','mi4','la4','si4'],1.6)]},
    ]},
  6:{curso:'Tema VI',titulo:tituloTema(6),subtitulo:'La escala de Do mayor, su tritono, sus tríadas y las menores.',
    inicio:'Pulsa «Escuchar»: en unos diez segundos, la escala, el tritono, el campo diatónico y las escalas menores.',
    cierre:{titulo:CIERRE,detalle:'Los semitonos y el tritono dicen en qué tonalidad estás; las tríadas de cada grado forman su campo diatónico.'},
    fin:9.8, final:inA(['fa4','si4'],3.5,0,'r'),
    gestos:[
      {t:0,marca:'Escala',etiqueta:'Escala mayor',titulo:'De do a do',cifra:'Do mayor',detalle:'los semitonos están entre mi – fa y si – do',
        notas:escala(DO,'mayor').concat(nota('do5')).map((n,i)=>inN(n,i,Math.round(i*1.5),[2,3,6,7].includes(i)?'a':'t')),
        textos:[inT(2.5,'1',3,'a'),inT(6.5,'1',9,'a')],
        sonido:escala(DO,'mayor').concat(nota('do5')).map((n,i)=>inS(+(i*0.15).toFixed(2),n,i===7?0.6:0.2))},
      {t:1.9,marca:'Tritono',etiqueta:'Tritono',titulo:'Fa y si',cifra:ivTxt('fa4','si4'),detalle:`fa – si, ${ivSemis('fa4','si4')} semitonos: solo hay uno en la escala`,
        notas:[inN('fa4',1.5,0,'r'),inN('si4',3.5,4,'r'),...inA(['fa4','si4'],6,9,'r')],textos:[inT(6,ivTxt('fa4','si4'),9,'r')],
        sonido:[inS(0,'fa4',0.4),inS(0.4,'si4',0.5),inS(0.9,['fa4','si4'],1.2)]},
      {t:4.3,marca:'Campo diatónico',etiqueta:'Campo diatónico',titulo:'Una tríada en cada grado',
        cifra:[1,2,3,4,5,6,7].map(g=>cifrado(grado(DO,'mayor',g,false))).join(' '),detalle:'con las notas de la escala de Do mayor',
        notas:[1,2,3,4,5,6,7].flatMap(g=>inA(grado(DO,'mayor',g,false).notas,(g-1)*1.12+0.2,(g-1)*3)),
        textos:[1,2,3,4,5,6,7].map(g=>inT((g-1)*1.12+0.2,etiqGrado(g,'mayor'),(g-1)*3)),
        sonido:[1,2,3,4,5,6,7].map(g=>inS(+((g-1)*0.3).toFixed(2),grado(DO,'mayor',g,false).notas,g===7?0.9:0.32))},
      {t:7.3,marca:'Menores',etiqueta:'Escalas menores',titulo:'Natural, armónica y melódica',cifra:'sol · sol♯ · fa♯ sol♯',
        detalle:'subiendo hacia la: la armónica sube el sol; la melódica, también el fa',
        notas:MENORES.flatMap((xs,k)=>xs.map((x,i)=>inN(x,[[0.2,1.3],[2.6,3.7],[5,6.1,7.2]][k][i],Math.round(k*7.5+i*1.8),nota(x).a?'a':'t'))),
        textos:['natural','armónica','melódica'].map((x,k)=>inT([0.75,3.15,6.1][k],x,Math.round(k*7.5))),
        sonido:MENORES.flatMap((xs,k)=>xs.map((x,i)=>inS(+(k*0.75+i*0.18).toFixed(2),x,k===2&&i===2?0.8:0.2)))},
    ]},
  7:{curso:'Tema VII',titulo:tituloTema(7),subtitulo:'Los acordes de cada grado de Do mayor y cómo se nombran.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, las tétradas de Do mayor, sus nombres, la mayor armónica y una tensión.',
    cierre:{titulo:CIERRE,detalle:'Cada grado tiene su acorde, su nombre académico y popular, y sus tensiones disponibles.'},
    fin:10.9, final:inA(grado(DO,'mayor',1,true).notas,3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      {t:0,marca:'Tétradas',etiqueta:'Tétradas de Do mayor',titulo:'Una en cada grado',
        cifra:[1,2,3,4,5,6,7].map(g=>cifrado(grado(DO,'mayor',g,true))).join(' '),detalle:'del I al VII, con las notas de la escala',
        notas:[1,2,3,4,5,6,7].flatMap(g=>inA(grado(DO,'mayor',g,true).notas,(g-1)*1.12+0.2,(g-1)*3)),
        textos:[1,2,3,4,5,6,7].map(g=>inT((g-1)*1.12+0.2,etiqGrado(g,'mayor'),(g-1)*3)),
        sonido:[1,2,3,4,5,6,7].map(g=>inS(+((g-1)*0.3).toFixed(2),grado(DO,'mayor',g,true).notas,g===7?1:0.32))},
      {t:2.9,marca:'Nomenclatura',etiqueta:'Nomenclatura',titulo:'Académica y popular',
        cifra:`${gradoAcademico(5,'mayor',1,true)} · ${gradoPopular(5,'mayor',1)}`,detalle:`${cifrado(ac('sol','7'),1)}: grado con bajo cifrado, o grado y lo que hay en el bajo`,
        notas:[...inA(disponer(ac('sol','7'),0),1.5,0),...inA(arriba8(disponer(ac('sol','7'),1)),5.5,10,['a','t','t','t'])],
        textos:[inT(1.5,gradoAcademico(5,'mayor',0,true),0),inT(1.5,gradoPopular(5,'mayor',0),0,null,'arriba'),
          inT(5.5,gradoAcademico(5,'mayor',1,true),10,'a'),inT(5.5,gradoPopular(5,'mayor',1),10,'a','arriba')],
        sonido:[inS(0,disponer(ac('sol','7'),0),0.95),inS(1.0,arriba8(disponer(ac('sol','7'),1)),1.6)]},
      {t:5.7,marca:'Mayor armónica',etiqueta:'Mayor armónica',titulo:'El la baja a la♭',
        cifra:`${cifrado(grado(DO,'mayor',4,false))} → ${cifrado(grado(DO,'mayorArm',4,false))}`,detalle:`el IV se vuelve menor: ${etiqGrado(4,'mayorArm')}`,
        notas:[...inA(grado(DO,'mayor',4,false).notas,1.5,0),...inA(grado(DO,'mayorArm',4,false).notas,5.5,10,['t','a','t'])],
        textos:[inT(1.5,etiqGrado(4,'mayor'),0),inT(5.5,etiqGrado(4,'mayorArm'),10,'a')],
        sonido:[...inAc(0,'fa2',grado(DO,'mayor',4,false).notas,0.95),...inAc(1.0,'fa2',grado(DO,'mayorArm',4,false).notas,1.6)]},
      {t:8.4,marca:'Tensión',etiqueta:'Tensión disponible',titulo:'La novena sobre el V',cifra:estr('sol','7',['9']).txt,cifraHtml:estr('sol','7',['9']).html,
        detalle:`sobre el V de Do mayor están disponibles la ${tensDisp('mayor',5).t.map(tensTxt).join(' y la ')}`,
        notas:[...inA(['sol4','si4','re5','fa5'],1.5,0),...inA(['sol4','si4','re5','fa5','la5'],5.5,10,['t','t','t','t','a'])],textos:[inT(5.5,'9',10,'a')],
        sonido:[...inAc(0,'sol2',['sol4','si4','re5','fa5'],0.95),...inAc(1.0,'sol2',['sol4','si4','re5','fa5','la5'],1.7)]},
    ]},
  8:{curso:'Tema VIII',titulo:tituloTema(8),subtitulo:'Los grados de la menor con sus tres escalas.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, cómo cambian los grados de la menor según la escala.',
    cierre:{titulo:CIERRE,detalle:'La armónica da la sensible; la natural y la melódica cambian otros grados.'},
    fin:11, final:inA(grado(LA,'menorArm',1,false).notas,3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      {t:0,marca:'Armónica',etiqueta:'Menor armónica',titulo:'La sensible, sol♯',cifra:`${cifrado(grado(LA,'menorArm',1,false))} · ${cifrado(grado(LA,'menorArm',5,true))}`,
        detalle:`el ${etiqGrado(5,'menorArm')} tiene sol♯, a un semitono de la`,
        notas:[...inA(grado(LA,'menorArm',1,false).notas,1.5,0),...inA(grado(LA,'menorArm',5,true).notas,5.5,10,['t','a','t','t'])],
        textos:[inT(1.5,etiqGrado(1,'menorArm'),0),inT(5.5,etiqGrado(5,'menorArm'),10)],
        sonido:[...inAc(0,'la2',grado(LA,'menorArm',1,false).notas,0.95),...inAc(1.0,'mi2',grado(LA,'menorArm',5,true).notas,1.5)]},
      {t:2.8,marca:'Natural',etiqueta:'Menor natural',titulo:'Sin sensible',cifra:`${cifrado(grado(LA,'menorArm',5,true))} · ${cifrado(grado(LA,'menorNat',5,true))}`,
        detalle:`en la natural el sol no sube: el ${etiqGrado(5,'menorNat')} es menor`,
        notas:[...inA(grado(LA,'menorArm',5,true).notas,1.5,0),...inA(grado(LA,'menorNat',5,true).notas,5.5,10,['t','a','t','t'])],
        textos:[inT(1.5,etiqGrado(5,'menorArm'),0),inT(5.5,etiqGrado(5,'menorNat'),10,'a')],
        sonido:[...inAc(0,'mi2',grado(LA,'menorArm',5,true).notas,0.95),...inAc(1.0,'mi2',grado(LA,'menorNat',5,true).notas,1.5)]},
      {t:5.6,marca:'Melódica',etiqueta:'Menor melódica',titulo:'También sube el fa',cifra:`${cifrado(grado(LA,'menorArm',4,true))} → ${cifrado(grado(LA,'menorMel',4,true))}`,
        detalle:`con fa♯, el IV se vuelve mayor: ${etiqGrado(4,'menorMel')}`,
        notas:[...inA(grado(LA,'menorArm',4,true).notas,1.5,0),...inA(grado(LA,'menorMel',4,true).notas,5.5,10,['t','a','t','t'])],
        textos:[inT(1.5,etiqGrado(4,'menorArm'),0),inT(5.5,etiqGrado(4,'menorMel'),10,'a')],
        sonido:[...inAc(0,'re3',grado(LA,'menorArm',4,true).notas,0.95),...inAc(1.0,'re3',grado(LA,'menorMel',4,true).notas,1.5)]},
      {t:8.4,marca:'Cadencia',etiqueta:'Cadencia',titulo:'La sensible resuelve en la tónica',
        cifra:[[1,false],[5,true],[1,false]].map(([g,t])=>cifrado(grado(LA,'menorArm',g,t))).join(' → '),detalle:'sol♯ sube a la',
        notas:[...inA(grado(LA,'menorArm',1,false).notas,1,0),...inA(grado(LA,'menorArm',5,true).notas,3.5,7,['t','a','t','t']),...inA(grado(LA,'menorArm',1,false).notas,6,14,['a','t','t'])],
        textos:[inT(1,'I',0),inT(3.5,'V',7),inT(6,'I',14,'a')],
        sonido:[...inAc(0,'la2',grado(LA,'menorArm',1,false).notas,0.7),...inAc(0.7,'mi2',grado(LA,'menorArm',5,true).notas,0.7),...inAc(1.4,'la2',grado(LA,'menorArm',1,false).notas,1.6)]},
    ]},
  9:{curso:'Tema IX',titulo:tituloTema(9),subtitulo:'Reposo, alejamiento y tensión, en Do mayor.',
    inicio:'Pulsa «Escuchar»: en unos once segundos, las tres funciones y la resolución del tritono.',
    cierre:{titulo:CIERRE,detalle:'Tónica, subdominante y dominante: el papel de cada grado respecto del centro tonal.'},
    fin:11, final:inA(['do4','mi4','sol4'],3.5,0,'a').map((n,i)=>({...n,d:i})),
    gestos:[
      // funcion: la función y los grados que la representan (las pruebas lo comparan con FUNCIONES)
      {t:0,marca:'Tónica',etiqueta:'Tónica',titulo:'Reposo',cifra:`${cifDe('do','M')} · ${cifDe('la','m')}`,funcion:{f:'T',grados:['I','VI']},
        detalle:`el I, ${CERT_NOM[FUNCIONES.M.T.I]}; el VI, ${CERT_NOM[FUNCIONES.M.T.VI]}`,
        notas:[...inA(['do4','mi4','sol4'],1.5,0),...inA(['la4','do5','mi5'],5.5,12)],
        textos:[inT(1.5,'I',0),inT(5.5,'VI',12)],
        sonido:[...inAc(0,'do3',['do4','mi4','sol4'],1.2),...inAc(1.25,'la2',['la4','do5','mi5'],1.4)]},
      {t:2.95,marca:'Subdominante',etiqueta:'Subdominante',titulo:'Se aleja de la tónica',cifra:`${cifDe('fa','M')} · ${cifDe('re','m')}`,funcion:{f:'S',grados:['IV','II']},
        detalle:'el IV y el II: tienen el 4.º grado, fa, y no la sensible',
        notas:[...inA(['fa4','la4','do5'],1.5,0,['a','t','t']),...inA(['re4','fa4','la4'],5.5,12,['t','a','t'])],
        textos:[inT(1.5,'IV',0),inT(5.5,'II',12)],
        sonido:[...inAc(0,'fa2',['fa4','la4','do5'],1.2),...inAc(1.25,'re3',['re4','fa4','la4'],1.4)]},
      {t:5.9,marca:'Dominante',etiqueta:'Dominante',titulo:'Tensión',cifra:cifDe('sol','7'),funcion:{f:'D',grados:['V']},
        detalle:`la sensible, si, y el 4.º grado, fa, forman un tritono (${ivTxt('si4','fa5')})`,
        notas:inA(['sol4','si4','re5','fa5'],3.5,0,['t','r','t','r']),
        textos:[inT(3.5,'V',0)],
        sonido:[...inAc(0,'sol2',['sol4','si4','re5','fa5'],2.2)]},
      {t:8.5,marca:'Resolución',etiqueta:'Resolución',titulo:'El tritono se cierra',cifra:`${cifDe('sol','7')} → ${cifDe('do','M')}`,
        detalle:`si sube a do y fa baja a mi: de ${ivSemis('si4','fa5')} a ${ivSemis('do5','mi5')} semitonos`,
        notas:[...inA(['sol4','si4','re5','fa5'],1.5,0,['t','r','t','r']),...inA(['sol4','do5','mi5'],5.5,8,['t','a','a'])],
        textos:[inT(1.5,'V',0),inT(5.5,'I',8,'a')],
        sonido:[...inAc(0,'sol2',['sol4','si4','re5','fa5'],0.85),...inAc(0.85,['do2','do3'],['sol4','do5','mi5'],2.2)]},
    ]},
};
// el guion para el reproductor: la fila de marcas son las escenas y cada gesto marca la suya
function guionIntro(n){ const I=INTROS[n]; if(!I) return null;
  const gestos=I.gestos.map((g,i)=>({...g,nums:[i+1]}));
  return {...I,gestos,sin:'Saltear la introducción',pista:'Toca una escena para volver a verla y escucharla.',marcasAria:'Las escenas de la introducción',
    marcas:()=>gestos.map(g=>`<span class="esc">${esc(g.marca)}</span>`)}; }
const hayIntro=n=>has(INTROS,n);

/* ---------- Abrirla ---------- */
// alCerrar: en la primera visita, guardar la marca y devolver el foco al título del tema
function abrirIntro(n,alCerrar){ const G=guionIntro(n); if(G) abrirAnimacion(G,alCerrar); }
