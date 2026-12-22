// PLANTILLA de escenario. Copia este archivo, cambia 'mi-tema' y añade su <script> en index.html.
// Funciona tal cual y enseña todo lo que se puede definir. Lo que se borre se hereda del tema base (src/themes/base.js).
// Medidas: una casilla son 64 unidades; una capa de fondo mide w x h = 1800 x 720 y se repite a lo ancho.
(function (G) {
  const D = G.draw;
  // Repite un dibujo en los bordes para que la capa encaje consigo misma.
  const wrap = (c, w, x, fn) => { for (const k of [-w, 0, w]) { c.save(); c.translate(x + k, 0); fn(); c.restore(); } };
  // Forma rellena que se afina: sin líneas de grosor uniforme.
  const hill = (c, h, W, H, col) => { c.beginPath(); c.moveTo(-W, h); c.bezierCurveTo(-W * .45, h - H * .25, -W * .4, h - H, 0, h - H); c.bezierCurveTo(W * .4, h - H, W * .45, h - H * .25, W, h); c.closePath(); c.fillStyle = col; c.fill(); };

  G.registerTheme('mi-tema', {
    name: 'Mi tema',
    // morphFrom: 'otro-tema',  // este escenario es el anterior transformado: crece en el sitio, una vez por partida (ver README)

    palette: { // el resto de colores (coin, gem, spring, enemy, drop, brick, check, goal...) está en base.js
      sky: ['#2f9df0', '#74cdfb', '#d8f5ff'], abyss: '24,112,140', // abyss: fondo de los precipicios, en 'r,g,b'
      ground: '#ffb52e', groundDeep: '#d9691c', groundMark: '#f29620', cap: '#3ccb3f', capLight: '#a5f25a', capShade: '#168a3c',
      ledge: '#ff8f4a', ledgeDark: '#b8481d', ledgeLight: '#ffc795', mover: '#ff5c7f', moverDark: '#b3264d', moverLight: '#ffb3c4'
    },

    // Forma del suelo. mark: detalle suelto dentro de la tierra; solo se coloca donde cabe (hasta 38 a cada lado y 46 hacia arriba).
    tiles: { radius: 20, scallop: 24, capDepth: 22, mark(c, P, rnd) { const w = 26 + rnd() * 44; D.round(c, -w / 2, -4, w, 8, 4, P.groundMark); } },

    // Nubes o cualquier cosa del cielo: no se hunden al cambiar de escenario, solo pasan de unas a otras, con deriva propia (unidades/s).
    air: { parallax: .04, drift: 5, paint(c, w, h) { for (const [x, y] of [[300, 150], [900, 90], [1500, 190]]) wrap(c, w, x, () => { for (const [a, r] of [[-40, 22], [0, 32], [42, 24]]) D.ellipse(c, a, y, r * 1.3, r, '#ffffff'); }); } },

    // Fondos, de lejos a cerca. parallax .06 a .45; fill es el color que sigue por debajo de la capa.
    layers: [
      { parallax: .1, fill: '#a9dff0',
        // shift: 300,  // desplaza la capa para que una figura quede a la vista al llegar
        paint(c, w, h) { for (const [x, W, H] of [[250, 330, 300], [820, 380, 380], [1450, 340, 320]]) wrap(c, w, x, () => hill(c, h, W, H, '#a9dff0')); },
        // Lo que se mueve: depende de t, nunca del jugador. Con calm (menos movimiento) t vale 0. view.top y view.bottom: bordes de la pantalla.
        // view.clear, de 0 a 1: cuánto se ve la capa sin la escena anterior delante. Una animación de una sola vez espera a que sea casi 1.
        live(c, w, h, t, calm, view) { // un globo
          const x = (((400 - t * 9) % w) + w) % w; // despacio y hacia la izquierda, para que no parezca que sigue al jugador
          wrap(c, w, x, () => { const y = 330 + Math.sin(t * .6) * 8; D.ellipse(c, 0, y, 26, 31, '#ff8f4a'); D.ellipse(c, -8, y - 8, 7, 12, '#ffc795'); D.round(c, -8, y + 38, 16, 11, 4, '#b8481d'); });
        } },
      { parallax: .3, fill: '#62c98c',
        paint(c, w, h) { for (const [x, W, H] of [[100, 260, 130], [640, 320, 170], [1200, 300, 140], [1620, 240, 150]]) wrap(c, w, x, () => hill(c, h, W, H, '#62c98c')); },
        // Suelo del fondo que se ve desde las plataformas altas. No fijar globalAlpha: multiplicarlo.
        floor(c, w, depth) { for (let y = 40; y < depth; y += 70) for (let x = (y % 140) + 40; x < w; x += 180) D.ellipse(c, x, y, 46, 7, '#56b97e'); }
        // grow(c, w, h, g, t, rnd) {}  // solo con morphFrom: pinta la capa entera mientras crece, g de 0 a 1
      }
    ],

    // Adornos sobre el suelo: uno cada tantas casillas (every), de media. rnd es fijo para cada adorno. g: avance de morphFrom.
    props: [{ every: 5, paint(c, P, rnd, t, g) { const H = 24 + rnd() * 20, b = Math.sin(t * 1.6 + H) * 3; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(k * 7 - 4, 2); c.quadraticCurveTo(k * 9, -H * .6, k * 13 + b, -H); c.quadraticCurveTo(k * 9 + 5, -H * .5, k * 7 + 4, 2); c.fillStyle = P.capShade; c.fill(); } } }],

    ambient: { count: 16, colors: ['#ffffff', '#fff3b0'], size: 4, fall: 18, drift: -26, shape: 'leaf' }, // motas en el aire: leaf, circle o rain
    // light: { color: '255,226,150', radius: 220, alpha: .15 },  // halo alrededor del jugador, para escenarios oscuros

    // Efectos: se hereda todo; aquí solo lo que cambie. Mantener los sonidos parecidos en todos los mundos.
    particles: { land: { colors: ['#a5f25a', '#ffffff'] } },
    // sounds: { jump: { notes: [330], slide: 1.9 } },

    // Objetos con dibujo propio. Origen en el punto de apoyo; moneda y coleccionable, en el centro; plataformas, en su esquina superior izquierda.
    // La caja de pregunta y el símbolo de Ibercover son iguales en todos los mundos: no se cambian.
    entities: {
      // gem(c, P, t) {}                      coleccionable del mundo; también es el icono del marcador
      // coin(c, P, t, i) {}                  moneda
      // enemy(c, P, t, dead) {}              mira a la derecha
      // ledge(c, P, w) {}                    plataforma fija
      // mover(c, P, w, h, t) {}              plataforma móvil
      // sink(c, P, w, h, t, k) {}            plataforma que se hunde: k va de 0 (en su sitio) a 1 (ha bajado una casilla)
      // brick(c, P) {}  spring(c, P, k) {}   ladrillo y muelle (k = 1 recién usado)
      // checkpoint(c, P, t, on) {}  goal(c, P, t, won) {}
      // drop(c, P, t, { phase, k }) {}       gota que cae y hace daño
      // water(c, P, w, depth, t, boats) {}   agua en los huecos del suelo, por delante de las barcas
    }
  });
})(globalThis.G ??= {});
