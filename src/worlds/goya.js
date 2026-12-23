// Goya: nivel, preguntas, protagonista, escenario inicial y sonido.
(function (G) {
  // Solo música, sin locuciones: nueve tramos sin voz de la banda sonora del espectáculo, en bucle.
  const M = n => ({ music: `musica-${n}.mp3` }), AMANECER = M('amanecer'), CALLES = M('calles'), PILAR = M('pilar'), ITALIA = M('italia'), CORTE = M('corte'), CAPRICHOS = { ...M('silencio'), deaf: true }, DESASTRES = M('desastres'), BURDEOS = M('burdeos'), LUZ = M('luz');
  G.registerWorld({ id: 'goya', name: 'Francisco de Goya', short: 'Goya', levelId: 'goya', quizId: 'goya', skinId: 'goya', themeId: 'goya-amanecer', quizLook: 'lienzo', gems: 'paletas',
    intro: 'De Fuendetodos a Burdeos, entre la luz y la tinta: reúne las paletas y devuelve el color a la fachada de Zaragoza.',
    sound: { base: 'assets/audio/goya/', zones: {
      'goya-amanecer': AMANECER, 'goya-fuendetodos': AMANECER, 'goya-retablo': AMANECER,
      'goya-ebro': CALLES, 'goya-calles': CALLES,
      'goya-pilar': PILAR, 'goya-italia': ITALIA, 'goya-palacio': CORTE,
      'goya-caprichos': CAPRICHOS, 'goya-desastres': DESASTRES, 'goya-burdeos': BURDEOS,
      'goya-tinta': DESASTRES, 'goya-regreso': LUZ
    } } });
})(globalThis.G ??= {});
