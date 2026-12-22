// Sonidos sintetizados a partir de theme.sounds. Para usar archivos bastaría cambiar play().
(function (G) {
  let ac = null, master = null, dull = null, ring = null, level = 1, tune = null;
  function note(out, v, [at, len, ...hz], t0, beat) {
    for (const f of hz) {
      const t = t0 + at * beat, d = len * beat, g = ac.createGain(); let o; if (t < ac.currentTime) continue;
      if (f) { o = ac.createOscillator(); o.type = v.wave; o.frequency.value = f; }
      else { o = ac.createBufferSource(); const b = o.buffer = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v.vol, t + .008); g.gain.linearRampToValueAtTime(v.vol * .6, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d * .95);
      o.connect(g).connect(out); o.start(t); o.stop(t + d);
    }
  }
  // Con la página oculta la melodía se para, y sigue donde estaba al volver.
  document.addEventListener('visibilitychange', () => { if (!tune && !ring) return; if (document.hidden) ac.suspend(); else ac.resume()?.catch?.(() => {}); });

  G.audio = {
    muted: false,
    // Volumen general de los efectos; la banda sonora lo sube para que se oigan sobre la música.
    level(v) { if (master && v !== level) { level = v; master.gain.setTargetAtTime(.8 * v, ac.currentTime, .1); } },
    unlock() { try { ac ??= new AudioContext(); if (!master) { master = ac.createGain(); master.gain.value = .8; dull = ac.createBiquadFilter(); dull.type = 'lowpass'; dull.Q.value = .3; dull.frequency.value = 20000; master.connect(dull).connect(ac.destination); } ac.resume()?.catch?.(() => {}); } catch { ac = null; } },
    play(def, pitch = 1) {
      if (!def || !master || this.muted || ac.state !== 'running') return;
      def.notes.forEach((hz, i) => {
        const t = ac.currentTime + i * def.dur * .75, o = ac.createOscillator(), g = ac.createGain();
        o.type = def.wave; o.frequency.setValueAtTime(hz * pitch, t);
        if (def.slide) o.frequency.exponentialRampToValueAtTime(hz * pitch * def.slide, t + def.dur);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(def.vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + def.dur * 1.3);
        o.connect(g).connect(master); o.start(t); o.stop(t + def.dur * 1.4);
      });
    },
    // Sordera: un pitido de oídos que baja enseguida y queda muy suave, y los efectos se oyen apagados. Al recuperarse, todo vuelve poco a poco.
    deaf(on) {
      if (!master || on === !!ring) return; const t = ac.currentTime, f = dull.frequency; f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(on ? 950 : 20000, t + (on ? .5 : 3));
      if (!on) { const { out, osc, vol } = ring; ring = null; vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(0, t, .6); setTimeout(() => { osc.forEach(o => o.stop()); out.disconnect(); }, 4000); return; }
      const out = ac.createGain(), vol = ac.createGain(), osc = [[2093, 1], [2099, .6], [1046.5, .25]].map(([hz, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = v; o.connect(g).connect(vol); o.start(t); return o; }); // dos tonos casi iguales: el pitido late despacio
      vol.gain.setValueAtTime(0, t); vol.gain.linearRampToValueAtTime(.045, t + .25); vol.gain.setTargetAtTime(.007, t + 1.1, 1.3); out.gain.value = this.muted ? 0 : 1; vol.connect(out).connect(ac.destination); ring = { out, osc, vol };
    },
    // Melodía: { beat, voices: [{ wave, vol, notes: [[golpe, duración, Hz...]] }] }. Hz 0 es percusión.
    // then: melodía que empieza en su golpe `at` y se repite, compás a compás, hasta quiet().
    tune(score, then) {
      this.quiet(); if (!master || ac.state !== 'running') return;
      const out = ac.createGain(), t0 = ac.currentTime + .03, mine = tune = { out, timer: 0 }; out.gain.value = this.muted ? 0 : 1; out.connect(master);
      for (const v of score.voices) for (const n of v.notes) note(out, v, n, t0, score.beat);
      if (!then) return;
      let bar = 0; const long = then.bar * then.beat, start = t0 + then.at * score.beat;
      const ahead = () => { // siempre hay un par de segundos escritos por delante
        while (tune === mine && start + bar * long < ac.currentTime + 2) {
          const k = bar % then.bars, t = start + (bar - k) * long;
          for (const v of then.voices) for (const n of v.notes) if (Math.floor(n[0] / then.bar) === k) note(out, v, n, t, then.beat);
          bar++;
        }
      };
      ahead(); mine.timer = setInterval(ahead, 400);
    },
    // Se despide con un fundido (fade: segundos).
    quiet(fade = .8) { if (!tune) return; const { out, timer } = tune; clearInterval(timer); tune = null; out.gain.setTargetAtTime(0, ac.currentTime, fade / 4); setTimeout(() => out.disconnect(), fade * 2000); },
    mute(v) { this.muted = v; ring?.out.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .04); tune?.out.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .04); }
  };
  // Fanfarria de la meta, compuesta para el juego (re mayor). Va al compás de los saltitos: un golpe, un salto.
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitch = n => { const m = /^([A-G])(s?)(\d)$/.exec(n); return m ? 440 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) - 9) / 12 + +m[3] - 4) : 0; }; // Fs5 es fa sostenido 5; lo demás, percusión
  const line = str => str.trim().split(/\s+/).map(w => { const [at, len, ...n] = w.split(':'); return [+at, +len, ...n.map(pitch)]; });
  G.fanfare = { beat: G.PARTY?.beat || .42, voices: [
    { wave: 'square', vol: .085, notes: line('0:.5:D5 .5:.25:A5 .75:.25:Fs5 1:.75:A5 1.75:.25:B5 2:.5:B5 2.5:.25:G5 2.75:.25:B5 3:.75:D6 3.75:.25:Cs6 4:.5:D6 4.5:.25:A5 4.75:.25:D6 5:.5:Fs6 5.5:.5:D6 6:.33:E6 6.33:.33:Cs6 6.66:.34:E6 7:2:Fs6') },
    { wave: 'square', vol: .045, notes: line('0:.5:A4 .5:.5:D5 1:1:Fs5 2:1:D5 3:1:G5 4:1:Fs5 5:1:A5 6:.33:Cs6 6.33:.33:A5 6.66:.34:Cs6 7:2:A5:D6') },
    { wave: 'triangle', vol: .24, notes: line('0:.5:D3 .5:.5:A2 1:.5:D3 1.5:.5:A2 2:.5:G2 2.5:.5:B2 3:.5:G2 3.5:.5:B2 4:.5:D3 4.5:.5:Fs3 5:.5:B2 5.5:.5:D3 6:.5:A2 6.5:.5:A3 7:2:D3') },
    { wave: 'noise', vol: .1, notes: line('0:.3:x .5:.2:x 1:.3:x 1.5:.2:x 2:.3:x 2.5:.2:x 3:.3:x 3.5:.2:x 4:.3:x 4.5:.2:x 5:.3:x 5.5:.2:x 6:.2:x 6.33:.2:x 6.66:.2:x 7:.4:x') }
  ] };

  // Fiesta: sigue a la fanfarria al mismo compás y se repite en el resumen y el ranking, hasta salir o volver a jugar. Compuesta para el juego.
  // Cada compás son ocho corcheas: nota, "-" alarga la anterior y "." calla. D:Fs es un acorde.
  const steps = bars => bars.flatMap((bar, b) => { const out = []; bar.trim().split(/\s+/).forEach((w, i) => { if (w === '-') out.at(-1)[1] += .5; else if (w !== '.') out.push([b * 4 + i / 2, .5, ...w.split(':').map(pitch)]); }); return out; });
  const CHORD = { D: ['D3', 'A3', 'Fs4:A4'], Bm: ['B2', 'Fs3', 'Fs4:B4'], G: ['G2', 'D3', 'G4:B4'], A: ['A2', 'E3', 'E4:Cs5'], Fsm: ['Fs2', 'Cs3', 'Fs4:Cs5'] };
  const song = 'D Bm G A D Bm G D G A Fsm Bm G A D A'.split(' ').map(c => CHORD[c]); song[6] = [...CHORD.G, ...CHORD.A];
  G.party = { beat: G.fanfare.beat, at: 8, bar: 4, bars: 16, voices: [
    { wave: 'square', vol: .056, notes: steps([
      'Fs5 - A5 Fs5 D5 - Fs5 A5', 'B5 - A5 Fs5 D5 - - .', 'G5 - B5 G5 D5 - G5 B5', 'A5 - - Cs6 E6 - Cs6 A5',
      'D6 - A5 Fs5 A5 - D5 Fs5', 'B5 - A5 B5 Fs5 - - .', 'G5 B5 D6 B5 A5 Cs6 E6 Cs6', 'D6 - - A5 D6 - . .',
      'B5 - - G5 B5 - D6 -', 'Cs6 - - A5 Cs6 - E6 -', 'Cs6 - A5 - Fs5 - A5 -', 'B5 - - - Fs5 - B5 -',
      'G5 - B5 - D6 - B5 G5', 'A5 - Cs6 - E6 - Cs6 A5', 'Fs6 - E6 D6 A5 - D6 -', 'E6 - Cs6 - A5 . A5 Cs6']) },
    { wave: 'square', vol: .023, notes: steps(song.map(([, , c, , , d = c]) => `. ${c} . ${c} . ${d} . ${d}`)) },
    { wave: 'triangle', vol: .2, notes: steps(song.map(([r, q, , r2 = r, q2 = q]) => `${r} . ${q} ${r} ${r2} . ${q2} .`)) },
    { wave: 'noise', vol: .06, notes: steps(song.map((_, b) => b % 8 === 7 ? 'x . x . x x x x' : 'x . x x x . x .')) }
  ] };
})(globalThis.G ??= {});
