// Preguntas de muestra, de cultura general. Los ids no deben cambiar: sirven para no repetir.
(function (G) {
  G.registerQuiz({ id: 'ejemplo', questions: [
    { id: 'capital-portugal', tag: 'tematica', q: '¿Cuál es la capital de Portugal?', options: ['Lisboa', 'Oporto', 'Coímbra'], answer: 0, explain: 'Lisboa está junto a la desembocadura del Tajo.' },
    { id: 'planeta-grande', tag: 'tematica', q: '¿Cuál es el planeta más grande del sistema solar?', options: ['Saturno', 'Júpiter', 'Neptuno'], answer: 1, explain: 'En Júpiter cabrían más de mil Tierras.' },
    { id: 'quijote', tag: 'tematica', q: '¿Quién escribió «Don Quijote de la Mancha»?', options: ['Lope de Vega', 'Quevedo', 'Cervantes'], answer: 2, explain: 'Cervantes publicó la primera parte en 1605.' },
    { id: 'primarios-luz', tag: 'tecnologia', q: '¿Qué tres colores de luz mezcla una pantalla?', options: ['Rojo, verde y azul', 'Rojo, amarillo y azul', 'Cian, magenta y negro'], answer: 0, explain: 'Por eso se habla de RGB: red, green, blue.' },
    { id: 'imprenta', tag: 'tecnologia', q: '¿A quién se asocia la imprenta de tipos móviles en Europa?', options: ['Galileo', 'Gutenberg', 'Leonardo da Vinci'], answer: 1, explain: 'Gutenberg la desarrolló en Maguncia a mediados del siglo XV.' },
    { id: 'patas-arana', tag: 'tematica', q: '¿Cuántas patas tiene una araña?', options: ['Seis', 'Ocho', 'Diez'], answer: 1, explain: 'Ocho: es un arácnido, no un insecto.' },
    { id: 'fotogramas-cine', tag: 'tecnologia', q: '¿A cuántos fotogramas por segundo se proyecta el cine clásico?', options: ['12', '24', '100'], answer: 1, explain: 'Los 24 fotogramas se fijaron con la llegada del cine sonoro.' },
    { id: 'oceano-grande', tag: 'tematica', q: '¿Cuál es el océano más extenso?', options: ['Atlántico', 'Índico', 'Pacífico'], answer: 2, explain: 'El Pacífico ocupa cerca de un tercio de la superficie terrestre.' }
  ] });
})(globalThis.G ??= {});
