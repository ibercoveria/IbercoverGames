// Gigantes del Pasado: nivel, preguntas, protagonista, escenario inicial y sonido.
(function (G) {
  // Música provisional, compuesta para el juego: se cambiará por la del espectáculo cuando lleguen los vídeos completos.
  const M = n => ({ music: `musica-${n}.mp3` }), CUEVA = M('cueva'), SELVA = M('selva'), TORMENTA = M('tormenta'), MAR = M('mar'), NEON = M('neon'), CUENCA = M('cuenca');
  G.registerWorld({ id: 'gigantes', name: 'Gigantes del Pasado', short: 'Gigantes', levelId: 'gigantes', quizId: 'gigantes', skinId: 'croma', themeId: 'gigantes-cueva', quizLook: 'losa', gems: 'huevos',
    intro: 'De la cueva pintada a la jungla de neón: reúne los huevos y cuidado con el Concavenator, que te sigue los pasos.',
    sound: { base: 'assets/audio/gigantes/', zones: {
      'gigantes-cueva': CUEVA, 'gigantes-grieta': CUEVA, 'gigantes-jungla': SELVA, 'gigantes-valle': SELVA, 'gigantes-tormenta': TORMENTA,
      'gigantes-mar': MAR, 'gigantes-sima': MAR, 'gigantes-neon': NEON, 'gigantes-pulso': NEON, 'gigantes-guarida': TORMENTA, 'gigantes-cuenca': CUENCA
    } } });
})(globalThis.G ??= {});
