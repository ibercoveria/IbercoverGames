// Preguntas y mundos: solo datos. Un mundo une nivel, preguntas, escenario y protagonista.
(function (G) {
  G.quizzes = {}; G.worlds = {};
  G.registerQuiz = def => {
    const seen = new Set();
    for (const q of def.questions) {
      const where = `Preguntas "${def.id}", "${q.id}"`;
      if (!q.id || seen.has(q.id)) throw new Error(`${where}: falta el id o está repetido`);
      if (!(q.options?.length >= 2 && q.options.length <= 4)) throw new Error(`${where}: debe tener de 2 a 4 opciones`);
      if (!(q.answer in q.options)) throw new Error(`${where}: answer no apunta a ninguna opción`);
      seen.add(q.id);
    }
    G.quizzes[def.id] = def;
  };
  G.registerWorld = def => { G.worlds[def.id] = def; };

  const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length; --i > 0;) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Reparte preguntas sin repetir en la partida; primero las que el jugador no ha visto (seen: Set de ids).
  G.createDeck = function (quiz, seen = new Set(), rnd = Math.random) {
    const all = shuffle(quiz.questions, rnd); let deck = [...all.filter(q => !seen.has(q.id)), ...all.filter(q => seen.has(q.id))], i = 0;
    return { next() {
      const q = deck[i++ % deck.length];
      return { id: q.id, q: q.q, explain: q.explain || '', options: shuffle(q.options.map((text, k) => ({ text, ok: k === q.answer })), rnd) };
    } };
  };
})(globalThis.G ??= {});
