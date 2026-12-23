// Grabación de una partida y su repetición. Con las mismas entradas, el motor da siempre el mismo resultado:
// el servidor repite la partida entera y calcula él los puntos, así que no se fía de los que diga el navegador.
(function (G) {
  const DT = 1 / 120, FINE = 64, MAX_STEPS = 15 * 60 * 120, MAX_DRIFT = 60;
  const RUN = 1, DOWN = 2, JUMP = 4, PRESS = 8, DRIFT = 16;
  G.MAX_RUN = MAX_STEPS * DT; // segundos de juego que admite el ranking

  // Tramos de pasos iguales: [botones, dirección, cuántos, ...]. Respuestas: [paso, id de la pregunta, texto elegido o null].
  G.createRecorder = function (worldId) {
    const runs = [], answers = []; let steps = 0;
    return {
      // Se llama justo antes de G.step y deja la dirección como la verá el servidor (el mando da valores intermedios).
      step(input) {
        const x = Math.round((input.x || 0) * FINE), b = (input.run ? RUN : 0) | (input.down ? DOWN : 0) | (input.jump ? JUMP : 0) | (input.jumpPressed ? PRESS : 0) | (input.drift ? DRIFT : 0), n = runs.length;
        input.x = x / FINE; steps++;
        if (n && runs[n - 3] === b && runs[n - 2] === x) runs[n - 1]++; else runs.push(b, x, 1);
      },
      answer(id, text) { answers.push([steps, id, text ?? null]); },
      data: () => ({ world: worldId, runs: [...runs], answers: answers.map(a => [...a]) })
    };
  };

  const fail = why => ({ ok: false, why });
  // Devuelve { ok: true, entry } con la marca calculada, o { ok: false, why }.
  G.replay = function (data) {
    const world = Object.hasOwn(G.worlds, String(data?.world)) ? G.worlds[data.world] : null; if (!world) return fail('mundo');
    const { runs, answers } = data; if (!Array.isArray(runs) || !Array.isArray(answers) || !runs.length || runs.length % 3 || answers.length > 400) return fail('formato');
    let total = 0;
    for (let i = 0; i < runs.length; i += 3) {
      const [b, x, n] = [runs[i], runs[i + 1], runs[i + 2]];
      if (!Number.isInteger(b) || b < 0 || b > 31 || !Number.isInteger(x) || Math.abs(x) > FINE || !Number.isInteger(n) || n < 1) return fail('formato');
      if ((total += n) > MAX_STEPS) return fail('larga');
    }
    const L = G.buildLevel(G.levels[world.levelId]), s = G.createState(L), bank = new Map(G.quizzes[world.quizId].questions.map(q => [q.id, q])), used = new Set();
    let at = 0, next = 0, drift = 0;
    const reply = () => {
      while (next < answers.length && Array.isArray(answers[next]) && answers[next][0] === at) {
        const [, id, text] = answers[next++], q = bank.get(id); if (!q || s.asking < 0) return false;
        if (used.size === bank.size) used.clear(); if (used.has(id)) return false; used.add(id); // el mazo no repite hasta agotarse
        G.answer(L, s, text === q.options[q.answer]); drift = 0;
      }
      return true;
    };
    for (let i = 0; i < runs.length; i += 3) for (let k = 0, b = runs[i], x = runs[i + 1] / FINE; k < runs[i + 2]; k++) {
      if (!reply()) return fail('respuestas');
      const slow = !!(b & DRIFT); if (slow && (s.asking < 0 || ++drift > MAX_DRIFT)) return fail('ritmo');
      G.step(L, s, { x, run: !!(b & RUN), down: !!(b & DOWN), jump: !!(b & JUMP), jumpPressed: !!(b & PRESS), ...(slow && { drift: true }) }, DT, G.TUNING);
      s.events.length = 0; at++;
    }
    if (!reply() || next < answers.length) return fail('respuestas');
    return s.won ? { ok: true, entry: G.entry(L, s) } : fail('meta');
  };
  // La marca que se guarda, igual en el navegador y en el servidor.
  G.entry = (L, s) => ({ score: G.score(L, s).total, full: G.complete(L, s), time: Math.round(s.time * 10) / 10, right: s.right, asked: s.asked, deaths: s.deaths });
})(globalThis.G ??= {});
