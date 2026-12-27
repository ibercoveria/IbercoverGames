// Mundos en pruebas: solo los ve el dueño (Carlos, 2026-12-27). Ni jugadores ni administradores los ven en el menú ni en el ranking, y su móvil
// no los descarga. Sus archivos van aquí, en el orden en que se cargan, y NO en index.html ni en route (src/config.js). Pueden ser .js o .css:
//   gigantes: ['css/gigantes.css', 'src/themes/gigantes-comun.js', 'src/skins/gigantes.js', 'src/levels/gigantes.js', 'src/quizzes/gigantes.js', 'src/worlds/gigantes.js', 'src/fichas/gigantes.js']
// La clave es el id del mundo. Sus imágenes y sonidos, en carpetas con ese mismo nombre: assets/gigantes/, assets/audio/gigantes/;
// los de la ficha, assets/fichas/gigantes.webp, gigantes.mp4 y gigantes-bucle.mp4.
// Para publicarlo: se pasan los archivos a index.html, se quita de aquí y se añade el id a route. Así queda abierto para los
// administradores y los jugadores lo abren al superar el anterior.
// Ojo: el repositorio y la web son públicos. Quien sepa buscar puede ver estos archivos, aunque no salgan en el juego.
(function (G) {
  G.previews = {
    gigantes: ['css/gigantes.css', 'src/themes/gigantes-fieras.js', 'src/themes/gigantes-vecinos.js', 'src/skins/gigantes.js', 'src/themes/gigantes-escenarios.js', 'src/themes/gigantes-trampas.js', 'src/themes/gigantes-fauna.js', 'src/themes/gigantes-paisajes.js', 'src/bosses/concavenator.js',
      'src/levels/gigantes.js', 'src/quizzes/gigantes.js', 'src/worlds/gigantes.js']
  };
  let state = '';
  // Carga los archivos una sola vez. Avisa con done cuando el juego ya los tiene; si falla la red, se vuelve a intentar la próxima vez.
  G.loadPreviews = done => {
    const files = Object.values(G.previews).flat(); if (state || !files.length) return; state = 'cargando';
    const add = f => new Promise((ok, no) => {
      const css = f.endsWith('.css'), e = document.createElement(css ? 'link' : 'script'), src = `${f}?v=${G.VERSION || ''}`;
      if (css) { e.rel = 'stylesheet'; e.href = src; } else e.src = src;
      e.onload = ok; e.onerror = () => { e.remove(); no(new Error(f)); }; document.head.append(e);
    });
    (async () => { for (const f of files) await add(f); state = 'lista'; done(); })().catch(e => { state = ''; console.warn('Mundo en pruebas sin cargar:', e.message); });
  };
})(globalThis.G ??= {});
