(function (G) {
  G.registerWorld({ id: 'prueba', name: 'Mundo base', short: 'Base', levelId: 'nivel-1', quizId: 'ejemplo', skinId: 'brote', themeId: 'pradera',
    sandbox: { themes: ['pradera', 'gruta', 'plano'] }, // aquí se puede cambiar de escenario y de protagonista
    intro: 'Un recorrido corto para cogerle el punto.' });
})(globalThis.G ??= {});
