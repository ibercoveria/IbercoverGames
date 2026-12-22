// Preguntas del mundo de Goya: vida y obra contrastadas con fuentes; las del proyecto salen del guión del espectáculo.
// Hasta 50 letras la pregunta y 60 entre las respuestas. Los id identifican la pregunta en el ranking: no se cambian ni se reutilizan.
(function (G) {
  G.registerQuiz({ id: 'goya', questions: [
    { id: 'goya-pueblo', tag: 'tematica', q: '¿En qué pueblo nació Goya?', options: ['Belchite', 'Fuendetodos', 'Calatayud'], answer: 1 },
    { id: 'goya-nacimiento', tag: 'tematica', q: '¿En qué año nació Goya?', options: ['1646', '1746', '1846'], answer: 1 },
    { id: 'goya-padre', tag: 'tematica', q: '¿Qué oficio tenía el padre de Goya?', options: ['Dorador', 'Herrero', 'Panadero'], answer: 0 },
    { id: 'goya-maestro', tag: 'tematica', q: '¿Quién fue el primer maestro de Goya?', options: ['Velázquez', 'El Greco', 'José Luzán'], answer: 2 },
    { id: 'goya-italia', tag: 'tematica', q: '¿A qué país viajó Goya para aprender arte?', options: ['Francia', 'Italia', 'Inglaterra'], answer: 1 },
    { id: 'goya-pilar', tag: 'tematica', q: '¿Qué pintó Goya en la Basílica del Pilar?', options: ['Frescos', 'Vidrieras', 'Tapices'], answer: 0 },
    { id: 'goya-josefa', tag: 'tematica', q: '¿Con quién se casó Goya?', options: ['La duquesa de Alba', 'Agustina de Aragón', 'Josefa Bayeu'], answer: 2 },
    { id: 'goya-corte', tag: 'tematica', q: '¿Qué fue Goya en la corte?', options: ['Arquitecto real', 'Pintor de cámara', 'Músico'], answer: 1 },
    { id: 'goya-sordera', tag: 'tematica', q: '¿Qué sentido perdió Goya?', options: ['La vista', 'El olfato', 'El oído'], answer: 2 },
    { id: 'goya-razon', tag: 'tematica', q: '¿Qué produce el sueño de la razón?', options: ['Poemas', 'Monstruos', 'Riquezas'], answer: 1 },
    { id: 'goya-caprichos', tag: 'tematica', q: '¿Qué son Los Caprichos de Goya?', options: ['Grabados', 'Esculturas', 'Poemas'], answer: 0 },
    { id: 'goya-desastres', tag: 'tematica', q: '¿Qué denuncia Goya en Los desastres?', options: ['La peste', 'La guerra', 'Las tormentas'], answer: 1 },
    { id: 'goya-agustina', tag: 'tematica', q: '¿Quién disparó el cañón en el sitio de Zaragoza?', options: ['Agustina de Aragón', 'Josefa Bayeu', 'La maja'], answer: 0 },
    { id: 'goya-quinta', tag: 'tematica', q: '¿Qué pintó Goya en los muros de su casa?', options: ['Bodegones', 'Mapas', 'Las Pinturas negras'], answer: 2 },
    { id: 'goya-sombrero', tag: 'tematica', q: '¿Qué ponía Goya en su sombrero para pintar?', options: ['Plumas', 'Pinceles', 'Velas'], answer: 2 },
    { id: 'goya-burdeos', tag: 'tematica', q: '¿En qué ciudad murió Goya?', options: ['Roma', 'Madrid', 'Burdeos'], answer: 2 },
    { id: 'proyecto-goya-edificio', tag: 'proyecto', q: '¿Sobre qué edificio se proyectó el show?', options: ['La Lonja', 'El Ayuntamiento', 'La Aljafería'], answer: 1 },
    { id: 'proyecto-goya-basilica', tag: 'proyecto', q: '¿Qué basílica está junto a esa fachada?', options: ['El Pilar', 'La Seo', 'San Pedro'], answer: 0 },
    { id: 'proyecto-goya-titulo', tag: 'proyecto', q: '¿Cómo sigue el título, «La memoria de la…»?', options: ['noche', 'luz', 'piedra'], answer: 1 },
    { id: 'proyecto-goya-inicio', tag: 'proyecto', q: '¿Con qué se dibuja la fachada al empezar?', options: ['Carboncillo', 'Acuarela', 'Tiza de colores'], answer: 0 },
    { id: 'proyecto-goya-buho', tag: 'proyecto', q: '¿Qué ave vuela entre las llamas?', options: ['Un águila', 'Un cuervo', 'Un búho'], answer: 2 },
    { id: 'proyecto-goya-telon', tag: 'proyecto', q: '¿De qué color es el telón que abre la corte?', options: ['Azul', 'Rojo', 'Verde'], answer: 1 },
    { id: 'proyecto-goya-2028', tag: 'proyecto', q: '¿De qué hará 200 años en 2028?', options: ['De su boda', 'De su nacimiento', 'De su muerte'], answer: 2 },
    { id: 'proyecto-goya-mapping', tag: 'tecnologia', q: '¿Qué hace un video mapping?', options: ['Proyecta en un edificio', 'Dibuja mapas', 'Pinta un mural'], answer: 0 }
  ] });
})(globalThis.G ??= {});
