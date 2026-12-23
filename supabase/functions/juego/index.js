// Servidor del juego. Cada jugador tiene una llave al azar en su dispositivo; aquí solo se conoce su huella.
// Las marcas no se aceptan: se recibe la partida grabada, se repite con las mismas reglas y se guarda lo que salga.
import reglas from './reglas/index.js'; // las últimas versiones del motor, los niveles y las preguntas

const env = k => Deno.env.get(k) ?? '', BASE = env('SUPABASE_URL');
const KEY = (() => { try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS')); return k.default ?? Object.values(k)[0]; } catch { return env('SUPABASE_SERVICE_ROLE_KEY'); } })();
const MAX_BODY = 400_000, HEX = /^[0-9a-f]{64}$/, UUID = /^[0-9a-f-]{36}$/i;

class Fallo extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status; } }

async function db(fn, args) {
  const headers = { apikey: KEY, 'content-type': 'application/json' }; if (KEY.startsWith('ey')) headers.authorization = `Bearer ${KEY}`; // solo las claves antiguas van también ahí
  const r = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(args) });
  if (!r.ok) { console.error(fn, r.status, await r.text()); throw new Fallo('servidor', 500); }
  const out = await r.json(); if (out?.error) throw new Fallo(out.error, out.error === 'permiso' ? 403 : out.error === 'sesion' ? 401 : 400);
  return out;
}
const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
const azar = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const cupo = async (clave, max) => { if (!await db('juego_cupo', { p_clave: clave, p_max: max })) throw new Fallo('espera', 429); };

// Nick: de 3 a 16 letras, números, espacios, guiones o puntos. Dos que solo cambian en tildes, mayúsculas o signos son el mismo.
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const RESERVADOS = ['ibercover', 'administrador', 'moderador', 'oficial'], FEOS = ['mierda', 'gilipolla', 'cabron', 'hijoputa', 'hijodeputa', 'maricon', 'follar', 'cojones', 'hitler', 'nigger', 'fuck', 'bitch', 'subnormal', 'violador'], SOLOS = ['admin', 'polla', 'zorra', 'nazi', 'puta', 'puto', 'putas', 'cono', 'pene', 'culo', 'negrata', 'moro', 'sudaca'];
function nickLimpio(v) {
  const nick = String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(), clave = llano(nick);
  if (nick.length < 3 || nick.length > 16 || clave.length < 3 || !/^[\p{Script=Latin}\p{M}0-9 ._-]+$/u.test(nick)) throw new Fallo('nick');
  const letras = clave.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's');
  if ([clave, letras].some(c => RESERVADOS.some(r => c.includes(r)) || FEOS.some(f => c.includes(f)) || SOLOS.includes(c))) throw new Fallo('nick-no');
  return { nick, clave };
}
const codigoLimpio = v => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin las que se confunden
function codigoNuevo() { let t = ''; while (t.length < 10) { const [b] = crypto.getRandomValues(new Uint8Array(1)); if (b < LETRAS.length * 8) t += LETRAS[b % LETRAS.length]; } return t; }

