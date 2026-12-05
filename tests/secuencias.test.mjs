// Funciones puras de secuencias.js: las ayudas de escucha «Lento» y «Solo el bajo» de los dictados.
import { cargar, suite, ok, eq, fin } from './lib.mjs';

const { ralentizar, soloBajo, secProgresion } = cargar(['ralentizar', 'soloBajo', 'secProgresion'], ['js/datos.js', 'js/teoria.js', 'js/secuencias.js']);
const prog = secProgresion([{ bajo: 36, voces: [60, 64, 67] }, { bajo: 43, voces: [59, 62, 67] }], 1.5);

suite('Solo el bajo');
const b = soloBajo(prog);
eq(b.length, 2, 'un evento de bajo por acorde');
ok(b.every(e => e.r === 'bass'), 'solo quedan eventos con r:bass');
eq(b.map(e => e.m[0]), [36, 43], 'son las notas del bajo, en orden');
eq(prog.length, 4, 'la secuencia original no se modifica');
eq(soloBajo([{ t: 0, m: [60], d: 1 }]), [], 'sin bajo no queda nada');

suite('Lento');
const l = ralentizar(prog), l2 = ralentizar(prog, 2);
eq(l.map(e => e.t), prog.map(e => e.t * 1.5), 'el momento de cada evento se multiplica por 1,5');
eq(l.map(e => e.d), prog.map(e => e.d * 1.5), 'la duración se multiplica por 1,5');
eq(l2.map(e => e.t), prog.map(e => e.t * 2), 'admite otro factor');
eq(l.map(e => e.m), prog.map(e => e.m), 'las notas no cambian');
eq(l.map(e => e.r), prog.map(e => e.r), 'el papel no cambia');
eq(prog[1].t, 0, 'la secuencia original no se modifica');
eq(ralentizar(soloBajo(prog)).length, 2, 'se pueden combinar');
suite('Presentación');
{ const { secPresentacion, PRESENTACION } = cargar(['secPresentacion', 'PRESENTACION'], ['js/datos.js', 'js/presentacion.js']);
  const sec = secPresentacion(), dur = Math.max(...sec.map(e => e.t + e.d));
  ok(sec.length > 20 && sec.every(e => e.t >= 0 && e.d > 0 && e.m.length && e.m.every(m => Number.isInteger(m) && m >= 30 && m <= 96)), 'la secuencia es válida');
  ok(dur <= 12, `dura como mucho 12 s (${dur.toFixed(1)} s)`);
  eq(PRESENTACION.flatMap(g => g.nums).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'pasa por los nueve temas, en orden');
  ok(PRESENTACION.every((g, i) => !i || g.t > PRESENTACION[i - 1].t), 'los gestos van uno tras otro');
  const ix = PRESENTACION.find(g => g.nums.includes(9)).notas;
  eq(ix.filter(n => n.c === 'r').map(n => n.st), [34, 38], 'tema IX: el tritono si–fa va en rojo');
  eq(ix.filter(n => n.c === 'a').map(n => n.st), [35, 37], 'tema IX: resuelve cerrándose en do–mi');
  ok(PRESENTACION.every(g => g.notas.every(n => Number.isInteger(n.d) && n.d >= 0 && n.d <= 8)), 'los retrasos de las notas tienen clase (pr-d0 a pr-d8)');
}
suite('Introducciones de los temas');
{ const { INTROS, guionIntro, secGuion, nota, midi, cifrado, acorde, FUNCIONES, cleanSet } = cargar(['INTROS', 'guionIntro', 'secGuion', 'nota', 'midi', 'cifrado', 'acorde', 'FUNCIONES', 'cleanSet'],
    ['js/datos.js', 'js/teoria.js', 'js/presentacion.js', 'js/intros.js']);
  const temas = Object.keys(INTROS).map(Number);
  eq(temas, [1, 2, 3, 4, 5, 6, 7, 8, 9], 'hay intro de los nueve temas');
  for (const n of temas) {
    const I = INTROS[n], G = guionIntro(n), sec = secGuion(G.gestos), dur = Math.max(...sec.map(e => e.t + e.d));
    ok(sec.every(e => e.t >= 0 && e.d > 0 && e.m.length && e.m.every(m => Number.isInteger(m) && m >= 30 && m <= 96)), `tema ${n}: la secuencia es válida`);
    ok(dur <= 12, `tema ${n}: dura como mucho 12 s (${dur.toFixed(1)} s)`);
    ok(I.gestos.length >= 3 && I.gestos.length <= 4, `tema ${n}: 3 o 4 escenas`);
    ok(I.gestos.every((g, i) => !i || g.t > I.gestos[i - 1].t), `tema ${n}: las escenas van una tras otra`);
    ok(I.fin > I.gestos.at(-1).t && I.fin <= dur, `tema ${n}: la pantalla final llega tras la última escena, mientras suena`);
    eq(G.gestos.map(g => g.nums), I.gestos.map((g, i) => [i + 1]), `tema ${n}: cada escena marca la suya`);
    eq(G.marcas().length, I.gestos.length, `tema ${n}: una marca por escena`);
    ok(I.gestos.every((g, i) => !i || I.gestos[i - 1].t + Math.max(...I.gestos[i - 1].sonido.map(e => e.t + e.d)) <= g.t + 0.01), `tema ${n}: una escena termina de sonar antes de la siguiente`);
    for (const g of I.gestos) {
      const todas = g.notas.concat(I.final);
      ok(todas.every(x => Number.isInteger(x.d) && x.d >= 0 && x.d <= 24) && (g.textos || []).every(x => Number.isInteger(x.d) && x.d >= 0 && x.d <= 24), `tema ${n}, ${g.marca}: los retrasos tienen clase (pr-d0 a pr-d24)`);
      // cada nota aparece cuando empieza a sonar, salvo la que sigue ligada (su retraso, en décimas, es el momento de un evento que la toca)
      ok(g.notas.every(x => x.liga || g.sonido.some(e => e.r !== 'bass' && e.m.includes(x.m) && Math.abs(e.t * 10 - x.d) <= 1.5)), `tema ${n}, ${g.marca}: cada nota aparece cuando suena`);
      ok(g.notas.every(x => 't a r g'.split(' ').includes(x.c) && x.s >= 0 && x.s <= 7.5 && x.st >= 26 && x.st <= 42), `tema ${n}, ${g.marca}: notas en el pentagrama, con color válido`);
      // lo que se ve es lo que suena: cada nota dibujada suena, y todo lo que suena (salvo el bajo) está dibujado
      const dib = new Set(g.notas.map(x => x.m)), suena = new Set(g.sonido.filter(e => e.r !== 'bass').flatMap(e => e.m));
      eq([...dib].sort(), [...suena].sort(), `tema ${n}, ${g.marca}: las notas dibujadas son las que suenan`);
      ok(g.etiqueta && g.titulo && g.cifra && g.detalle && g.marca && !/undefined|null|NaN/.test(g.cifra + g.detalle), `tema ${n}, ${g.marca}: el rótulo está completo`);
    }
  }
  // tema I: las cifras salen del cálculo de intervalos
  const t1 = INTROS[1].gestos;
  eq(t1.map(g => g.cifra), ['3', '3M · 3m', '5j', '3M + 6m = 8j'], 'tema I: número, calidad, 5j y complementarios');
  ok(/4 semitonos; do – mi♭, 3$/.test(t1[1].detalle) && /4 \+ 8 = 12/.test(t1[3].detalle), 'tema I: los semitonos son los de la tabla');
  eq(t1[1].notas.filter(x => x.alt).map(x => [x.alt, x.c]), [[-1, 'a']], 'tema I: el mi♭ lleva su bemol, en azul');
  // tema IX: cada grado está en FUNCIONES con la función que dice la escena; el tritono va en rojo y se cierra en do–mi
  const t9 = INTROS[9].gestos;
  for (const g of t9.filter(g => g.funcion)) ok(g.funcion.grados.every(x => FUNCIONES.M[g.funcion.f][x]), `tema IX, ${g.marca}: ${g.funcion.grados.join(' y ')} son de ${g.funcion.f} en mayor`);
  eq(t9[3].cifra, `${cifrado(acorde(nota('sol'), '7'))} → ${cifrado(acorde(nota('do'), 'M'))}`, 'tema IX: G7 → C, con el cifrado de la app');
  eq(t9[3].notas.filter(x => x.c === 'r').map(x => x.m), [71, 77], 'tema IX: el tritono si–fa va en rojo');
  eq(t9[3].notas.filter(x => x.c === 'a').map(x => x.m), [72, 76], 'tema IX: resuelve en do–mi, en azul');
}
fin();
