// Pantallas de la versión con ranking global: elegir nick, tu cuenta, instalar y, para el dueño, jugadores y administradores.
(function (G) {
  if (!G.online) return;
  const O = G.online, $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
  const button = (text, onclick, cls = '') => el('button', { type: 'button', textContent: text, onclick, className: cls });
  function dialog(id, title, ...kids) {
    const d = el('dialog', { id, className: 'card' }, el('h2', { textContent: title }), ...kids); d.setAttribute('aria-label', title);
    d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('click', e => { if (e.target === d && d.dataset.stay === undefined) d.close(); }); document.body.append(d); return d;
  }
  const busy = async (b, say, job) => { b.disabled = true; say.textContent = ''; try { return await job(); } catch (e) { say.textContent = e.text || 'No se ha podido. Inténtalo de nuevo.'; } finally { b.disabled = false; } };
  const status = () => { const p = el('p', { className: 'say' }); p.setAttribute('role', 'status'); return p; };

  // --- Nick. Sale la primera vez, encima del menú. Sin conexión se puede jugar y elegirlo después.
  const nick = el('input', { id: 'nick', maxLength: 16, minLength: 3, required: true, autocomplete: 'nickname', spellcheck: false, enterKeyHint: 'go' }), nickSay = status(), nickGo = el('button', { type: 'submit', className: 'big', textContent: 'Entrar' });
  const code = el('input', { id: 'code', maxLength: 12, required: true, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false }), codeSay = status(), codeGo = el('button', { type: 'submit', className: 'big', textContent: 'Usar código' });
  const later = button('Jugar sin conexión', () => { skipped = true; welcome.close(); }); later.hidden = true; let skipped = false;
  const form1 = el('form', {}, el('label', { htmlFor: 'nick', textContent: 'Tus marcas se guardarán siempre con él y lo verá todo el mundo. Mejor que no sea tu nombre completo.' }), nick, nickSay, el('div', { className: 'row' }, nickGo, button('Ya tengo nick', () => swap(true)), later));
  const form2 = el('form', { hidden: true }, el('label', { htmlFor: 'code', textContent: 'En el dispositivo donde ya juegas, toca tu nick en el menú y pide un código. Escríbelo aquí.' }), code, codeSay, el('div', { className: 'row' }, codeGo, button('Volver', () => swap(false))));
  const welcome = dialog('welcome', 'Elige tu nick', form1, form2); welcome.dataset.stay = '';
  const swap = on => { form1.hidden = on; form2.hidden = !on; (on ? code : nick).focus(); };
  welcome.addEventListener('cancel', e => e.preventDefault());
  const enter = (b, say, job) => e => { e.preventDefault(); busy(b, say, async () => { try { await job(); welcome.close(); } catch (x) { later.hidden = !['red', 'servidor'].includes(x.code); throw x; } }); };
  form1.onsubmit = enter(nickGo, nickSay, () => O.register(nick.value)); form2.onsubmit = enter(codeGo, codeSay, () => O.enter(code.value));
  const ask = () => { if (O.ready || skipped || welcome.open || document.body.classList.contains('starting') || document.body.dataset.mode !== 'menu') return; nick.value ||= O.nick; welcome.showModal(); swap(false); };

  // --- Tu cuenta
  const who = el('p', { className: 'who' }), accSay = status(), shown = el('p', { className: 'code', hidden: true }), sure = el('div', { className: 'row', hidden: true });
  const getCode = button('Usar mi nick en otro dispositivo', () => busy(getCode, accSay, async () => { shown.textContent = await O.code(); shown.hidden = false; accSay.textContent = 'En el otro dispositivo, toca «Ya tengo nick» y escribe este código. Vale una vez, durante un día.'; }));
  const wipe = button('Borrar mi nick y mis marcas', () => { sure.hidden = false; sure.firstChild.focus(); }, 'quiet'), yes = button('Sí, borrar todo', () => busy(yes, accSay, async () => { await O.remove(); account.close(); ask(); })); sure.append(yes, button('No', () => { sure.hidden = true; }));
  const people = button('Jugadores y administradores', () => { account.close(); team.showModal(); list(); });
  const account = dialog('account', 'Tu nick', who, people, getCode, shown, accSay, wipe, sure, button('Cerrar', () => account.close(), 'big'));

  // --- Jugadores (solo el dueño; el servidor lo comprueba en cada acción)
  const find = el('input', { id: 'find', type: 'search', maxLength: 16, autocomplete: 'off', spellcheck: false }), rows = el('ul', { className: 'people' }), teamSay = status();
  const team = dialog('team', 'Jugadores', el('p', { textContent: 'Un administrador tiene todos los mundos abiertos.' }), el('label', { htmlFor: 'find', textContent: 'Buscar por nick' }), find, teamSay, rows, button('Cerrar', () => team.close(), 'big'));
  let turn = 0, wait = 0; find.oninput = () => { clearTimeout(wait); wait = setTimeout(() => list(), 300); };
  async function list() {
    const mine = ++turn; let r; try { r = await O.players(find.value); } catch (e) { if (mine === turn) { rows.replaceChildren(); teamSay.textContent = e.text; } return; } if (mine !== turn) return;
    teamSay.textContent = r.filas.length ? `${r.total} ${r.total === 1 ? 'jugador' : 'jugadores'} en total.` : 'No hay nadie con ese nick.';
    rows.replaceChildren(...r.filas.map(p => {
      const act = what => e => busy(e.target, teamSay, async () => { await O.change(p.id, what); await list(); }), admin = p.rol === 'admin';
      const key = button('Darle un código', e => busy(e.target, teamSay, async () => { teamSay.textContent = `Código para ${p.nick}: ${await O.code(p.id)}. Vale una vez, durante un día.`; }));
      return el('li', {}, el('div', {}, el('b', { textContent: p.nick }), el('small', { textContent: [p.rol === 'dueno' ? 'Dueño' : admin ? 'Administrador' : 'Jugador', `${p.superados} de ${G.config.route.length} mundos`, p.oculto && 'Fuera del ranking'].filter(Boolean).join(' · ') })),
        p.rol === 'dueno' ? null : el('div', { className: 'row' }, button(admin ? 'Quitar administrador' : 'Hacer administrador', act({ admin: !admin })), button(p.oculto ? 'Volver al ranking' : 'Sacar del ranking', act({ oculto: !p.oculto })), key));
    }));
  }

  // --- Instalar. Android y ordenador lo ofrecen con un botón; en iPhone se hace desde el menú Compartir.
  const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let offer = null; const install = button('Instalar', async () => {
    if (offer) { const o = offer; offer = null; install.hidden = true; return o.prompt(); }
    iphone.showModal(); if (O.ready) try { iosCode.textContent = await O.code(); iosHelp.hidden = iosCode.hidden = false; } catch { /* sin conexión: se puede pedir después */ }
  });
  // En el iPhone, la aplicación instalada no comparte datos con Safari: el código lleva el nick de un sitio a otro.
  const iosCode = el('p', { className: 'code', hidden: true }), iosHelp = el('p', { hidden: true, textContent: 'La primera vez que la abras, toca «Ya tengo nick» y escribe este código:' });
  const iphone = dialog('iphone', 'Instalar en el iPhone', el('ol', {}, el('li', { textContent: 'Abre esta página en Safari.' }), el('li', { textContent: 'Toca el botón Compartir.' }), el('li', { textContent: 'Elige «Añadir a pantalla de inicio».' })), iosHelp, iosCode, button('Entendido', () => iphone.close(), 'big'));
  install.hidden = installed || !apple; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; install.hidden = installed; }); addEventListener('appinstalled', () => { install.hidden = true; });

  // --- Menú
  const me = button('', () => { if (!O.ready) { skipped = false; return ask(); } who.textContent = `${O.nick}${O.owner ? ' · Dueño' : O.admin ? ' · Administrador' : ''}`; people.hidden = !O.owner; wipe.hidden = O.owner; shown.hidden = sure.hidden = true; accSay.textContent = ''; account.showModal(); });
  me.id = 'me'; install.id = 'install'; $('menu').append(me, install);
  const paint = () => { me.textContent = O.ready ? O.nick : 'Elegir nick'; G.refresh(); }; O.onChange(paint); paint();
  new MutationObserver(ask).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-mode'] }); O.sync().then(ask); ask();

  // --- Sin conexión y versiones nuevas: se cargan solas, pero nunca en mitad de una partida.
  if ('serviceWorker' in navigator && isSecureContext) {
    const had = !!navigator.serviceWorker.controller; let fresh = false;
    const reload = () => { if (fresh && document.body.dataset.mode === 'menu' && !document.querySelector('dialog[open]')) { fresh = false; location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange', () => { fresh = had; reload(); }); new MutationObserver(reload).observe(document.body, { attributes: true, attributeFilter: ['data-mode'] });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => { /* se juega igual, con conexión */ });
  }
})(globalThis.G ??= {});
