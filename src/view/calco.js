// Calca un dibujo que no cambia: lo ejecuta una vez, apunta sus formas ya colocadas y después solo las rellena, sin repetir las cuentas.
// Si el dibujo usa algo que no se puede calcar (letras, degradados, recortes), devuelve null y se sigue dibujando como siempre.
(function (G) {
  class Tracer {
    constructor(x, y) { this.ops = []; this.m = new DOMMatrix([1, 0, 0, 1, x, y]); this.stack = []; this.p = new Path2D(); this.fillStyle = this.strokeStyle = '#000000'; this.globalAlpha = this.lineWidth = 1; this.lineCap = 'butt'; this.lineJoin = 'miter'; }
    save() { const { m, fillStyle, strokeStyle, globalAlpha, lineWidth, lineCap, lineJoin } = this; this.stack.push({ m: DOMMatrix.fromMatrix(m), fillStyle, strokeStyle, globalAlpha, lineWidth, lineCap, lineJoin }); }
    restore() { const q = this.stack.pop(); if (q) { this.turn(); Object.assign(this, q); } }
    turn() { if (this.open) throw new Error('forma a medias'); } // girar con una forma empezada no se puede calcar
    translate(x, y) { this.turn(); this.m.translateSelf(x, y); }
    rotate(a) { this.turn(); this.m.rotateSelf(a * 180 / Math.PI); }
    scale(x, y) { this.turn(); this.m.scaleSelf(x, y); }
    beginPath() { this.p = new Path2D(); this.open = false; }
    fill(...a) { if (a.length || typeof this.fillStyle !== 'string') throw new Error('relleno'); const p = new Path2D(); p.addPath(this.p, this.m); this.ops.push({ p, col: this.fillStyle, a: this.globalAlpha }); this.open = false; }
  }
  for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'closePath']) Tracer.prototype[k] = function (...a) { this.open = true; this.p[k](...a); };
  for (const k of ['globalCompositeOperation', 'font', 'filter', 'shadowBlur']) Object.defineProperty(Tracer.prototype, k, { set() { throw new Error(k); } });

  G.trace = (x, y, draw) => { const r = new Tracer(x, y); try { draw(r); return r.ops; } catch { return null; } };
  G.retrace = (c, ops) => { const A = c.globalAlpha; for (const q of ops) { c.globalAlpha = A * q.a; c.fillStyle = q.col; c.fill(q.p); } c.globalAlpha = A; };
})(globalThis.G ??= {});
