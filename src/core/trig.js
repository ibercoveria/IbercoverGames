// Seno y coseno propios, solo con sumas y productos: dan exactamente lo mismo en todos los navegadores y en el servidor.
// Math.sin y Math.cos pueden variar en el último decimal, y el servidor repite cada partida para validar su marca.
// Mismo método que fdlibm; precisos para los ángulos del juego (menos de un millón).
(function (G) {
  const HI = 1.57079632673412561417, LO = 6.07710050650619224932e-11; // pi/2 en dos partes
  const S = [-1.66666666666666324348e-1, 8.33333333332248946124e-3, -1.98412698298579493134e-4, 2.75573137070700676789e-6, -2.50507602534068634195e-8, 1.58969099521155010221e-10];
  const C = [4.16666666666666019037e-2, -1.38888888888741095749e-3, 2.48015872894767294178e-5, -2.75573143513906633035e-7, 2.08757232129817482790e-9, -1.13596475577881948265e-11];
  const poly = (k, z) => k[0] + z * (k[1] + z * (k[2] + z * (k[3] + z * (k[4] + z * k[5]))));
  const sin = x => { const z = x * x; return x + z * x * poly(S, z); }, cos = x => { const z = x * x; return 1 - z / 2 + z * z * poly(C, z); };
  const at = (x, turn) => { const n = Math.round(x / 1.5707963267948966), r = x - n * HI - n * LO, q = (n + turn) & 3; return q === 0 ? sin(r) : q === 1 ? cos(r) : q === 2 ? -sin(r) : -cos(r); };
  G.sin = x => at(x, 0); G.cos = x => at(x, 1);
})(globalThis.G ??= {});
