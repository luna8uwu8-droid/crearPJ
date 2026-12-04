const line = (text, mood = 'curious') => ({ text, mood });

const createContextBank = ({ intro, tip, caution, oni, next, follow }) => [
  line(intro, 'curious'),
  line(tip, 'cheerful'),
  line(caution, 'surprised'),
  line(oni, 'playful'),
  line(next, 'proud'),
  line(follow, 'grateful')
];

export const mascotContextDialogues = {
  bienvenida: createContextBank({
    intro: '¡Bienvenido a Maledicta! Este portal te guía desde el registro hasta las historias del reino.',
    tip: 'Si recién llegás, puedes empezar con «Crear personaje» o visitar el Centro de información.',
    caution: 'El registro tiene varios pasos; al final podrás revisar y generar tu ficha.',
    oni: 'El Oni dice que esta puerta es su reino. Yo digo que primero hay que encontrar el trono.',
    next: '¿Ya tienes un personaje? Entra al Centro de información para explorar las pestañas.',
    follow: 'Curioseá a tu ritmo; si te pierdes, yo también conozco varios caminos de regreso.'
  }),
  'crear/datos': createContextBank({
    intro: 'Acá empieza la ficha: dale un nombre y una identidad básica a tu personaje.',
    tip: 'Completa el nombre, la edad y el sexo o género; el lugar de origen es opcional.',
    caution: 'El nombre admite hasta 40 caracteres y el origen hasta 80.',
    oni: 'El Oni quería ponerle «Oni Jr.» a su personaje. Por suerte, la ficha es tuya.',
    next: 'Cuando los datos requeridos estén listos, pulsa «Continuar» para avanzar.',
    follow: 'Tómate un momento para elegir un nombre que quieras ver en tus historias.'
  }),
  'crear/apariencia': createContextBank({
    intro: 'En Apariencia física vas a describir cómo se ve y cómo se comporta tu personaje.',
    tip: 'La altura y los rasgos distintivos son requeridos; la personalidad es opcional.',
    caution: 'La descripción física y el rasgo de personalidad admiten hasta 1500 caracteres.',
    oni: 'El Oni escribió «imponente» como rasgo distintivo. Yo le sugerí que agregara algo más.',
    next: 'Describe detalles que ayuden a otros habitantes a reconocerlo al conocerlo.',
    follow: 'Cuando termines el retrato, continúa con la elección de raza.'
  }),
  'crear/etnia': createContextBank({
    intro: 'Este paso define la raza inicial y la herencia de tu personaje.',
    tip: 'Todos pueden comenzar como humanos o elegir una de las cuatro subrazas disponibles.',
    caution: 'Los humanos pueden pactar con una de las cinco razas disponibles para acceder a su legado.',
    oni: 'El Oni dice que elegir raza es fácil. Claro, él ya venía con cuernos de fábrica.',
    next: 'Si una opción pide detallar una etnia autorizada por el Staff, completa ese campo también.',
    follow: 'Revisa las opciones con calma: la elección forma parte de la historia del personaje.'
  }),
  'crear/imagen': createContextBank({
    intro: 'En Imagen puedes cargar el retrato que aparecerá en la ficha.',
    tip: 'Se aceptan archivos PNG, JPG o JPEG de hasta 10 MB.',
    caution: 'La web analiza el archivo; si lo rechaza, tendrás que seleccionar otra imagen.',
    oni: 'El Oni intentó cargar un mapa del tesoro como retrato. El sistema fue menos crédulo que yo.',
    next: 'Comprueba que la vista previa y el estado indiquen una imagen válida antes de seguir.',
    follow: 'Si todavía no tienes el retrato, puedes volver a este paso antes de generar la ficha.'
  }),
  'crear/lore': createContextBank({
    intro: 'Este paso reúne el lore publicado para ayudarte a situar tu personaje en Maledicta.',
    tip: 'Despliega cada capítulo para leer su contenido y los datos relacionados.',
    caution: 'Lo que todavía no publicó el Staff aparece marcado como pendiente.',
    oni: 'El Oni asegura que ya leyó todos los tomos. Lo vi usar uno de almohada.',
    next: 'Lee lo necesario para que el trasfondo de tu personaje encaje con el mundo.',
    follow: 'Cuando termines de explorar el lore, continúa con las normativas del servidor.'
  }),
  'crear/normativas': createContextBank({
    intro: 'Esta parte del registro te permite consultar las normas del servidor.',
    tip: 'Despliega las categorías para leer las reglas antes de continuar.',
    caution: 'La web pide que leas las condiciones antes de generar la ficha.',
    oni: 'El Oni dice que conoce las reglas de memoria. Todavía no le pregunté por las multas.',
    next: 'Si algo no queda claro, consulta las normas completas o pregunta al Staff.',
    follow: 'Una lectura ahora puede evitar sorpresas durante la aventura.'
  }),
  'crear/confirmacion': createContextBank({
    intro: 'Aquí confirmas las condiciones necesarias para completar el registro.',
    tip: 'Marca únicamente las condiciones que hayas leído y aceptado.',
    caution: 'La ficha no se genera mientras falte alguna confirmación requerida.',
    oni: 'El Oni quiso marcar todas las casillas de una vez. Le pedí que leyera primero.',
    next: 'Cuando la lista esté completa, podrás pasar a revisar la ficha.',
    follow: 'No te apures: estas confirmaciones son el último control antes de generar.'
  }),
  'crear/revision': createContextBank({
    intro: 'Esta es la revisión final de los datos y la imagen de tu personaje.',
    tip: 'Comprueba edad, raza, apariencia, personalidad y retrato antes de sellar la ficha.',
    caution: 'Puedes volver a editar sin perder lo que ya escribiste.',
    oni: 'El Oni revisó su ficha en tres segundos. Yo encontré cuatro errores en dos.',
    next: 'Si todo está correcto y los requisitos se cumplen, usa «Generar ficha».',
    follow: 'Después podrás descargar la ficha y entregarla al Staff.'
  }),
  entrega: createContextBank({
    intro: 'Tu ficha está lista para el paso final de entrega al Staff.',
    tip: 'Puedes descargarla o imprimirla desde esta pantalla.',
    caution: 'La web indica que la entrega y el último sello se gestionan por Discord.',
    oni: 'El Oni dice que ya puede descansar. Le recordé que todavía quedan tickets por revisar.',
    next: 'Sigue las indicaciones de entrega y contacta al Staff por el canal correspondiente.',
    follow: 'Si necesitas consultar tu ficha otra vez, vuelve a «Mi Personaje».'
  }),
  inicio: createContextBank({
    intro: 'Estás en el Inicio del Centro de información: desde aquí puedes recorrer las secciones de Maledicta.',
    tip: 'Usa las pestañas superiores para abrir razas, historia, grimorio, eventos y más.',
    caution: 'El Oni administra el tesoro; los aportes para la migración se reciben mediante PayPal.',
    oni: 'El Oni dice que Inicio es su trono. Yo digo que es un buen lugar para planear la próxima aventura.',
    next: 'Si estás buscando una respuesta concreta, prueba las Guías o las Preguntas frecuentes.',
    follow: 'También puedes abrir la guía de Lunita para conocer el apoyo por PayPal y la migración.'
  }),
  'mi-personaje': createContextBank({
    intro: 'En Mi Personaje puedes consultar la ficha guardada en este navegador.',
    tip: 'Desde aquí puedes descargarla, imprimirla o editarla.',
    caution: 'Borrar la ficha elimina los datos guardados; revisa bien antes de confirmar.',
    oni: 'El Oni quiso revisar mi ficha. Le dije que primero terminara de contar sus monedas.',
    next: 'Si el registro aún no está completo, puedes retomarlo desde esta sección.',
    follow: 'Para entregarla al Staff, usa «Cómo entregarla» cuando esa opción esté disponible.'
  }),
  razas: createContextBank({
    intro: 'En Razas puedes explorar los linajes y sus características en Maledicta.',
    tip: 'Abre una ficha para leer los detalles y el trasfondo de cada raza.',
    caution: 'En el registro, algunas opciones requieren un detalle autorizado por el Staff.',
    oni: 'El Oni insiste en que su raza es la más poderosa. Qué sorpresa, ¿no?',
    next: 'Compara las opciones antes de elegir o pactar con una raza.',
    follow: 'Si estás creando una ficha, la selección inicial aparece en el paso «Raza».'
  }),
  historia: createContextBank({
    intro: 'El Archivo histórico guarda los tomos de la historia de Maledicta.',
    tip: 'Elige un tomo y pulsa «Abrir tomo» para leerlo como un libro.',
    caution: 'Los detalles del lore pueden dar contexto a personajes, lugares y acontecimientos.',
    oni: 'El Oni dice que protagoniza todos los tomos. Los archivistas todavía lo están verificando.',
    next: 'Empieza por el tomo que te llame la atención y avanza desde allí.',
    follow: 'Cuando acabes, el Grimorio y las Razas amplían otras partes del mundo.'
  }),
  grimorio: createContextBank({
    intro: 'El Grimorio reúne los conocimientos mágicos disponibles en el sitio.',
    tip: 'Explora sus entradas y abre los detalles para consultar cada contenido.',
    caution: 'Lee las condiciones de cada conocimiento antes de incorporarlo a tu historia.',
    oni: 'El Oni probó un hechizo una vez y terminó con las cejas chamuscadas.',
    next: 'Si buscas contexto del mundo, combina esta lectura con el Archivo histórico.',
    follow: 'La magia merece curiosidad… y quizá un extintor por si el Oni vuelve a practicar.'
  }),
  eventos: createContextBank({
    intro: 'En Eventos puedes revisar las publicaciones de eventos y actualizaciones.',
    tip: 'Despliega una entrada para leer sus detalles y novedades.',
    caution: 'Comprueba la información de cada publicación para ver qué sigue vigente.',
    oni: 'El Oni quiere organizar un evento para contar monedas. Estoy proponiendo algo más divertido.',
    next: 'Vuelve a esta sección para consultar las novedades que se publiquen.',
    follow: 'Si buscas anuncios recientes del servidor, también puedes revisar Noticias.'
  }),
  'jefes-del-mapa': createContextBank({
    intro: 'Este bestiario reúne jefes conocidos, botín, horarios y ubicaciones.',
    tip: 'Revisa los datos de cada jefe y abre sus imágenes para verlas con más detalle.',
    caution: 'Los horarios y ubicaciones son los publicados en cada ficha.',
    oni: 'El Oni dice que puede vencer a todos los jefes. Yo le preguntaría por su equipo primero.',
    next: 'Compara las fichas antes de preparar tu próxima expedición.',
    follow: 'Seth anda por aquí también… procura no asustarlo si está contando un chiste.'
  }),
  noticias: createContextBank({
    intro: 'Noticias reúne los anuncios publicados para los habitantes de Maledicta.',
    tip: 'Abre una noticia para leerla completa y usa los controles para recorrer otras publicaciones.',
    caution: 'La portada muestra primero la noticia más reciente disponible.',
    oni: 'El Oni quiere salir en todos los titulares. Yo prefiero que al menos lea las noticias.',
    next: 'Si buscas cambios del servidor, revisa también la sección Eventos.',
    follow: 'Vuelve de vez en cuando para no perderte nuevas publicaciones.'
  }),
  guias: createContextBank({
    intro: 'Las Guías reúnen orientación para quienes acaban de cruzar a Maledicta.',
    tip: 'Despliega cada apartado para leer la información disponible.',
    caution: 'El detalle de juego se ampliará cuando el Staff publique material oficial.',
    oni: 'El Oni se ofreció a escribir una guía. Por ahora solo puso «confía en mí».',
    next: 'Si tu duda es más concreta, busca una respuesta en Preguntas frecuentes.',
    follow: 'Empieza por el tema que necesitas y sigue las indicaciones de cada apartado.'
  }),
  faq: createContextBank({
    intro: 'Preguntas frecuentes responde dudas con la información que la web puede confirmar.',
    tip: 'Despliega una pregunta para consultar su respuesta.',
    caution: 'Si no encuentras tu caso, esta página no sustituye las indicaciones del Staff.',
    oni: 'El Oni dice que sabe todas las respuestas. Le pedí que empezara por esta página.',
    next: 'Para una consulta que no aparece aquí, pregunta en el canal correspondiente de Discord.',
    follow: 'También puedes revisar las Guías y las Normativas para ampliar la respuesta.'
  }),
  normativas: createContextBank({
    intro: 'Normas organiza el reglamento del servidor por categorías.',
    tip: 'Despliega cada categoría para leer sus reglas y apartados.',
    caution: 'Durante el registro también debes confirmar las condiciones que hayas leído.',
    oni: 'El Oni asegura que las reglas no se aplican cuando uno tiene cuernos. No es cierto.',
    next: 'Si una regla te genera dudas, consulta al Staff antes de actuar.',
    follow: 'Una lectura rápida aquí puede ahorrarte una aventura bastante menos divertida.'
  }),
  tcg: createContextBank({
    intro: 'Maledicta TCG es el juego de cartas de nuestro mundo, y se juega desde acá.',
    tip: 'Tocá «Jugar» para abrir la mesa. En computadora, F11 la pone en pantalla completa.',
    caution: 'Tu progreso del TCG se guarda en este navegador: si borrás los datos del sitio, se pierde.',
    oni: 'El Oni dice que ya armó un mazo invencible. Todavía no ganó ninguna partida.',
    next: 'Empezá por el tutorial del juego: en pocos minutos aprendés a colocar, mover y atacar.',
    follow: 'Cuando quieras volver al reino, elegí otra pestaña de arriba.'
  }),
  'otros-juegos': createContextBank({
    intro: 'Otros juegos reúne propuestas más allá del universo de Maledicta.',
    tip: 'Lee la sinopsis y las características de cada ficha antes de abrir «Jugar».',
    caution: 'Los enlaces de juego conducen a sitios externos.',
    oni: 'El Oni quiere quedarse con todas las cartas raras. Ya le dije que tiene que compartir.',
    next: 'Explora las fichas disponibles y elige la que más te interese.',
    follow: 'Si venías buscando contenido del reino, vuelve a Inicio y elige otra pestaña.'
  }),
  general: createContextBank({
    intro: '¡Hola! Estoy acá para acompañarte mientras recorres Maledicta.',
    tip: 'Las pestañas superiores te llevan a las distintas secciones del sitio.',
    caution: 'Si no encuentras algo, prueba las Guías o las Preguntas frecuentes.',
    oni: 'El Oni dice que conoce cada rincón de Maledicta. Yo todavía estoy comprobándolo.',
    next: 'Puedes volver a Inicio cuando quieras para orientarte.',
    follow: 'Curioseá sin miedo; yo me encargo de que el Oni no se lleve el mapa.'
  })
};
