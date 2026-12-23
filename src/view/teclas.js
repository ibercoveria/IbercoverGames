// Dibujo de las teclas y lo que hace cada una. Rellena las listas .teclas de index.html; solo se ven en ordenador.
// Windows avisa de sus «teclas especiales» al pulsar Mayús cinco veces seguidas y una página no puede evitarlo: por eso el superpoder, que pide pulsar mucho, se enseña con la X.
(function (G) {
  const arrow = turn => `<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(${turn} 12 12)" d="M12 20V5M5 11l7-7 7 7"/></svg>`;
  const KEYS = { izquierda: [arrow(-90), 'Flecha izquierda'], derecha: [arrow(90), 'Flecha derecha'], arriba: [arrow(0), 'Flecha arriba'], abajo: [arrow(180), 'Flecha abajo'], espacio: ['Espacio', '', 'ancha'], mayus: ['⇧ Mayús', 'Mayúsculas'], x: ['X'], esc: ['Esc', 'Escape'] };
  const ROWS = [
    [['izquierda', 'derecha'], 'Moverte'],
    [['espacio', 'o', 'arriba'], 'Saltar', 'Mantén pulsado para llegar más alto.'],
    [['mayus', 'o', 'x'], 'Correr', 'Mantén pulsado. Corriendo saltas más lejos.'],
    [['abajo'], 'Agacharte', 'Solo cuando eres grande.'],
    [['x'], 'Superpoder', 'Contra el enemigo final, un ataque en cada pulsación.'],
    [['esc'], 'Pausa y ajustes']
  ];
  for (const list of document.querySelectorAll('.teclas')) list.innerHTML = ROWS.map(([keys, name, more]) => `<li><div>${keys.map(k => { const q = KEYS[k]; return q ? `<span class="tecla ${q[2] || ''}"${q[1] ? ` role="img" aria-label="${q[1]}"` : ''}>${q[0]}</span>` : `<em>${k}</em>`; }).join('')}</div><div><span><b>${name}</b>${more ? `<small>${more}</small>` : ''}</span></div></li>`).join('');
})(globalThis.G ??= {});
