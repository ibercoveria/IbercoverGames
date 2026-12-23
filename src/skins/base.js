// Un personaje solo recibe una "pose" y se dibuja. No conoce teclas, físicas ni nivel.
// pose = { anim:'idle|run|jump|fall|skid|win', t, phase, speed 0..1, air -1..1, lean, blink, grounded }
// Origen (0,0) entre los pies, mirando a la derecha, unas 64 unidades de alto.
(function (G) {
  const D = G.draw;
  G.skins = {};
  G.registerSkin = (id, def) => { G.skins[id] = { ...def, id }; };

  // Piernas y brazos comunes para personajes dibujados por código.
  // Perspectiva: miran a la derecha y se les ve la cara, así que el brazo y la pierna de ese lado están al fondo (detrás del cuerpo, en tono oscuro) y los del lado de la espalda, delante, con el hombro a la vista.
  // El primer pie y la primera mano son los de delante; cada brazo se mueve al revés que su pierna.
  G.limbs = {
    feet(p, stride = 15) {
      if (p.feet) return p.feet; // postura impuesta (golpe de rayos X)
      if (!p.grounded) return p.air < 0 ? [[-13, -1, .5], [9, -12, -.2]] : [[-12, -9, .2], [12, -4, -.35]];
      if (p.anim === 'skid') return [[10, -1, -.3], [22, -2, -.4]];
      const k = Math.min(1, p.speed * 1.4);
      return [0, Math.PI].map((o, i) => [Math.sin(p.phase + o) * stride * k + (i ? 8 : -8) * (1 - k * .8), -Math.max(0, Math.cos(p.phase + o)) * 13 * k, -Math.max(0, Math.cos(p.phase + o)) * .4 * k]);
    },
    hands(p) {
      if (p.anim === 'win') return [[-27, -56], [27, -56]];
      if (!p.grounded) return p.air < 0 ? [[-22, -20], [24, -48]] : [[-27, -44], [27, -42]];
      if (p.anim === 'skid') return [[-24, -38], [16, -36]];
      const k = p.speed; return [[-20 - Math.sin(p.phase) * 16 * k, -22 - k * 5], [21 + Math.sin(p.phase) * 11 * k, -20 - k * 2]];
    }
  };

  // Personaje a partir de una hoja de sprites (arte final o de un ilustrador).
  // registerSkin('id', G.sheetSkin({ name, src, frameW, frameH, height: 72, anims: { idle:{row:0,frames:4,fps:6}, run:{...} } }))
  G.sheetSkin = function (o) {
    const img = new Image(); img.src = o.src;
    return { name: o.name, accent: o.accent || '#fff', draw(c, p) {
      if (!img.complete || !img.naturalWidth) return;
      const a = o.anims[p.anim] || o.anims.idle, f = Math.floor(p.t * a.fps) % a.frames, s = o.height / o.frameH;
      c.drawImage(img, f * o.frameW, a.row * o.frameH, o.frameW, o.frameH, -o.frameW * s / 2, -o.height, o.frameW * s, o.height);
    } };
  };
})(globalThis.G ??= {});
