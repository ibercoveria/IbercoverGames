// Pantallas de la versión con ranking global: elegir nick, tu cuenta, instalar y, para el dueño, jugadores y administradores.
(function (G) {
  if (!G.online) return;
  const O = G.online, $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
  const button = (text, onclick, cls = '') => el('button', { type: 'button', textContent: text, onclick, className: cls });
  function dialog(id, title, ...kids) {
    const d = el('dialog', { id, className: 'card' }, el('h2', { textContent: title }), ...kids); d.setAttribute('aria-label', title);
    d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('click', e => { if (e.target === d && d.dataset.stay === undefined) d.close(); }); document.body.append(d); return d;
  }
  // Hexágono del símbolo con un icono (los de index.html) o una letra dentro.
  const hex = (icon, letter = '') => { const t = document.createElement('template'); t.innerHTML = `<svg class="hex" viewBox="2 2 64 56" aria-hidden="true"><polygon class="back" points="64,33 51.5,54.6 26.5,54.6 14,33 26.5,11.4 51.5,11.4"/><polygon class="front" points="56,27 43.5,48.6 18.5,48.6 6,27 18.5,5.4 43.5,5.4"/>${icon ? `<use href="#${icon}" x="18" y="14" width="26" height="26"/>` : '<text x="31" y="35.5" text-anchor="middle"></text>'}</svg>`; if (!icon) t.content.querySelector('text').textContent = letter; return t.content.firstChild; };
  // Fila de opción: hexágono, título y explicación, como en «Cómo se juega».
  const line = (icon, title, text, onclick) => { const b = el('button', { type: 'button', className: 'line', onclick }, hex(icon), el('span', {}, el('b', { textContent: title }), text ? el('small', { textContent: text }) : null)); return b; };
  const busy = async (b, say, job) => { b.disabled = true; say.textContent = ''; try { return await job(); } catch (e) { say.textContent = e.text || 'No se ha podido. Inténtalo de nuevo.'; } finally { b.disabled = false; } };
  const status = () => { const p = el('p', { className: 'say' }); p.setAttribute('role', 'status'); return p; };

  // --- Código de administrador. Quien lo recibe lo mete en este desplegable, con el nick o en ajustes; vale pegar el mensaje entero.
  const LINK = location.origin + location.pathname;
  const adminField = (id, ...kids) => {
    const input = el('input', { id, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'XXXXX-XXXXX' }); input.setAttribute('aria-label', 'Código de administrador');
    input.oninput = () => { const m = /\b([A-Z0-9]{5})-([A-Z0-9]{5})\b/.exec(input.value); if (m) input.value = m[0]; };
    return { input, box: el('details', { className: 'key' }, el('summary', { className: 'line' }, hex('i-key'), el('span', {}, el('b', { textContent: 'Código de administrador' }), el('small', { textContent: 'Solo si te han dado uno.' }))), el('div', { className: 'inside' }, input, ...kids)) };
  };

  // --- Nick. Sale la primera vez, encima del menú. Sin conexión se puede jugar y elegirlo después.
  const nick = el('input', { id: 'nick', maxLength: 16, minLength: 3, required: true, autocomplete: 'nickname', spellcheck: false, enterKeyHint: 'go' }), nickSay = status(), nickGo = el('button', { type: 'submit', className: 'big', textContent: 'Entrar' });
  const code = el('input', { id: 'code', maxLength: 12, required: true, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false }), codeSay = status(), codeGo = el('button', { type: 'submit', className: 'big', textContent: 'Usar código' });
  const later = button('Jugar sin conexión', () => { skipped = true; welcome.close(); }); later.hidden = true; let skipped = false;
  const key1 = adminField('key1');
  const form1 = el('form', {}, el('label', { htmlFor: 'nick', textContent: 'Tus marcas se guardarán siempre con él y lo verá todo el mundo. Mejor que no sea tu nombre completo.' }), nick, key1.box, nickSay, el('div', { className: 'row' }, nickGo, button('Ya tengo nick', () => swap(true)), later));
  const form2 = el('form', { hidden: true }, el('label', { htmlFor: 'code', textContent: 'En el dispositivo donde ya juegas, toca tu nick en el menú y pide un código. Escríbelo aquí.' }), code, codeSay, el('div', { className: 'row' }, codeGo, button('Volver', () => swap(false))));
  const welcome = dialog('welcome', 'Elige tu nick', form1, form2); welcome.dataset.stay = '';
  const swap = on => { form1.hidden = on; form2.hidden = !on; (on ? code : nick).focus(); };
  welcome.addEventListener('cancel', e => e.preventDefault());
  const enter = (b, say, job) => e => { e.preventDefault(); busy(b, say, async () => { try { await job(); welcome.close(); } catch (x) { later.hidden = !['red', 'servidor'].includes(x.code); throw x; } }); };
  form1.onsubmit = enter(nickGo, nickSay, () => O.register(nick.value, key1.box.open && key1.input.value.trim() || undefined)); form2.onsubmit = enter(codeGo, codeSay, () => O.enter(code.value));
  const ask = () => { if (O.ready || skipped || welcome.open || document.body.classList.contains('starting') || document.body.dataset.mode !== 'menu') return; nick.value ||= O.nick; welcome.showModal(); swap(false); };

  // --- Tu nick
  const who = el('b'), role = el('small'), accSay = status(), shown = el('p', { className: 'code', hidden: true }), sure = el('div', { className: 'row', hidden: true });
  const getCode = line('i-phone', 'Usarlo en otro dispositivo', 'Te da un código para entrar con tu nick desde otro móvil u ordenador.', () => busy(getCode, accSay, async () => { shown.textContent = await O.code(); shown.hidden = false; accSay.textContent = 'En el otro dispositivo, toca «Ya tengo nick» y escribe este código. Vale una vez, durante un día.'; }));
  const wipe = line('i-bin', 'Borrar mi nick', 'Se borran también todas tus marcas.', () => { sure.hidden = false; sure.firstChild.focus(); }), yes = button('Sí, borrar todo', () => busy(yes, accSay, async () => { await O.remove(); account.close(); ask(); })); sure.append(yes, button('No', () => { sure.hidden = true; }));
  const people = line('i-people', 'Jugadores y administradores', 'Mira quién juega y abre todos los mundos a quien quieras.', () => { account.close(); team.showModal(); list(); });
  const account = dialog('account', 'Tu nick', el('div', { className: 'who' }, hex('i-user'), el('span', {}, who, role)), people, getCode, shown, accSay, wipe, sure, button('Volver', () => account.close(), 'big'));
  const openAccount = () => { if (!O.ready) { skipped = false; return ask(); } who.textContent = O.nick; role.textContent = O.owner ? 'Dueño' : O.admin ? 'Administrador' : 'Jugador'; people.hidden = !O.owner; wipe.hidden = O.owner; shown.hidden = sure.hidden = true; accSay.textContent = ''; account.showModal(); };

  // --- Jugadores (solo el dueño; el servidor lo comprueba en cada acción)
  const find = el('input', { id: 'find', type: 'search', maxLength: 16, autocomplete: 'off', spellcheck: false, placeholder: 'Buscar por nick' }), rows = el('ul', { className: 'people' }), teamSay = status(); find.setAttribute('aria-label', 'Buscar por nick');
  const team = dialog('team', 'Jugadores', el('p', { textContent: 'Toca a alguien para cambiar su acceso. Un administrador tiene todos los mundos abiertos.' }), find, teamSay, rows, button('Volver', () => team.close(), 'big'));
  let turn = 0, wait = 0, chosen = null; find.oninput = () => { clearTimeout(wait); wait = setTimeout(() => list(), 300); };
  async function list() {
    const mine = ++turn; let r; try { r = await O.players(find.value); } catch (e) { if (mine === turn) { rows.replaceChildren(); teamSay.textContent = e.text; } return; } if (mine !== turn) return;
    teamSay.textContent = r.filas.length ? `${r.total} ${r.total === 1 ? 'jugador' : 'jugadores'} en total` : 'No hay nadie con ese nick.';
    rows.replaceChildren(...r.filas.map(p => {
      const act = what => e => busy(e.target, teamSay, async () => { await O.change(p.id, what); await list(); }), admin = p.rol === 'admin', owner = p.rol === 'dueno';
      const key = button('Darle un código', e => busy(e.target, teamSay, async () => { say.textContent = `Código para ${p.nick}: ${await O.code(p.id)}. Vale una vez, durante un día.`; })), say = status();
      const head = [hex('', [...p.nick][0].toUpperCase()), el('span', {}, el('b', { textContent: p.nick }), el('small', { textContent: [owner ? 'Dueño' : admin ? 'Administrador' : 'Jugador', `${p.superados} de ${G.config.route.length} mundos`, p.por && `acceso de ${p.por}`, p.oculto && 'fuera del ranking'].filter(Boolean).join(' · ') }))];
      if (owner) return el('li', { className: 'admin' }, el('div', { className: 'line' }, ...head));
      const d = el('details', { open: chosen === p.id }, el('summary', { className: 'line' }, ...head), el('div', { className: 'row' }, button(admin ? 'Quitar administrador' : 'Hacer administrador', act({ admin: !admin })), button(p.oculto ? 'Volver al ranking' : 'Sacar del ranking', act({ oculto: !p.oculto })), key), say);
      d.addEventListener('toggle', () => { if (d.open) chosen = p.id; else if (chosen === p.id) chosen = null; }); return el('li', { className: admin ? 'admin' : '' }, d);
    }));
  }

  // --- Instalar. Android y ordenador lo ofrecen con un botón; en iPhone se hace desde el menú Compartir.
  const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let offer = null; const install = el('button', { type: 'button', id: 'install' }, hex('i-down'), el('span', { textContent: 'Instalar' })); install.onclick = async () => {
    if (offer) { const o = offer; offer = null; install.hidden = true; return o.prompt(); }
    iphone.showModal(); if (O.ready) try { iosCode.textContent = await O.code(); iosHelp.hidden = iosCode.hidden = false; } catch { /* sin conexión: se puede pedir después */ }
  };
  // En el iPhone, la aplicación instalada no comparte datos con Safari: el código lleva el nick de un sitio a otro.
  const iosCode = el('p', { className: 'code', hidden: true }), iosHelp = el('p', { hidden: true, textContent: 'La primera vez que la abras, toca «Ya tengo nick» y escribe este código:' });
  const iphone = dialog('iphone', 'Instalar en el iPhone', el('ol', {}, el('li', { textContent: 'Abre esta página en Safari.' }), el('li', { textContent: 'Toca el botón Compartir.' }), el('li', { textContent: 'Elige «Añadir a pantalla de inicio».' })), iosHelp, iosCode, button('Entendido', () => iphone.close(), 'big'));
  install.hidden = installed || !apple; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; install.hidden = installed; }); addEventListener('appinstalled', () => { install.hidden = true; });

  // --- Ajustes del menú. El sonido es el mismo botón de la rueda de la partida.
  const mirror = (id, icon, title) => { const b = line(icon, title, ' ', () => { $(id).click(); }), show = () => { b.hidden = $(id).hidden; b.querySelector('small').textContent = $(id).textContent.split(': ')[1] === 'sí' ? 'Activado' : 'Desactivado'; }; new MutationObserver(show).observe($(id), { childList: true, attributes: true, attributeFilter: ['hidden'] }); show(); return b; };
  // Quien es administrador crea códigos; quien no lo es puede meter uno.
  const key2Go = button('Usar código', () => busy(key2Go, key2Say, async () => { await O.promote(key2.input.value); key2.input.value = ''; key2.box.open = false; key2Say.textContent = 'Ya eres administrador: tienes todos los mundos abiertos.'; })), key2Say = status(), key2 = adminField('key2', key2Go);
  key2.input.addEventListener('keydown', e => { if (e.key === 'Enter') key2Go.click(); });
  const newCode = el('p', { className: 'code' }), invSay = status(), message = () => `Te doy acceso de administrador en Ibercover Challenge.\n1. Entra en ${LINK}\n2. Elige tu nick.\n3. Abre «Código de administrador» y pega este: ${newCode.textContent}\nVale para una sola persona y caduca en 7 días.`;
  const copy = button('Copiar código', async () => { try { await navigator.clipboard.writeText(newCode.textContent); invSay.textContent = 'Copiado.'; } catch { getSelection().selectAllChildren(newCode); invSay.textContent = 'Está seleccionado: cópialo desde ahí.'; } });
  const share = button('Compartir', async () => { try { await navigator.share({ text: message() }); } catch { /* lo ha cerrado */ } }, 'big'), using = el('div', { className: 'row' }, share, copy); share.hidden = !navigator.share;
  const make = button('Crear código', () => busy(make, invSay, async () => { newCode.textContent = await O.invite(); newCode.hidden = using.hidden = false; make.textContent = 'Crear otro'; make.className = ''; }), 'big');
  const invite = dialog('invite', 'Código de administrador', el('p', { textContent: 'Quien lo use tendrá todos los mundos abiertos y podrá dar acceso a otras personas. Vale para una sola persona y caduca a los 7 días.' }), newCode, using, invSay, el('div', { className: 'row' }, make, button('Volver', () => invite.close())));
  const give = line('i-key', 'Código de administrador', 'Da acceso a otra persona a todos los mundos.', () => { settings.close(); newCode.textContent = invSay.textContent = ''; newCode.hidden = using.hidden = true; make.textContent = 'Crear código'; make.className = 'big'; invite.showModal(); });
  const keys = () => { give.hidden = !O.admin; key2.box.hidden = !O.ready || O.admin; }; O.onChange(keys);
  // Degradado del fondo, solo para el dueño. Se ve al mover el deslizador y, al soltarlo, queda así para todo el mundo.
  function slider(say) {
    const r = el('input', { type: 'range', min: 0, max: 200, step: 5 }), show = () => { say.textContent = `${r.value} %${r.value === '100' ? ' (el de siempre)' : ''}`; }; r.setAttribute('aria-label', 'Intensidad del degradado');
    r.oninput = () => { show(); G.app.haze(Number(r.value)); };
    r.onchange = async () => { try { await O.setMist(Number(r.value)); say.textContent = `${r.value} %, para todo el mundo`; } catch (e) { reset(); say.textContent = `${e.code === 'red' ? 'Sin conexión' : 'No se ha podido'}: sigue en ${O.mist} %`; } };
    const reset = () => { r.value = O.mist; show(); G.app.haze(); }; return { r, reset };
  }
  const fogSay = el('small'), fog = slider(fogSay), fogLine = el('div', { className: 'line' }, hex('i-mist'), el('span', {}, el('b', { textContent: 'Degradado del fondo' }), fogSay, fog.r));
  // En la partida se aparta el panel y queda solo una barra abajo, con la escena a la vista.
  const barSay = el('span'), bar = slider(barSay), peek = button('Ver sin él', () => { const off = peek.textContent === 'Ver sin él'; G.app.haze(off ? 0 : Number(bar.r.value)); peek.textContent = off ? 'Ver con él' : 'Ver sin él'; });
  const fogBar = el('div', { id: 'fogbar', hidden: true }, el('p', {}, el('b', { textContent: 'Degradado ' }), barSay), bar.r, peek, button('Listo', () => closeFog(), 'big'));
  const closeFog = () => { if (fogBar.hidden) return; fogBar.hidden = true; document.body.classList.remove('fogging'); G.app.haze(); $('mist').focus({ preventScroll: true }); };
  bar.r.addEventListener('input', () => { peek.textContent = 'Ver sin él'; }); fogBar.addEventListener('keydown', e => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFog(); } });
  $('mist').onclick = () => { bar.reset(); peek.textContent = 'Ver sin él'; fogBar.hidden = false; document.body.classList.add('fogging'); bar.r.focus({ preventScroll: true }); };
  document.body.append(fogBar); new MutationObserver(() => { if (document.body.dataset.mode !== 'pause') closeFog(); }).observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });
  const mineLine = line('i-user', 'Tu nick', ' ', () => { settings.close(); openAccount(); });
  const settings = dialog('settings', 'Ajustes', mirror('mute', 'i-sound', 'Sonido'), fogLine, mineLine, give, key2.box, key2Say, el('p', { className: 'version', textContent: `Ibercover Challenge · Versión ${G.VERSION}` }), button('Volver', () => settings.close(), 'big'));
  const gear = el('button', { type: 'button', id: 'gear2' }, $('gear').firstElementChild.cloneNode(true)); gear.setAttribute('aria-label', 'Ajustes'); gear.onclick = () => { mineLine.querySelector('small').textContent = O.nick || 'Sin elegir'; key2Say.textContent = ''; keys(); fogLine.hidden = !O.owner; fog.reset(); settings.showModal(); };

  // --- Menú
  const name = el('span'), me = el('button', { type: 'button', id: 'me', onclick: openAccount }, hex('i-user'), name); $('ranks').after(install); $('menu').append(me, gear);
  const paint = () => { name.textContent = O.ready ? O.nick : 'Elegir nick'; G.refresh(); }; O.onChange(paint); paint();
  new MutationObserver(ask).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-mode'] }); O.sync().then(ask); ask();

  // --- Sin conexión y versiones nuevas: se cargan solas, pero nunca en mitad de una partida ni con una ventana abierta.
  // Se busca una versión nueva al abrir, al volver a la aplicación, al recuperar la conexión, al volver al menú y cada pocos minutos.
  if ('serviceWorker' in navigator && isSecureContext) {
    const had = !!navigator.serviceWorker.controller; let fresh = false, reg = null, last = Date.now();
    const free = () => document.body.dataset.mode === 'menu' && !document.querySelector('dialog[open]');
    const reload = () => { if (!fresh || !free()) return; fresh = false; try { sessionStorage.renovada = 1; } catch { /* se repite la entrada */ } location.reload(); };
    const look = (wait = 0) => { reload(); if (reg && !document.hidden && Date.now() - last >= wait) { last = Date.now(); reg.update().catch(() => {}); } };
    navigator.serviceWorker.addEventListener('controllerchange', () => { fresh = had; reload(); });
    new MutationObserver(() => { if (document.body.dataset.mode === 'menu') look(30000); }).observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });
    document.addEventListener('close', () => setTimeout(reload), true); // al cerrar una ventana <dialog>, que no cambia data-mode
    document.addEventListener('visibilitychange', () => look()); addEventListener('pageshow', e => { if (e.persisted) look(); }); addEventListener('online', () => look()); setInterval(() => look(120000), 60000);
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => { /* se juega igual, con conexión */ });
  }
})(globalThis.G ??= {});