const acciones = {
  async alta({ nick, codigo }, { ip }) {
    const n = nickLimpio(nick); await cupo(`alta:${ip}`, 120); // un evento entero puede salir por la misma red
    if (codigo) await cupo(`admin:${ip}`, 20);
    const llave = azar(32), yo = await db('juego_alta', { p_nick: n.nick, p_clave: n.clave, p_huella: await sha(llave), ...(codigo && { p_codigo: await sha(codigoLimpio(codigo)) }) });
    if (!yo) throw new Fallo('nick-usado', 409); return { llave, yo };
  },
  async entrar({ codigo }, { ip }) {
    await cupo(`entrar:${ip}`, 30); const llave = azar(32), yo = await db('juego_entrar', { p_codigo: await sha(codigoLimpio(codigo)), p_huella: await sha(llave) });
    if (!yo) throw new Fallo('codigo'); return { llave, yo };
  },
  async yo(_, { huella }) { const yo = await db('juego_yo', { p_huella: huella }); if (!yo) throw new Fallo('sesion', 401); return { yo }; },
  async partida({ reglas: version, partida }, { huella }) {
    const yo = await db('juego_yo', { p_huella: huella }); if (!yo) throw new Fallo('sesion', 401);
    await cupo(`partida:${yo.id}`, 60); const G = Object.hasOwn(reglas, String(version)) ? reglas[version] : null; if (!G) throw new Fallo('version', 409);
    const orden = G.config.route, i = orden.indexOf(partida?.world); if (i < 0) throw new Fallo('mundo');
    if (yo.rol === 'jugador' && i > 0 && !yo.superados.includes(orden[i - 1]) && !yo.superados.includes(orden[i])) throw new Fallo('cerrado', 403);
    const datos = { world: partida.world, runs: partida.runs, answers: partida.answers }; let r; try { r = G.replay(datos); } catch { r = { ok: false, why: 'formato' }; }
    if (!r.ok) { console.warn('partida rechazada', version, orden[i], r.why); throw new Fallo('partida', 422); }
    return { marca: r.entry, ...await db('juego_marca', { p_huella: huella, p_mundo: orden[i], p_partida: await sha(JSON.stringify(datos)), p_reglas: version, p_marca: r.entry, p_repeticion: datos }) };
  },
  ranking: ({ mundo }, { huella }) => db('juego_ranking', { p_huella: huella, p_mundo: mundo == null ? null : String(mundo) }),
  async codigo({ para }, { huella }) {
    const codigo = codigoNuevo(); await db('juego_codigo', { p_huella: huella, p_codigo: await sha(codigo), p_para: uuid(para, true) }); return { codigo: `${codigo.slice(0, 5)}-${codigo.slice(5)}` };
  },
  // Código de administrador: lo crea un administrador (invitar) y quien lo mete pasa a serlo (admin).
  async invitar(_, { huella }) {
    await cupo(`invitar:${huella}`, 20); const codigo = codigoNuevo(); await db('juego_invitar', { p_huella: huella, p_codigo: await sha(codigo) }); return { codigo: `${codigo.slice(0, 5)}-${codigo.slice(5)}` };
  },
  async admin({ codigo }, { huella, ip }) {
    await cupo(`admin:${ip}`, 20); await cupo(`admin:${huella}`, 10); return { yo: await db('juego_hacer_admin', { p_huella: huella, p_codigo: await sha(codigoLimpio(codigo)) }) };
  },
  // Ajustes que valen para todo el mundo: los lee cualquiera y los cambia el dueño.
  ajustes: () => db('juego_ajustes', {}),
  ajustar({ degradado, niebla }, { huella }) { // niebla: sí o no, de la 1.14 y anteriores
    const v = typeof niebla === 'boolean' ? (niebla ? 100 : 0) : degradado; if (!Number.isInteger(v) || v < 0 || v > 200) throw new Fallo('formato');
    return db('juego_ajustar', { p_huella: huella, p_degradado: v });
  },
  borrar: (_, { huella }) => db('juego_borrar', { p_huella: huella }),
  jugadores: ({ busca }, { huella }) => db('juego_jugadores', { p_huella: huella, p_busca: llano(String(busca ?? '').slice(0, 40)) }),
  cambiar: ({ jugador, admin, oculto }, { huella }) => db('juego_cambiar', { p_huella: huella, p_jugador: uuid(jugador), p_admin: typeof admin === 'boolean' ? admin : null, p_oculto: typeof oculto === 'boolean' ? oculto : null })
};
const uuid = (v, opcional) => { if (opcional && v == null) return null; if (!UUID.test(String(v))) throw new Fallo('jugador'); return v; };
const SIN_LLAVE = ['alta', 'entrar', 'ranking', 'ajustes'];

async function atender(req) {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-llave', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' };
  const responde = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  try {
    if (req.method !== 'POST') throw new Fallo('metodo', 405);
    const text = await req.text(); if (text.length > MAX_BODY) throw new Fallo('larga', 413);
    let body; try { body = JSON.parse(text); } catch { throw new Fallo('formato'); }
    const accion = Object.hasOwn(acciones, String(body?.accion)) ? acciones[body.accion] : null; if (!accion) throw new Fallo('accion', 404);
    const llave = req.headers.get('x-llave') ?? ''; if (!HEX.test(llave) && !SIN_LLAVE.includes(body.accion)) throw new Fallo('sesion', 401);
    const ip = await sha(KEY + (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()); // nunca se guarda la dirección, solo una huella durante un día
    return responde(200, await accion(body, { huella: await sha(llave), ip }));
  } catch (e) {
    if (!(e instanceof Fallo)) console.error(e);
    return responde(e.status ?? 500, { error: e.code ?? 'servidor' });
  }
}
Deno.serve(atender);
