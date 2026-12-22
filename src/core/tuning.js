// Manejo del juego. Distancias en casillas (1 casilla = 64 unidades), tiempos en segundos.
// Velocidades, alturas y gravedad equivalen a las del Super Mario Bros. original. La aceleración y la frenada son
// más rápidas: Carlos probó las originales (22-12-2026) y se jugaba peor. Es igual en todos los mundos.
(function (G) {
  G.TILE = 64;
  G.TUNING = {
    walkSpeed: 5.6,
    runSpeed: 9.4,
    accel: 17.5,              // casillas/s²: 0,32 s de parado a velocidad de andar
    brake: 21.5,              // al soltar la dirección, en el suelo; en el aire no se frena
    skid: 35,                 // al cambiar de sentido
    // El salto depende de la velocidad que llevas. up: gravedad mientras subes con el botón pulsado; down: al soltarlo o caer.
    jumps: [
      { from: 0, speed: 15.1, up: 28.5, down: 96.8 },     // 4 casillas
      { from: 5.88, speed: 16.9, up: 28.5, down: 96.8 }   // con carrera, 5 casillas
    ],
    maxFall: 15,
    stomp: 15.1, stompLow: 9.5, // rebote al pisar un enemigo, manteniendo el salto o sin mantenerlo
    springHeight: 7.5,
    enemySpeed: 1.6,
    itemSpeed: 3.75,          // lo que corre el símbolo que sale de las cajas
    hurtSafe: 2.0,            // segundos a salvo tras encoger
    coyote: 0.07,             // ayudas invisibles: perdonan pulsaciones algo tarde o algo pronto
    buffer: 0.10,
    cornerNudge: 0.25
  };
})(globalThis.G ??= {});
