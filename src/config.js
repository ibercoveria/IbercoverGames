// Mundo con el que arranca el juego. Cada mundo indica su nivel, preguntas, escenario y protagonista.
// boss: false quita el enemigo final, el superpoder y su tramo de nivel en todos los mundos; lo demás queda igual.
// route: orden de los mundos en el menú y en el que se van abriendo en la versión con ranking global.
// answerTime: segundos para responder, contados desde que se ven las respuestas.
(function (G) {
  G.config = { worldId: 'prueba', answerTime: 7, boss: true, route: ['prueba', 'goya', 'camoes'] };
})(globalThis.G ??= {});
