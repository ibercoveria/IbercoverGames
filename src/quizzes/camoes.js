// Preguntas del mundo de Camões. Borrador. Las de temática están contrastadas con fuentes;
// las de proyecto y tecnología salen de la explicación de Carlos (22-12-2026).
// Los id identifican la pregunta en el ranking: no se cambian ni se reutilizan.
// Salen sueltas y en cualquier orden: cada una debe entenderse sola, sin dar por sabido de qué poema, sala o proyección habla.
(function (G) {
  G.registerQuiz({ id: 'camoes', questions: [
    { id: 'camoes-obra', tag: 'tematica', q: '¿Cuál es la obra más famosa de Luís de Camões?', options: ['Os Lusíadas', 'La Divina Comedia', 'El Quijote'], answer: 0, explain: 'Os Lusíadas es el gran poema épico de Portugal.' },
    { id: 'camoes-heroe', tag: 'tematica', q: '¿El viaje de qué navegante cuenta Os Lusíadas?', options: ['Cristóbal Colón', 'Vasco da Gama', 'Juan Sebastián Elcano'], answer: 1, explain: 'Narra la ruta por mar de Vasco da Gama hasta la India.' },
    { id: 'camoes-siglo', tag: 'tematica', q: '¿En qué siglo vivió Camões?', options: ['Siglo XIV', 'Siglo XVI', 'Siglo XVIII'], answer: 1, explain: 'Nació hacia 1524 y murió en 1580.' },
    { id: 'camoes-publicacion', tag: 'tematica', q: '¿En qué año se publicó Os Lusíadas?', options: ['1492', '1572', '1755'], answer: 1, explain: 'Se imprimió en Lisboa en 1572.' },
    { id: 'camoes-ojo', tag: 'tematica', q: '¿Qué perdió Camões luchando cerca de Ceuta?', options: ['Una mano', 'El ojo derecho', 'Una pierna'], answer: 1, explain: 'Por eso sus retratos lo muestran con un ojo cerrado.' },
    { id: 'camoes-naufragio', tag: 'tematica', q: '¿Qué salvó Camões de un naufragio?', options: ['Un cofre de oro', 'Un mapa secreto', 'El manuscrito de su poema'], answer: 2, explain: 'Su barco se hundió cerca del delta del Mekong y él conservó el manuscrito.' },
    { id: 'camoes-tagides', tag: 'tematica', q: '¿Quiénes son las Tágides en Os Lusíadas?', options: ['Ninfas del río Tajo', 'Reinas de Portugal', 'Naves de la flota'], answer: 0, explain: 'Camões les pide inspiración al empezar Os Lusíadas.' },
    { id: 'camoes-adamastor', tag: 'tematica', q: '¿Quién es Adamastor en Os Lusíadas?', options: ['Un rey de la India', 'Un gigante del mar', 'El piloto del barco'], answer: 1, explain: 'Es el gigante que amenaza a los navegantes junto al cabo de Buena Esperanza.' },
    { id: 'camoes-cantos', tag: 'tematica', q: '¿En cuántos cantos se divide Os Lusíadas?', options: ['Cinco', 'Diez', 'Veinticuatro'], answer: 1, explain: 'Son diez cantos y 1.102 estrofas.' },
    { id: 'camoes-dia', tag: 'tematica', q: '¿Qué fiesta recuerda a Camões el 10 de junio?', options: ['El Día de Portugal', 'El Día del Libro', 'El Día del Mar'], answer: 0, explain: 'La fiesta nacional de Portugal recuerda la muerte del poeta.' },
    { id: 'camoes-dioses', tag: 'tematica', q: '¿Qué diosa protege a la flota en Os Lusíadas?', options: ['Venus', 'Minerva', 'Diana'], answer: 0, explain: 'Venus los ayuda, mientras que Baco intenta frenarlos.' },
    { id: 'camoes-lusiadas', tag: 'tematica', q: '¿A quiénes llama Camões «lusíadas»?', options: ['A los portugueses', 'A los dioses del mar', 'A los poetas'], answer: 0, explain: 'Significa «hijos de Luso», es decir, los portugueses.' },
    { id: 'camoes-verso-amor', tag: 'tematica', q: 'Completa a Camões: «Amor é fogo que arde sem se…»', options: ['ver', 'apagar', 'queimar'], answer: 0, explain: '«Amor é fogo que arde sem se ver» abre uno de sus sonetos más conocidos.' },
    { id: 'camoes-dinamene', tag: 'tematica', q: '¿Quién es Dinamene en los sonetos de Camões?', options: ['Su hermana', 'La amada que perdió en el mar', 'La reina de Portugal'], answer: 1, explain: 'La tradición cuenta que murió en un naufragio.' },
    { id: 'camoes-borges', tag: 'tematica', q: '¿Quién escribió «Destino y obra de Camoens»?', options: ['Miguel de Cervantes', 'Jorge Luis Borges', 'Pablo Neruda'], answer: 1, explain: 'El escritor argentino dedicó este texto al poeta portugués.' },
    { id: 'camoes-isla', tag: 'tematica', q: '¿Qué prepara Venus en Os Lusíadas?', options: ['Una isla paradisíaca', 'Un barco nuevo', 'Una tormenta'], answer: 0, explain: 'Es la Isla de los Amores, llena de frutas, flores y ninfas.' },
    { id: 'proyecto-lugar', tag: 'proyecto', q: '¿En qué edificio se vio la proyección de Camões?', options: ['Museo del Prado', 'Biblioteca Nacional de España', 'Palacio Real'], answer: 1, explain: 'Formó parte de la exposición sobre el poeta, en Madrid.' },
    { id: 'proyecto-inicio', tag: 'proyecto', q: '¿Con qué escena empieza la proyección de Camões?', options: ['Una lluvia de letras', 'Un naufragio', 'Una vista de Lisboa'], answer: 2, explain: 'Lisboa es el origen del poeta y aparece en sus versos.' },
    { id: 'proyecto-valle', tag: 'proyecto', q: 'Proyección de Camões: ¿qué hace el paisaje seco?', options: ['Revive', 'Se inunda', 'Se cubre de nieve'], answer: 0, explain: 'Pasa de estar muerto a llenarse de vida.' },
    { id: 'proyecto-fuego', tag: 'proyecto', q: 'Proyección de Camões: ¿qué palabra da paso al mar?', options: ['Viento', 'Fuego', 'Noche'], answer: 1, explain: 'Tras ella llegan el mar embravecido y el naufragio.' },
    { id: 'proyecto-letras', tag: 'proyecto', q: 'Proyección de Camões: ¿qué cae del cielo?', options: ['Pétalos', 'Letras', 'Monedas'], answer: 1, explain: 'La lluvia de letras nos sumerge en el mundo de la poesía.' },
    { id: 'proyecto-proyeccion', tag: 'tecnologia', q: 'Proyección de Camões: ¿en qué parte de la sala?', options: ['En el techo', 'En el suelo y una pared', 'En las cuatro paredes'], answer: 1, explain: 'La pared frontal y el suelo formaban una sola escena.' },
    { id: 'proyecto-espejos', tag: 'tecnologia', q: 'Proyección de Camões: ¿de qué eran los laterales?', options: ['De espejo', 'De tela', 'De madera'], answer: 0, explain: 'Los espejos prolongaban la proyección a los lados.' },
    { id: 'proyecto-entrada', tag: 'proyecto', q: '¿Por dónde se entraba a la proyección de Camões?', options: ['Por el techo', 'Por la pared libre', 'Por un espejo'], answer: 1, explain: 'Una pared proyectaba, dos eran espejos y la cuarta era el acceso.' }
  ] });
})(globalThis.G ??= {});
