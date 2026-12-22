// Música y locuciones de cada mundo, por escenarios. La voz manda: mientras suena, la música baja.
// Usa <audio> para no cargar pistas enteras en memoria y para que funcione también abriendo el archivo a mano.
(function (G) {
  const MUSIC = .65, DUCKED = .15, FX = 2, FX_VOICE = 1, CROSSFADE = 2.5, FADE_OUT = 2, SETTLE = 1, VOICE_FADE = 2, VOICE_DELAY = .8, PAUSE = 2.5, clamp = v => Math.max(0, Math.min(1, v));
  const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  let ctx = null;

  function channel(loop) {
    const a = new Audio(); a.preload = 'auto'; a.loop = loop;
    let gain = null, blocked = false;
    a.volume = .5;
    if (a.volume !== .5) try { ctx ??= new AudioContext(); gain = ctx.createGain(); ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination); } catch { gain = null; } // iOS no deja cambiar volume
    const ch = {
      a, url: '', mix: 0,
      play() { if (a.paused && !blocked) a.play()?.catch(e => { if (e.name !== 'AbortError') blocked = true; }); },
      load(url) { ch.url = url; blocked = false; a.src = url; },
      volume(v) { v = clamp(v); if (gain) gain.gain.value = v; else a.volume = v; },
      // Los navegadores solo dejan sonar un <audio> si su primer play() sale de un clic o una tecla.
      unlock() { blocked = false; if (!ch.url) { a.src = SILENCE; a.play()?.catch(() => {}); } }
    };
    return ch;
  }

  let music = null, voice = null, front = 0, sound = null, zone = null, wait = 0, speaking = false, leaving = false, say = 1, stay = 0, duck = 1, rest = 1, master = 0, warm = [], next = [];
  const url = f => (sound.base || '') + f;

  // Las locuciones van por su cuenta: suenan enteras y en orden, sin mirar por dónde va el jugador. Cada partida sigue donde se quedó la anterior.
  const turn = new Map(), upcoming = () => sound.voices[(turn.get(sound) || 0) % sound.voices.length];
  const preload = files => files.filter(Boolean).map(f => { const a = new Audio(); a.preload = 'auto'; a.src = url(f); return a; });

  // Volver sobre los pasos no hace bailar el volumen: un cambio de escenario solo cuenta si el jugador se queda en él,
  // y una vez empezado se completa. Hasta entonces no se atiende al siguiente.
  function settle(dt, id) {
    if (id === zone) { stay = 0; return; }
    stay += dt; if (!music[1 - front].mix && (zone === null || stay >= SETTLE)) { stay = 0; enter(id); }
  }

  function enter(id) {
    zone = id; const z = sound.zones?.[id]; G.audio.deaf(!!z?.deaf); if (!z) return; // sin ficha: sigue lo que estuviera sonando
    if (z.music && music[front].url !== url(z.music)) {
      const other = music[1 - front]; if (other.url !== url(z.music)) { other.load(url(z.music)); other.mix = 0; }
      front = 1 - front;
    }
    const ids = Object.keys(sound.zones), n = sound.zones[ids[ids.indexOf(id) + 1]]; // adelanta la descarga del siguiente
    warm = preload([n?.music]);
  }

  G.soundtrack = {
    // Hay que llamarlo desde un clic o una tecla. Al repetir partida no corta lo que ya suena.
    start(def) {
      if (def !== sound) this.stop();
      sound = def || null; zone = null; G.audio.deaf(false); if (!speaking) wait = VOICE_DELAY; if (!sound) return;
      if (!music) {
        music = [channel(true), channel(true)]; voice = channel(false);
        for (const n of ['ended', 'error']) voice.a.addEventListener(n, () => { if (voice.url) { speaking = leaving = false; wait = PAUSE; } });
      }
      [...music, voice].forEach(c => c.unlock()); ctx?.resume?.();
    },
    stop() { if (!music) return; for (const c of [...music, voice]) { c.a.pause(); c.url = ''; c.mix = 0; } speaking = leaving = false; say = 1; sound = null; master = 0; duck = rest = 1; G.audio.level(1); G.audio.deaf(false); },
    get speaking() { return speaking; },
    // zoneId: escenario donde está el jugador; solo cambia la música. Las preguntas no tocan el sonido de fondo.
    // done: partida terminada, la voz se despide poco a poco. hush: suenan la fanfarria y la fiesta (audio.js); la música del mundo se retira hasta la siguiente partida.
    update(dt, zoneId, { active, hush, done }) {
      if (!sound) return;
      master = clamp(master + (active ? dt / 1.2 : -dt / FADE_OUT)); if (!active && !master) return this.stop();
      if (hush || !active) G.audio.deaf(false); else if (sound.zones?.[zoneId]?.deaf) G.audio.deaf(true); // la sordera llega de golpe y se va al asentarse en otro escenario
      rest = clamp(rest + (hush ? -dt / FADE_OUT : dt / 2)); if (done && speaking) leaving = true;
      if (active && !hush) settle(dt, zoneId);
      const on = G.audio.muted ? 0 : master * master;
      if (leaving && !done && say > .5) leaving = false; // se ha vuelto a jugar enseguida: sigue el mismo poema
      if (leaving && !(say = clamp(say - dt / VOICE_FADE))) { voice.a.pause(); speaking = leaving = false; wait = VOICE_DELAY; }
      if (!leaving && say < 1 && speaking) say = clamp(say + dt);
      if (sound.voices?.length && !speaking && active && !done && (wait -= dt) <= 0) { const f = upcoming(); turn.set(sound, (turn.get(sound) || 0) + 1); voice.load(url(f)); say = 1; speaking = true; next = preload([upcoming()]); }
      if (speaking) voice.play();
      voice.volume(on * say * say);
      const low = speaking, to = low ? DUCKED / MUSIC : 1;
      duck += (to - duck) * Math.min(1, dt / (low ? .25 : 1)); G.audio.level(low && !leaving ? FX_VOICE : FX);
      music.forEach((c, i) => {
        c.mix = clamp(c.mix + (i === front ? dt : -dt) / CROSSFADE);
        if (!c.url) return;
        if (c.mix > 0 || i === front) c.play(); else if (!c.a.paused) c.a.pause();
        c.volume(Math.sin(c.mix * Math.PI / 2) * MUSIC * duck * on * rest * rest);
      });
    }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && music) for (const c of [...music, voice]) c.a.pause(); });
})(globalThis.G ??= {});
