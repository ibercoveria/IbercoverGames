// Carga solo el núcleo y los datos: si algo del motor dependiera del aspecto, fallaría aquí.
const fs = require('node:fs'), path = require('node:path'), src = path.join(__dirname, '../src');
globalThis.G ??= {}; require(`${src}/config.js`);
for (const f of ['trig', 'tuning', 'level', 'traps', 'boss', 'world', 'score', 'quiz', 'replay']) require(`${src}/core/${f}.js`);
require(`${src}/view/backdrop.js`); require(`${src}/view/camera.js`); // puras: solo hacen cuentas
for (const dir of ['levels', 'quizzes', 'worlds']) for (const f of fs.readdirSync(`${src}/${dir}`)) if (f.endsWith('.js')) require(`${src}/${dir}/${f}`);
module.exports = globalThis.G;
