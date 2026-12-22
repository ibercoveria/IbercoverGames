// Teclado, táctil y mando se reducen a { x, run, down, jump, jumpPressed }.
(function (G) {
  const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], JUMP = ['ArrowUp', 'KeyW', 'KeyZ'], RUN = ['Space', 'ShiftLeft', 'ShiftRight', 'KeyX'], DOWN = ['ArrowDown', 'KeyS'];
  const down = new Set(), touch = { left: false, right: false, jump: false, run: false, down: false }; let queued = false, padJump = false, padOn = false, dir = 0; // dir: última dirección pulsada; si coinciden las dos, manda la más reciente
  const toward = (d, on) => { if (on) dir = d; };
  const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || (e.target.tagName === 'BUTTON' && e.code === 'Space');
  addEventListener('keydown', e => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || !G.input.active) return;
    if ([...LEFT, ...RIGHT, ...JUMP, ...DOWN, ...RUN].includes(e.code)) e.preventDefault(); // ni flechas ni espacio mueven la página
    if (!e.repeat && JUMP.includes(e.code)) queued = true;
    if (!e.repeat) { toward(-1, LEFT.includes(e.code)); toward(1, RIGHT.includes(e.code)); }
    down.add(e.code);
  });
  addEventListener('keyup', e => down.delete(e.code));
  addEventListener('blur', () => G.input.release());
  const any = list => list.some(k => down.has(k));
  G.input = {
    active: false, // solo captura teclas durante la partida, no en menús ni preguntas
    touch(name, on) { if (name === 'jump' && on && !touch.jump) queued = true; if (on && !touch[name]) { toward(-1, name === 'left'); toward(1, name === 'right'); } touch[name] = on; },
    release() { down.clear(); for (const k in touch) touch[k] = false; },
    clear() { queued = false; },
    read() {
      const l = any(LEFT) || touch.left, r = any(RIGHT) || touch.right; let x = l && r ? dir : r - l, jump = any(JUMP) || touch.jump, run = any(RUN) || touch.run, crouch = any(DOWN) || touch.down, pad = null;
      try { pad = [...navigator.getGamepads()].find(p => p?.mapping === 'standard'); } catch { /* mando no disponible en este marco */ }
      // Algunos móviles anuncian un mando que no existe: solo cuenta desde que se pulsa un botón, y nunca tapa al teclado ni al táctil.
      if (pad && pad.buttons.some(b => b.pressed)) padOn = true;
      if (pad && padOn) {
        const ax = pad.axes[0] || 0; if (!l && !r) x = pad.buttons[14]?.pressed ? -1 : pad.buttons[15]?.pressed ? 1 : Math.abs(ax) > .3 ? ax : 0;
        run ||= !!(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed); crouch ||= !!pad.buttons[13]?.pressed || pad.axes[1] > .6;
        const j = !!(pad.buttons[0]?.pressed || pad.buttons[1]?.pressed); if (j && !padJump) queued = true; padJump = j; jump ||= j;
      }
      const jumpPressed = queued; queued = false; return { x, run, down: crouch, jump, jumpPressed };
    }
  };
})(globalThis.G ??= {});
