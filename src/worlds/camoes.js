// Un mundo enlaza nivel, preguntas, protagonista, escenario inicial y sonido.
(function (G) {
  const LISBOA = { music: 'musica-lisboa.mp3' }, PARAISO = { music: 'musica-paraiso.mp3' }, TORMENTA = { music: 'musica-tormenta.mp3' }, CALMA = { music: 'musica-calma.mp3' }, LETRAS = { music: 'musica-letras.mp3' };
  // Las 21 locuciones que mejor suenan de la grabación original. Acaban en final de estrofa o de frase y suenan enteras y seguidas, sin depender del escenario.
  const voces = Array.from({ length: 21 }, (_, i) => `voz-${String(i + 1).padStart(2, '0')}.mp3`);
  G.registerWorld({ id: 'camoes', name: 'Luís de Camões', short: 'Camões', levelId: 'camoes', quizId: 'camoes', skinId: 'camoes', themeId: 'camoes-lisboa', quizLook: 'papiro', gems: 'pergaminos',
    intro: 'De la vieja Lisboa al paraíso, el fuego y el mar: recupera las páginas del poema y conviértelas en libro.',
    // Cada grupo de escenarios comparte música.
    sound: { base: 'assets/audio/camoes/', voices: voces, zones: {
      'camoes-lisboa': LISBOA, 'camoes-plaza': LISBOA, 'camoes-rua': LISBOA,
      'camoes-seco': PARAISO, 'camoes-paraiso': PARAISO, 'camoes-rio': PARAISO,
      'camoes-fuego': TORMENTA, 'camoes-mar': TORMENTA,
      'camoes-calma': CALMA,
      'camoes-letras': LETRAS, 'camoes-poemas': LETRAS, 'camoes-fiesta': LETRAS
    } } });
})(globalThis.G ??= {});
