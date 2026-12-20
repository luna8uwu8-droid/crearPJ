import { CHARACTER_CATALOG } from './config.js';

/** Contenido pendiente de publicación oficial por el Staff. */
export const CONTENT_PENDING =
  'El contenido oficial de esta sección será publicado por el Staff de Maledicta.';

export const YOKAI_LORE_PAGES = [
  {
    title: 'Apariencia y rasgos',
    bookTitle: 'Rasgos de los Cambiapieles / Yōkai',
    image: {
      src: './assets/races/yokai-group.webp',
      alt: 'Un Oni y una Kyubi posan en una caverna rocosa, iluminados por una vela y rodeados de un aura sobrenatural.'
    },
    details: [
      { label: 'Altura', value: 'Hasta 1,80 m' },
      { label: 'Aspecto', value: 'Místico, enigmático y misterioso' }
    ]
  },
  {
    title: 'Rasgos por especie',
    bookTitle: 'Objetos obligatorios',
    details: [
      {
        label: 'Onis',
        value: 'Cuernos de demonio y garras'
      },
      {
        label: 'Kyubi',
        value: 'Colas de zorro y garras'
      }
    ]
  },
  {
    title: 'I. ¿Qué son los Yōkai?',
    bookTitle: 'Los Yōkai — Entidades del mundo sobrenatural',
    body: `Los Yōkai son entidades sobrenaturales que habitan el mundo, criaturas cuya existencia trasciende las capacidades de los seres humanos. Algunos poseen cuerpos físicos, otros existen como manifestaciones espirituales y ciertas especies pueden modificar su apariencia, naturaleza o esencia.

Sus formas de vida son diversas. Algunos actúan como guardianes de territorios, protectores de santuarios, custodios de conocimientos ancestrales o habitantes de comunidades ocultas. Otros son criaturas hostiles que defienden sus dominios y consideran a los humanos intrusos dentro de sus territorios.

Cada Yōkai posee una naturaleza particular que determina sus características físicas, capacidades, instintos y manera de relacionarse con el mundo.

Su existencia está vinculada a una esencia sobrenatural que constituye el fundamento de su identidad y les permite desarrollar facultades extraordinarias.

La naturaleza de un Yōkai se expresa a través de su origen, sus instintos, su comportamiento y aquello que representa dentro del mundo espiritual.`
  },
  {
    title: 'II. El origen de los Yōkai',
    body: `El verdadero origen de los Yōkai permanece rodeado de misterio. Sus leyendas transmiten diferentes relatos sobre su nacimiento y cada comunidad conserva interpretaciones propias acerca de su aparición en el mundo.

Entre las teorías más conocidas se encuentran las siguientes:

### Los nacidos de la naturaleza
Algunos Yōkai surgieron de la propia naturaleza. Bosques, montañas, ríos, océanos y fenómenos naturales pueden albergar entidades que desarrollaron conciencia y voluntad propia. Estas criaturas suelen mantener una conexión profunda con el entorno que les dio origen.

### Los nacidos de la esencia espiritual
Ciertas criaturas aparecieron cuando una concentración de energía sobrenatural alcanzó suficiente intensidad para desarrollar conciencia y adoptar una forma independiente. Su existencia depende de la naturaleza y estabilidad de esa energía.

### Los nacidos de las emociones
El miedo, la tristeza, la ira, los celos y otros sentimientos pueden generar entidades sobrenaturales. Algunos Yōkai se alimentan de estas emociones, mientras que otros manifiestan sus características y efectos sobre el mundo.

### Los nacidos de los objetos
Existen objetos que, después de acumular energía espiritual durante generaciones, desarrollan conciencia y adquieren una esencia sobrenatural propia. Estas entidades reciben el nombre de Tsukumogami.

### Los nacidos de otros Yōkai
Algunas especies pueden reproducirse, formar linajes o transmitir parte de su esencia a nuevos individuos. Sus descendientes heredan características de sus progenitores y desarrollan capacidades particulares según su naturaleza y evolución.`
  },
  {
    title: 'III. Naturaleza y características',
    body: `Los Yōkai poseen una serie de características sobrenaturales que definen su existencia y los diferencian de otras criaturas.

- Esencia sobrenatural: energía que constituye su naturaleza y permite manifestar sus capacidades.
- Longevidad: pueden vivir durante períodos considerablemente superiores a los humanos, dependiendo de su especie.
- Naturaleza propia: cada especie posee características, afinidades e instintos particulares.
- Transformación: determinadas especies pueden alterar su apariencia física y adoptar diferentes formas.
- Instinto sobrenatural: sus sentidos y percepciones pueden superar las capacidades humanas.
- Desarrollo: pueden perfeccionar sus habilidades mediante experiencia, entrenamiento y evolución espiritual.

Las características de cada individuo dependen de su especie y linaje. Un Yōkai acuático puede desarrollar afinidad con las profundidades, mientras que un Oni puede destacar por su constitución física y fuerza extraordinaria. Un Kitsune, por su parte, puede manifestar habilidades relacionadas con las ilusiones y la transformación.

Cada especie conserva una identidad sobrenatural particular.`
  },
  {
    title: 'IV. Clasificación de las especies Yōkai',
    body: `Las especies Yōkai se organizan según sus características, afinidades y naturaleza sobrenatural. Esta clasificación constituye una estructura propia de Maledicta para identificar y organizar las diferentes criaturas presentes en el universo.

### 1. Henge — Yōkai transformistas
Criaturas con capacidad para modificar su apariencia y adoptar diferentes formas. Su naturaleza está relacionada con la metamorfosis, las ilusiones y la adaptación física.

- Kitsune: zorros sobrenaturales conocidos por su inteligencia, sus ilusiones y su capacidad de transformación.
- Tanuki: criaturas de naturaleza bromista, reconocidas por sus engaños y habilidades metamórficas.
- Bakeneko: gatos sobrenaturales capaces de desarrollar formas humanoides y facultades espirituales.
- Nekomata: felinos espirituales caracterizados por sus dos colas y sus extraordinarias capacidades sobrenaturales.

### 2. Oni — Yōkai demoníacos
Criaturas de constitución extraordinaria, reconocidas por su fuerza física, resistencia y naturaleza guerrera. Algunos poseen linajes antiguos vinculados a territorios y clanes demoníacos.

- Oni: seres demoníacos de gran fuerza física y presencia sobrenatural.
- Yasha: entidades guerreras asociadas a la disciplina, el combate y la energía espiritual.
- Gaki: espíritus caracterizados por un hambre sobrenatural insaciable.
- Shuten: linajes demoníacos asociados a antiguos señores Oni y tradiciones ancestrales.

### 3. Yama — Yōkai de las montañas
Entidades relacionadas con las alturas, los bosques y los territorios montañosos. Su naturaleza suele estar vinculada al viento, los ecos y la protección de regiones salvajes.

- Tengu: criaturas asociadas al viento, las montañas, las artes marciales y el conocimiento ancestral.
- Yamauba: entidades femeninas que habitan regiones montañosas y poseen conocimientos vinculados a la naturaleza.
- Yamabiko: espíritus relacionados con los ecos, las montañas y las voces del entorno natural.

### 4. Mizu — Yōkai acuáticos
Seres vinculados a las aguas, sus corrientes y sus profundidades. Algunas especies habitan ríos y lagos, mientras que otras dominan regiones oceánicas.

- Kappa: criaturas anfibias con habilidades acuáticas y gran afinidad con los ríos.
- Umibōzu: entidades gigantescas relacionadas con los océanos y las tormentas marítimas.
- Mizuchi: criaturas serpentinas asociadas a ríos, lagos y corrientes de agua.
- Ningyo: seres acuáticos de apariencia parcialmente humana, vinculados a antiguas leyendas marítimas.

### 5. Seirei — Espíritus de la naturaleza
Entidades cuya existencia está relacionada con fuerzas naturales, fenómenos ambientales y lugares específicos. Su esencia mantiene una conexión profunda con los elementos que representan.

- Kodama: espíritus vinculados a los árboles y bosques, considerados guardianes de la naturaleza.
- Yuki-onna: entidades sobrenaturales relacionadas con la nieve, el hielo y las temperaturas extremas.
- Kitsunebi: manifestaciones espirituales de fuego que aparecen como llamas sobrenaturales.
- Zashiki-warashi: espíritus domésticos asociados a los hogares, la prosperidad y la fortuna.

### 6. Tsukumogami — Objetos vivientes
Entidades que nacen cuando determinados objetos desarrollan conciencia y adquieren una esencia sobrenatural propia. Su apariencia conserva elementos de su forma original.

- Kasa-obake: paraguas sobrenaturales que desarrollan movimiento y conciencia.
- Chōchin-obake: faroles vivientes capaces de manifestar comportamientos propios.
- Bakezōri: sandalias sobrenaturales con personalidad y movimiento independiente.
- Biwa-bokuboku: instrumentos musicales que adquieren conciencia y facultades espirituales.

### 7. Ayakashi — Entidades sobrenaturales
Categoría que reúne entidades vinculadas a manifestaciones espirituales, fenómenos misteriosos y acontecimientos sobrenaturales. Sus características pueden variar considerablemente según su origen.

- Onryō: espíritus impulsados por el resentimiento y las emociones intensas.
- Goryō: entidades espirituales de gran influencia, frecuentemente relacionadas con figuras de importancia histórica.
- Mononoke: presencias sobrenaturales capaces de provocar alteraciones espirituales, enfermedades y posesiones.
- Nopperabō: entidades de apariencia humana caracterizadas por la ausencia de rasgos faciales.

Nota de clasificación: esta organización constituye una estructura propia de Maledicta. Algunas denominaciones pertenecen a categorías mitológicas que pueden compartir características o relacionarse entre sí. La clasificación sirve como referencia para la organización de especies y linajes dentro del servidor.`
  },
  {
    title: 'V. Evolución y crecimiento de los Yōkai',
    body: `Los Yōkai desarrollan su potencial mediante la experiencia, el entrenamiento, la evolución espiritual y el dominio de su esencia sobrenatural.

En Maledicta, los personajes comienzan su existencia como humanos y pueden alcanzar la naturaleza Yōkai mediante un pacto. Este proceso representa una transformación progresiva que modifica su cuerpo, espíritu e identidad.

La progresión se divide en seis etapas:

### 1. Ningen — Humano
El individuo conserva una naturaleza completamente humana. Su desarrollo depende de sus capacidades físicas, intelectuales y personales. Esta etapa constituye el punto de partida de todos los personajes.

### 2. Mezame — Despertar
El individuo establece contacto con una entidad Yōkai y comienza a desarrollar una conexión espiritual. Durante esta etapa pueden aparecer sueños, visiones, sensaciones y manifestaciones relacionadas con la especie elegida.

### 3. Yōkai no Tane — Semilla sobrenatural
Mediante un pacto válido, el humano recibe una porción de esencia sobrenatural. Esta energía comienza a integrarse en su cuerpo y espíritu, provocando las primeras manifestaciones de su futura naturaleza.

### 4. Hanka — Transformación parcial
La esencia sobrenatural alcanza una integración más profunda. El cuerpo comienza a desarrollar características propias de la especie elegida, como orejas, colas, marcas, ojos especiales u otras particularidades físicas.

### 5. Shinsei — Nacimiento Yōkai
El individuo completa su transformación y adquiere una naturaleza sobrenatural propia. Su cuerpo, espíritu e instintos reflejan plenamente las características de su especie.

### 6. Kakusei — Despertar ancestral
El Yōkai alcanza un dominio extraordinario de su esencia. Esta etapa permite desarrollar capacidades superiores, manifestaciones ancestrales y técnicas relacionadas con su linaje.

### Evolución máxima propuesta
El Kakusei representa el máximo grado de desarrollo espiritual contemplado dentro de esta progresión. Su acceso requiere acontecimientos narrativos excepcionales, dominio de las capacidades adquiridas y aprobación correspondiente según las normas del servidor.`
  },
  {
    title: 'VI. Jerarquía de los Yōkai',
    body: `La jerarquía establece el grado de reconocimiento, influencia y autoridad de una criatura dentro de la sociedad sobrenatural.

Cada nivel representa una posición dentro de la estructura social Yōkai y refleja el desarrollo, la experiencia y el prestigio alcanzados por sus integrantes.

### I · Yōkai menor
Individuos recién transformados o con un desarrollo sobrenatural inicial.

### II · Yōkai común
Criaturas que dominan sus capacidades básicas y participan activamente en la sociedad sobrenatural.

### III · Yōkai superior
Individuos con experiencia considerable, técnicas desarrolladas y reconocimiento dentro de su comunidad.

### IV · Yōkai ancestral
Entidades de gran conocimiento, experiencia y dominio espiritual, vinculadas frecuentemente a linajes antiguos.

### V · Gran Yōkai
Criaturas de enorme influencia, capaces de ejercer autoridad sobre territorios, clanes y comunidades.

### VI · Yōkai soberano
Entidades excepcionales reconocidas como autoridades supremas dentro de determinadas estructuras sobrenaturales.

La jerarquía representa principalmente una posición social y un grado de reconocimiento. El resultado de un enfrentamiento depende también de la estrategia, las afinidades, la experiencia, las habilidades y las circunstancias de cada situación.`
  },
  {
    title: 'VII. Los pactos sobrenaturales',
    body: `El pacto constituye el vínculo mediante el cual un humano puede comenzar su transformación en Yōkai.

Se establece a través de un acuerdo entre dos voluntades y permite la transmisión progresiva de una esencia sobrenatural. Cada pacto posee condiciones particulares que determinan los derechos, obligaciones y responsabilidades de sus participantes.

Existen cuatro modalidades:

### Pacto de protección
El Yōkai concede parte de su esencia a cambio de proteger al humano. La relación se fundamenta en un compromiso de resguardo y asistencia mutua.

### Pacto de servidumbre
El humano acepta servir a una entidad superior y cumplir determinadas obligaciones. A cambio, recibe una porción de su esencia y la posibilidad de desarrollar una naturaleza sobrenatural.

### Pacto de igualdad
Ambas partes establecen una alianza basada en el respeto y el compromiso mutuo. Cada participante conserva su voluntad y asume responsabilidades dentro del acuerdo.

### Pacto de sucesión
Un Yōkai transmite su esencia a un sucesor elegido, permitiéndole heredar parte de su naturaleza, conocimientos y legado espiritual.

Los pactos pueden incluir pruebas, juramentos, ofrendas y condiciones particulares establecidas por las partes involucradas.

Su cumplimiento determina la estabilidad del vínculo. La ruptura puede ocasionar consecuencias espirituales, físicas o sociales, según la naturaleza del acuerdo y las condiciones establecidas.`
  },
  {
    title: 'VIII. Sociedad y cultura sobrenatural',
    body: `Los Yōkai poseen comunidades, tradiciones y estructuras sociales propias. Sus formas de organización dependen de la especie, el territorio, los linajes y las costumbres de cada grupo.

- Clanes: agrupaciones de individuos que comparten una especie, territorio, tradición o vínculo de pertenencia.
- Linajes: familias y descendencias vinculadas a entidades ancestrales, capaces de transmitir características y herencias espirituales.
- Santuarios: lugares destinados a ceremonias, pactos, ofrendas y veneración de entidades sobrenaturales.
- Territorios: regiones habitadas, protegidas o gobernadas por determinadas especies y comunidades.
- Consejos: reuniones de representantes encargados de resolver conflictos, establecer acuerdos y tomar decisiones importantes para sus comunidades.
- Rituales: ceremonias destinadas a reconocer nuevos integrantes, celebrar pactos, transmitir conocimientos o conmemorar acontecimientos importantes.

Estas estructuras permiten desarrollar relaciones políticas, culturales y espirituales entre las diferentes especies Yōkai.`
  },
  {
    title: 'IX. Conceptos especiales para acontecimientos del servidor',
    body: `Los siguientes conceptos pueden utilizarse como acontecimientos globales, actividades narrativas o eventos especiales dentro de Maledicta.

### Hyakki Yagyō — El desfile de los cien demonios
Una procesión nocturna en la que diferentes especies Yōkai abandonan sus territorios y recorren el mundo. Durante este acontecimiento pueden aparecer criaturas ancestrales, representantes de clanes y entidades de gran poder.

### El Santuario de los Pactos
Un lugar neutral donde los humanos pueden solicitar audiencia con entidades sobrenaturales para iniciar su transformación. El santuario está destinado a ceremonias, negociaciones y pruebas espirituales.

### El Bosque Prohibido
Un territorio habitado por Yōkai antiguos y criaturas de naturaleza desconocida. Quienes se adentran en sus dominios pueden encontrar pruebas, reliquias, conocimientos olvidados y encuentros inesperados.

### La Asamblea de los Ancestros
Una reunión de los Yōkai más antiguos para discutir asuntos relacionados con el equilibrio entre especies, la protección de territorios y las relaciones entre clanes.

### El Despertar de las Colas
Un acontecimiento especial para los Kitsune que consiguen desarrollar una nueva cola mediante progresión narrativa. Cada nueva cola representa un grado superior de dominio espiritual y conocimiento ancestral.`
  },
  {
    title: 'X. Principios fundamentales del universo',
    body: `Para mantener la coherencia del universo Yōkai dentro de Maledicta, se establecen los siguientes principios:

1. Origen humano: todos los personajes comienzan como humanos y pueden iniciar su transformación sobrenatural mediante un pacto válido.
2. Transformación progresiva: la adquisición de una naturaleza Yōkai requiere desarrollo narrativo, evolución espiritual y cumplimiento de las condiciones del pacto.
3. Identidad de especie: cada especie posee capacidades, afinidades, debilidades y limitaciones particulares.
4. Límites de poder: la antigüedad y la jerarquía representan reconocimiento y experiencia, mientras que cada enfrentamiento depende de las condiciones de la situación.
5. Evolución supervisada: las transformaciones y capacidades superiores requieren desarrollo narrativo y aprobación según las reglas del servidor.
6. Consentimiento en el rol: los poderes y habilidades deben respetar la participación de los demás jugadores y los procedimientos establecidos para resolver acciones.
7. Coherencia física y espiritual: las transformaciones deben respetar las características, el origen y la naturaleza de cada especie.
8. Consecuencias narrativas: los pactos, las evoluciones y las decisiones importantes pueden generar consecuencias que deben reflejarse en la historia del personaje.`
  }
];

export const RACE_LORE_PAGES = {
  Humanos: {
    identity: 'Adaptabilidad, supervivencia y aprendizaje.',
    pages: [
      {
        title: 'Supervivientes del Cataclismo',
        body: `Durante siglos, se consideró que la raza humana era el pueblo más débil: sin garras, sin cola, fuerza promedio y habilidad media con la magia. En todo derecho, eran el eslabón más bajo de la cadena alimenticia de las civilizaciones, quienes temían a todo precisamente por ser conscientes de su debilidad.

Aun así, son la especie más adaptable del mundo, capaz de aprender de otras civilizaciones y aplicar esos conocimientos a su propio pueblo para sobrevivir en cualquier lugar en el que se asienten. Esta resistencia e ingenio permitió que los humanos fueran los máximos supervivientes del Cataclismo y los principales beneficiarios del Pacto de Maledicta.`
      },
      {
        title: 'El alma humana y el Pacto',
        body: `Aunque no tienen una “casa” como tal, la Familia Real de los humanos es considerada líder en decisiones políticas y diplomáticas al ser descendiente directa de la reina Borghild.

El alma humana, la esencia más pura de todas las fuerzas espirituales en los seres vivos, les permite resonar con otras sin perder su individualidad. Es un rasgo que comparten con enanos y elfos, aunque desarrollado en un grado muchísimo mayor.

Precisamente esta habilidad es el precio a pagar si un humano deseara convertirse en otra especie, ya sea mediante el pacto… o una maldición.`
      }
    ]
  },
  Enanos: {
    identity: 'Resistencia, metalurgia, construcción y dominio de las montañas.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Enanos',
        image: {
          src: './assets/races/enanos.webp',
          alt: 'Dos Enanos robustos posan con armaduras de cuero y pieles ante un muro de roca.'
        },
        details: [
          { label: 'Altura', value: 'Hasta 1,40 m' },
          { label: 'Aspecto', value: 'Robusto y compacto' },
          { label: 'Rasgos especiales', value: 'Los hombres tienen la barba muy poblada; las mujeres, rostros toscos.' }
        ]
      },
      {
        title: 'Hijos de la montaña y la forja',
        body: `Se dice que mientras que los elfos y humanos aún usaban armas de piedra y hueso, los enanos fueron los primeros en trabajar el metal.

Los más resistentes de las tres razas humanoides puras, crearon sus hogares al interior o a los pies de grandes montañas. Su tolerancia al frío y la fatiga los convirtió en mineros natos y guerreros incansables. Sus cuerpos fornidos les permiten llevar mucha carga y su sentido para hallar yacimientos minerales es tal que afirman poder hallar el camino bajo tierra sin mapa o que sueñan con las montañas abiertas desde adentro.`
      },
      {
        title: 'La Casa de la Forja',
        body: `Los mejores artesanos, constructores, herreros y orfebres del mundo suelen ser enanos. La sólida Casa de la Forja brinda armamento a las demás casas del mundo y se volvió el escudo económico del mundo.

Aun así, el temor a perder sus montañas terminó reduciendo sus números a niveles crónicos durante el gran evento al que llamaron “La Muerte del Mundo”. Junto a los elfos, fueron de los primeros que firmaron el Pacto, aún sintiendo desconfianza de los humanos.`
      }
    ]
  },
  Elfos: {
    identity: 'Percepción, naturaleza, precisión y conocimiento ancestral.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Elfos',
        image: {
          src: './assets/races/elfos.webp',
          alt: 'Dos Elfos de orejas puntiagudas y cabellos largos posan ante un muro de piedra.'
        },
        details: [
          { label: 'Altura', value: 'De 1,70 a 1,90 m' },
          { label: 'Aspecto', value: 'Delgado, ágil y elegante' },
          { label: 'Rasgos especiales', value: 'Orejas largas, rostros hermosos y cabellos largos; no tienen barba.' },
          { label: 'Objetos obligatorios', value: 'Orejas de elfo' }
        ]
      },
      {
        title: 'Guardianes de la memoria',
        body: `Los mejores cazadores y rastreadores entre las tres razas humanoides, su agilidad y sigilo al moverse hace que parezca que danzan al viento. Sus sentidos aguzados les permiten escuchar por largas distancias y mirar lo que otros no detectan.

Su altura también es considerable, así como su esperanza de vida: pueden vivir varios siglos y aun así recordar cada día como si fuera ayer. Junto con los Elementales, son la primera raza cuya cultura mantiene un respeto enorme por la naturaleza.`
      },
      {
        title: 'La Casa Élfica y la Marchitez',
        body: `Su temor es que el pasado sea olvidado, en especial porque fueron los primeros en notar las anomalías del gran cataclismo que bautizaron “La Marchitez”. Por ello, la noble Casa Élfica tiene a cargo el cuidado de vastas bibliotecas y bosques frondosos.

Este temor se une a su segunda gran debilidad: su ego. Muchos creen ser los guardianes legítimos del mundo e incluso pidieron pruebas antes de firmar el Pacto de Maledicta.`
      }
    ]
  },
  Dracónidos: {
    identity: 'Poder físico, linaje dracónico y dominio elemental.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Dracónidos',
        image: {
          src: './assets/races/draconidos.webp',
          alt: 'Dos Dracónidos con cabezas, cuernos y escamas de dragón posan en una caverna.'
        },
        details: [
          { label: 'Altura', value: 'Hasta 2,10 m' },
          { label: 'Aspecto', value: 'Musculoso y fornido' },
          { label: 'Rasgos especiales', value: 'El color de sus escamas cambia según cada hábitat.' },
          { label: 'Objetos obligatorios', value: 'Cabeza de dragón, cuernos de dragón, garras y patas' }
        ]
      },
      {
        title: 'La sangre de los dragones',
        body: `Descendientes de los grandes dragones primordiales, con escamas y resistencia elemental para demostrarlo. Cuando un dracónido debe luchar por su supervivencia, puede recurrir a la furia y las llamas de sus parientes más salvajes.

Precisamente esta fuerza y resistencia los hace una raza en extremo orgullosa. El lema de la orgullosa Casa Dracónida, sin embargo, deja en claro lo conscientes que son de su poder: “El poder sin control es otra forma de debilidad”.`
      },
      {
        title: 'El Agotamiento y el linaje',
        body: `La sangre de esta raza reaccionó a la presencia del Cataclismo, al cual llamaron “El Agotamiento”. El temor a que su linaje llegue a su fin es una de las principales fobias colectivas de esta especie y lo único que los motivó a formar parte del Pacto de Maledicta.

En palabras de la propia Borghild: “¿De qué sirve el linaje y la historia si no hay mundo ni futuro que lo recuerden?”`
      }
    ]
  },
  Celestiales: {
    identity: 'Luz, voluntad, protección y conexión con fuerzas superiores.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Celestiales',
        image: {
          src: './assets/races/celestiales.webp',
          alt: 'Tres Celestiales con alas emplumadas posan en una caverna iluminada por cristales.'
        },
        details: [
          { label: 'Altura', value: 'Hasta 1,90 m' },
          { label: 'Aspecto', value: 'Elegante, bello y divino' },
          { label: 'Objetos obligatorios', value: 'Alas de ángel, entregadas por administración en el momento pertinente según el rol.' }
        ]
      },
      {
        title: 'Pastores y protectores',
        body: `Seres alados con conexión a entes que podrían considerarse dioses. Su antigüedad es tal que afirman haber visto estrellas apagarse y ser los pastores y protectores de la creación.

La ancestral Casa de los Celestiales admite naturalezas tanto de luz como de oscuridad, lo cual se refleja en la esencia de sus miembros y la apariencia de sus templos. Son protectores innatos que erradican el miedo solo con su presencia, invocan milagros en pleno campo de batalla o marcan a un objetivo para que caiga sobre este el juicio de los cielos o los infiernos.

Pero incluso ellos tienen un temor: que estos dioses superiores abandonen el mundo. Esa posibilidad deja pensando a muchos filósofos.`
      }
    ]
  },
  Elementales: {
    identity: 'Manipulación de las fuerzas primordiales.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Elementales',
        image: {
          src: './assets/races/elementales.webp',
          alt: 'Un Djinn de aire y una criatura arbórea elemental posan en una caverna junto a un árbol antiguo.'
        },
        details: [
          { label: 'Altura', value: 'Hasta 1,90 m' },
          { label: 'Aspecto', value: 'Variable' },
          {
            label: 'Rasgos especiales',
            value: 'Según cada elemento: su apariencia debe recordar a una criatura mítica.',
            species: [
              { label: 'Elemental de aire', value: 'Djinn' },
              { label: 'Elemental de tierra', value: 'Dríades, Treants' },
              { label: 'Elemental de fuego', value: 'Espectro de fuego' },
              { label: 'Elemental de agua', value: 'Sirenas, Nereidas' }
            ]
          }
        ]
      },
      {
        title: 'La esencia de los elementos',
        body: `Los Elementales son descendientes de mortales y genios: entidades espirituales que encarnan la esencia elemental del mundo. Debido a la energía planar que aparece en ellos al nacer, albergan el poder de los cuatro elementos primordiales en su sangre: aire, fuego, tierra y agua.

El aspecto de cada Elemental se relaciona con su origen: los de tierra parecen árboles o rocas, los de fuego generan llamas en su cuerpo, los de aire parecen flotar como nubes y los de agua tienen aspectos acuáticos. Cuando su supervivencia está en juego, adquieren una forma más potente llamada Avatar: la encarnación misma de su elemento en su máxima expresión.

Así mismo, la mística Casa Elemental enseña en sus santuarios que el elemento responde y pertenece a quien aprende a comprenderlo.`
      },
      {
        title: 'Consentimiento y equilibrio',
        body: `Esta fuerza elemental les da una esperanza de vida superior a la humana, pero también les trajo un temor enorme, casi tan grande como la extinción de las fuerzas elementales: ser utilizados como armas vivientes.

Aunque no forman parte del Pacto de Maledicta, sí lograron un primer acuerdo con el mundo: que nadie pueda usar las esencias elementales sin consentimiento. Un enorme alivio para ellos, en especial luego de que el Cataclismo, al que llaman “El Desequilibrio”, volviera a amenazar este mundo.`
      }
    ]
  },
  'Semi-Gigantes': {
    identity: 'Tamaño, fuerza, resistencia y presencia física.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Semi-Gigantes',
        image: {
          src: './assets/races/semi-giants.webp',
          alt: 'Dos Semi-Gigantes muestran su fuerza en una caverna rocosa, junto a cristales de hielo.'
        },
        details: [
          { label: 'Altura', value: 'De 200 a 240 m' },
          { label: 'Aspecto', value: 'Musculoso' },
          {
            label: 'Rasgos especiales',
            value: 'Según cada estirpe',
            species: [
              { label: 'Gigantes de fuego', value: 'Piel de magma' },
              { label: 'Gigantes de piedra', value: 'Piel de roca' },
              { label: 'Gigantes de hielo', value: 'Piel celeste' },
              { label: 'Gigantes de montaña', value: 'Solo gran altura' }
            ]
          }
        ]
      },
      {
        title: 'El legado de los gigantes',
        body: `Imponentes sobre la mayoría de las personas, los Semi-Gigantes son descendientes lejanos de los gigantes. Cada uno lleva las bendiciones de los primeros gigantes, que se manifiestan en diversos dones sobrenaturales, incluyendo la capacidad de crecer rápidamente y, temporalmente, acercarse a la altura de sus gigantescos parientes.

Sus características físicas recuerdan a los gigantes de sus linajes familiares: algunos se parecen a los gigantes de piedra, mientras que otros recuerdan a los gigantes de fuego.

Sea cual sea el tipo de gigante con el que se relacionen, los Semi-Gigantes han forjado su propio camino en el multiverso, sin verse obstaculizados por los conflictos internos que han asolado a la raza de los gigantes durante siglos, y buscan alcanzar alturas superiores a las de sus antepasados.`
      }
    ]
  },
  Serpentinos: {
    identity: 'Veneno, supervivencia, sigilo y adaptación a ambientes hostiles.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Serpentinos',
        image: {
          src: './assets/races/serpentinos.webp',
          alt: 'Dos Serpentinos de piel escamosa posan junto a un antiguo asiento de piedra en una caverna.'
        },
        details: [
          { label: 'Altura', value: 'Hasta 1,80 m' },
          { label: 'Aspecto', value: 'Delgado y ágil' },
          {
            label: 'Rasgos especiales',
            value: 'Piel escamosa y rostro de serpiente; la cabeza serpentina es opcional.'
          },
          { label: 'Objetos obligatorios', value: 'Garras y colmillos' }
        ]
      },
      {
        title: 'Herencia ofídica',
        body: `Son criaturas humanoides con rasgos de serpiente, reconocidas por su astucia, su naturaleza carnívora y su larga historia de culto a deidades ofídicas.

Sus costumbres, creencias y características físicas los distinguen de las demás razas, y su vínculo con antiguas tradiciones religiosas forma parte de su identidad cultural.`
      }
    ]
  },
  Cirrus: {
    identity: 'Dos almas, dualidad y conflicto interno.',
    pages: [
      {
        title: 'Apariencia y rasgos',
        bookTitle: 'Rasgos de los Cirrus',
        image: {
          src: './assets/races/cirrus.webp',
          alt: 'Un Cirrus vestido de oscuro aparece junto a la manifestación espiritual azul de su otra forma.'
        },
        details: [
          { label: 'Altura', value: 'Estándar hasta 1,80 m' },
          { label: 'Aspecto', value: 'Variable' },
          { label: 'Rasgos especiales', value: 'Piel azul y doble personalidad: una forma durante el día y otra durante la noche.' }
        ]
      },
      {
        title: 'Dos almas, dos formas',
        body: `Las dos formas de un Cirrus son únicas; cada una considera a la otra como una parte más de su ser. Para un Cirrus, es tan natural compartir dos formas que le resulta extraño que los individuos de otras especies sean siempre la misma persona.`
      },
      {
        title: 'Compartir un cuerpo',
        body: `- Un Cirrus siempre trata su otra forma como a una persona distinta, y es común oírlos decir cosas como: “¿Oh, Torrus lo hizo de nuevo?” o “A Arven le habría encantado verlo.”
- Un Cirrus es consciente de su poco tiempo en cada forma y aprovecha al máximo el tiempo antes de que la otra forma asuma el control.
- Los Cirrus recuerdan el día vivido por la otra forma como si hubieran presenciado las situaciones en tercera persona, como simples espectadores de la vida del otro. Por eso muchos prefieren hablar en voz alta con la otra forma para que esta los escuche. Si prefieren ser discretos, escriben una nota o algo similar.
- Es bastante común que las dos formas tengan diferentes funciones y responsabilidades, entendiendo que cada una es, de hecho, un ser distinto. Generalmente, una forma de Cirrus no se responsabiliza de las acciones de la otra, ya que se consideran seres únicos. A veces no están de acuerdo con las decisiones del otro, aunque a menudo coinciden en cosas que requieren que su cuerpo se comprometa diariamente, como aventurarse en grupo o pertenecer a un equipo.
- Es común entre los Cirrus tener una sensación de urgencia para todo, ya que saben que sus acciones deben limitarse a un solo día. Generalmente son respetuosos y sienten mucho amor hacia la otra forma, a pesar de las enormes diferencias, porque entienden que son codependientes.`
      }
    ]
  },
  Vampiros: {
    pages: [
      {
        title: 'La pureza de nuestra cultura',
        quote: 'Solo la raza humana puede ser mordida y maldita por nosotros... Ya que otras razas tienen caracteristicas incompatibles e imperdonables para la pureza de nuestra cultura'
      }
    ]
  },
  'Licántropos': {
    pages: [
      {
        title: 'La pureza de nuestra cultura',
        quote: 'Solo la raza humana puede ser mordida y maldita por nosotros... Ya que otras razas tienen caracteristicas incompatibles e imperdonables para la pureza de nuestra cultura'
      }
    ]
  }
};

export const WELCOME = {
  title: 'MALEDICTA',
  intro:
    'Maledicta es un mundo de fantasía. Esta puerta oficial te permite forjar la identidad de tu personaje antes de cruzar al servidor: cada decisión deja una huella sobre el destino que le espera a esa alma.',
  processSummary:
    'El registro consta de varios pasos: datos del personaje, apariencia, etnia, imagen, lectura del lore, normativas y confirmación. Al finalizar, obtendrás una ficha para validar en Discord.',
  discordNote:
    'La web prepara tu ficha. La validación final siempre ocurre mediante ticket en el Discord de Maledicta.'
};

export const LORE_SECTIONS = [
  {
    id: 'humanos',
    title: '¿Por qué todos los jugadores son humanos?',
    summary: 'Resumen del lore oficial',
    body: CONTENT_PENDING
  },
  {
    id: 'llegada',
    title: 'Llegada de los humanos a Maledicta',
    summary: 'Origen y arribo al mundo',
    body: CONTENT_PENDING
  },
  {
    id: 'pacto',
    title: 'El Pacto de las Seis Esencias',
    summary: 'El acuerdo que define el destino de quienes pisan estas tierras',
    body: CONTENT_PENDING
  },
  {
    id: 'razas-fantasticas',
    title: 'Relación con las razas fantásticas',
    summary: 'Humanos y criaturas del mundo de Maledicta',
    body: 'El detalle narrativo de esa relación aún no está publicado por el Staff. En la actualidad, los personajes jugadores pertenecen únicamente a la raza humana:',
    related: CHARACTER_CATALOG.archetypes
  }
];

/**
 * Formato de `intro` y `body`: una línea en blanco separa bloques.
 * `• ` viñeta · `## ` subtítulo · `### ` subtítulo menor · `> ` nota destacada · `/` comando.
 */
export const NORMATIVE_CATEGORIES = [
  {
    id: 'reglamento',
    title: 'Reglamento oficial del servidor',
    items: [
      {
        title: '01. Edad mínima',
        body: `• Este es un servidor exclusivamente +18.
• Para ingresar y participar en la comunidad, el usuario deberá tener 18 años cumplidos o más.
• No está permitido mentir sobre la edad para acceder al servidor o participar de sus actividades.
• Si se comprueba que un usuario es menor de edad, será expulsado inmediatamente del servidor.
• Esta restricción se aplica tanto a la comunidad de Discord como a la participación dentro del servidor de juego.`
      },
      {
        title: '02. Respeto y convivencia',
        body: `• Está terminantemente prohibido el acoso, hostigamiento, persecución o intimidación hacia cualquier miembro de la comunidad.
• Se considera acoso cualquier comportamiento reiterado o intencional destinado a incomodar, amenazar, humillar, perseguir o perjudicar a otro usuario.
• Los insultos, provocaciones, amenazas, discriminación y faltas de respeto hacia otros usuarios no están permitidos.
• Las diferencias personales deberán resolverse mediante el diálogo o, cuando corresponda, recurriendo al Staff.
• No se permitirá utilizar discusiones dentro del rol como excusa para trasladar conflictos personales fuera del mismo.

> El acoso será considerado una falta grave y podrá resultar en un baneo permanente, dependiendo de la gravedad de la situación.`
      },
      {
        title: '03. Identidad y cuentas',
        body: `## Suplantación de identidad

• Está prohibido hacerse pasar por otro usuario, miembro del Staff, administrador o cualquier otra persona.
• No se permite utilizar nombres, fotografías, identidades o cualquier elemento destinado a hacer creer a otros usuarios que se trata de otra persona.
• La suplantación de un miembro del Staff será considerada una falta grave.

## Cuentas de Steam

• Cada jugador deberá utilizar una única cuenta de Steam para participar en el servidor.
• Está prohibido ingresar utilizando varias cuentas de Steam con la intención de obtener ventajas, evadir sanciones, participar con diferentes identidades o alterar el funcionamiento normal de la comunidad.

## Personajes secundarios

• No están permitidos los personajes secundarios bajo ningún concepto.
• Cada jugador deberá mantener una única identidad/personaje dentro del servidor.
• No se podrá utilizar un personaje alternativo para obtener recursos, información, ventajas o beneficios que no podrían obtenerse con el personaje principal.`
      },
      {
        title: '04. Uso del servidor y jugabilidad',
        body: `## Exploits y Bug Abuse

• Está prohibido aprovecharse deliberadamente de errores, bugs, glitches o comportamientos no previstos del juego o de los mods para obtener una ventaja.
• Si un jugador descubre un bug que pueda afectar la economía, progresión, combate, construcción, comercio u otro sistema del servidor, deberá informarlo al Staff.
• El hecho de que un bug sea conocido o no haya sido corregido todavía no significa que esté permitido utilizarlo.
• Aprovecharse deliberadamente de un error para obtener beneficios podrá ser sancionado.

## Roleplay con menores

• Está completamente prohibido realizar roleplay interpretando niños, niñas o bebés.
• Esto incluye tanto personajes infantiles como cualquier representación destinada a interpretar a un menor de edad.
• La prohibición se aplica independientemente de la historia, situación o contexto del roleplay.`
      },
      {
        title: '05. Privacidad e información personal',
        body: `• Está prohibido divulgar, publicar o compartir información personal de cualquier usuario sin su consentimiento.
• Esto incluye, entre otros casos, nombres reales, direcciones, números telefónicos, fotografías privadas, información de contacto u otros datos personales.
• No está permitido publicar información obtenida mediante conversaciones privadas con la intención de exponer, perjudicar o avergonzar a otro usuario.

## Conversaciones privadas

• Está prohibido compartir capturas de pantalla, grabaciones, audios o cualquier otro registro de conversaciones privadas sin autorización.
• Se exceptúan aquellas situaciones en las que el Staff solicite expresamente dichas pruebas para investigar una denuncia o resolver un conflicto.
• También podrán existir excepciones en situaciones particulares en las que resulte necesario aportar pruebas para proteger a un usuario o a la comunidad.

> La privacidad de los miembros debe ser respetada tanto dentro como fuera del servidor.`
      },
      {
        title: '06. Administración y Staff',
        body: `• El Staff tiene la responsabilidad de mantener el orden, aplicar las normas y garantizar el correcto funcionamiento de la comunidad.
• La administración podrá intervenir cuando considere que una situación afecta negativamente a la convivencia o al funcionamiento del servidor.
• La administración no se hace responsable de las acciones, acuerdos, conflictos o infracciones cometidas voluntariamente por los usuarios durante el desarrollo del servidor.
• Las decisiones administrativas podrán basarse en las pruebas disponibles, incluyendo registros, capturas, vídeos, logs u otros medios de verificación.

## Modificación del reglamento

• La administración se reserva el derecho de modificar, actualizar, ampliar o eliminar normas cuando sea necesario.
• Los cambios podrán realizarse para adaptar el reglamento a nuevas situaciones, sistemas, modificaciones del servidor o necesidades de la comunidad.
• Las modificaciones publicadas pasarán a formar parte del reglamento vigente.`
      },
      {
        title: '07. Aceptación del reglamento',
        body: `• El ingreso y permanencia en el servidor implica que el usuario acepta estas normas y se compromete a cumplirlas.
• No conocer una norma, no haberla leído o desconocer su existencia no constituye una justificación para incumplirla.
• Las sanciones podrán variar dependiendo de la gravedad de la infracción, reincidencia, intención y consecuencias generadas.

> El objetivo de estas normas no es limitar la experiencia, sino garantizar una comunidad segura, justa y disfrutable para todos.

> RESPETA EL SERVIDOR. RESPETA A LOS JUGADORES. RESPETA EL ROL.`
      }
    ]
  },
  {
    id: 'dados',
    title: 'Sistema de dados',
    intro: `## Guía básica para usar los dados de Redux

Esta pequeña guia tiene como objetivo exclarecer los puntos del uso de dados en Redux. Este sistema de dados bebe en parte de D&D dragones y mazmorras pero adaptado al Conan Exiles.`,
    items: [
      {
        title: 'Tiradas de Habilidad',
        body: `Las usas cuando intentas hacer algo, como persuadir a un guardia, saltar un foso o buscar un objeto oculto. El (d20) se suma a tu modificador de característica (ej. Fuerza o Destreza) y, si eres experto, a tu bonificador de competencia. El total debe igualar o superar la Clase de Dificultad (CD) fijada por el Dungeon Master (DM).

## Tiradas de Ataque

Determinan si golpeas a un enemigo con un arma o un conjuro. Se tira (d20) + modificador de característica + bonificador de competencia. El total debe igualar o superar la Clase de Armadura (CA) de tu objetivo.

## Tiradas en Ventaja y Desventaja

Si las circunstancias te favorecen o te perjudican, el "Narrador/a" puede pedirte que tires con Ventaja o Desventaja:

• Ventaja: Lanzas dos dados de 20 caras y te quedas con el resultado más alto.
• Desventaja: Lanzas dos dados de 20 caras y te quedas con el resultado más bajo.`
      },
      {
        title: 'Tiradas de Salvación',
        body: `Es una tirada reactiva que haces para resistir o esquivar un peligro repentino.

Existen seis tipos de salvaciones, y cada una se relaciona con cómo intentas protegerte:

• Fuerza: Resistir empujones, derribos o efectos que te aprisionan.
• Destreza: Esquivar efectos de área, como una Bola de fuego o una trampa de pinchos.
• Constitución: Resistir venenos, enfermedades, el frío extremo o mantener la concentración en un hechizo tras recibir daño.
• Inteligencia: Superar ilusiones complejas o ver a través de engaños mágicos.
• Sabiduría: Resistir efectos que controlan o asustan tu mente (como el conjuro Dominar persona).
• Carisma: Resistir posesiones o efectos que alteran tu propia identidad o esencia.

## Tiradas de Éxito y Fallo (Pifia) Crítico

Al lanzar el dado de 20 caras, hay dos resultados extremos que tienen efectos especiales automáticos, independientemente de tus modificadores:

• 20 Natural (Crítico): Siempre es un éxito rotundo. En combate, un 20 natural asegura que impactas e infliges el doble de daño.
• 1 Fallo critico (Pifia): Siempre es un fallo automático. En combate, significa que fallas miserablemente y pueden ocurrir consecuencias negativas.`
      }
    ]
  },
  {
    id: 'pvp',
    title: 'Normativa de combate PVP (Motor y Redux)',
    intro: 'El servidor prioriza el sistema de combate Redux como modalidad principal de resolución de conflictos. Sin embargo, cuando ambas partes estén de acuerdo, podrán utilizar el sistema de combate a Motor, siempre que se respeten las normas establecidas en este reglamento y se pacten previamente las consecuencias del enfrentamiento.',
    items: [
      {
        title: 'Principios generales',
        body: `## Acuerdo entre las partes

Todo enfrentamiento PVP deberá ser acordado previamente entre los participantes.

Antes de iniciar un combate deberán definirse claramente:

• Las consecuencias del enfrentamiento.
• El posible desenlace narrativo.
• La participación o no del sistema Find RP.
• Las limitaciones especiales que puedan aplicarse.

Ningún combate podrá comenzar sin que ambas partes comprendan y acepten las condiciones establecidas.`
      },
      {
        title: 'Uso del Find RP',
        body: `Cuando alguno de los participantes disponga de Find RP, ambas partes deberán acordar previamente si dicho sistema permanecerá activo o será deshabilitado para el encuentro.

Esta medida busca evitar:

• Ventajas injustas.
• Metagaming.
• Favorecimientos externos.
• Intervenciones indebidas de amigos o miembros del mismo clan.`
      },
      {
        title: 'Burbuja de Combate',
        body: `Una vez iniciado un enfrentamiento y aceptadas sus condiciones, se establecerá una Burbuja de Combate.

Mientras esta permanezca activa:

• Ningún jugador ajeno podrá intervenir.
• No podrán incorporarse nuevos participantes.
• No podrán realizarse acciones externas que alteren el resultado del conflicto.

La burbuja finalizará únicamente cuando el combate y sus consecuencias narrativas hayan concluido.`
      },
      {
        title: 'PVP a Motor',
        body: `El combate a Motor es una modalidad opcional que solo podrá utilizarse cuando ambas partes acepten expresamente resolver el conflicto mediante mecánicas directas del juego.

## Uso de magia

• Se permite el uso de magia durante el combate.
• Las limitaciones mágicas deberán acordarse antes de comenzar.
• Está prohibido utilizar magia curativa.
• Está prohibido utilizar pociones de curación.`
      },
      {
        title: 'Armas y equipamiento',
        body: `• Se permite el uso de antídotos.
• Cada jugador podrá portar un máximo de dos armas.
• Se permite el uso de escudo.
• Todas las armas utilizadas deberán permanecer visibles durante el enfrentamiento.`
      },
      {
        title: 'Desarrollo del combate',
        body: `• El combate deberá desarrollarse respetando los acuerdos previos establecidos entre las partes.
• Los participantes deberán aceptar las consecuencias pactadas antes del inicio.
• No podrán modificarse las condiciones una vez iniciado el enfrentamiento.`
      },
      {
        title: 'Intervenciones externas',
        body: `Mientras exista una Burbuja de Combate activa:

• Ningún jugador externo podrá intervenir.
• Bastará con que una de las partes rechace una intervención para impedirla.

## Excepción

Si un grupo atacante inicia un enfrentamiento en clara superioridad numérica (2 contra 1, 3 contra 1 o superior) sin utilizar Find RP, los jugadores que se encuentren casualmente en la zona podrán intervenir exclusivamente en favor del defensor.`
      },
      {
        title: 'Objetos prohibidos',
        body: 'Queda terminantemente prohibido utilizar armas, objetos o consumibles incluidos en la lista oficial de elementos baneados por la administración.'
      },
      {
        title: 'PVP Redux',
        body: `El sistema Redux constituye la modalidad principal de combate del servidor.

Todos los encuentros realizados mediante Redux deberán respetar las siguientes disposiciones.`
      },
      {
        title: 'Desigualdad numérica',
        body: `Cuando exista una diferencia significativa de participantes entre ambos bandos:

• El jugador que llegue posteriormente en apoyo del grupo con inferioridad numérica podrá incorporarse al combate.
• Su incorporación se realizará después de la última rotación correspondiente.
• Esta excepción prevalece sobre la Burbuja de Combate.

Antes de iniciar el conflicto deberán pactarse:

• Consecuencias.
• Condiciones especiales.
• Participación del sistema Find RP.`
      },
      {
        title: 'Potenciadores y consumibles',
        body: `Todos los potenciadores deberán utilizarse antes del inicio del combate.

Esto incluye:

• Comidas.
• Bebidas.
• Pociones de mejora.
• Bonificaciones temporales.

Durante el combate:

• Solo se permitirá el uso de una única poción de curación por participante.`
      },
      {
        title: 'Burbuja de Combate',
        body: `Una vez iniciado el combate:

• Ningún jugador externo podrá intervenir.
• No podrán incorporarse nuevos participantes.
• No podrán realizarse acciones externas que alteren el resultado.

## Excepción

Si el atacante inicia un conflicto en clara superioridad numérica sin utilizar Find RP, los jugadores que pasen casualmente por la zona podrán intervenir únicamente en favor del defensor.`
      },
      {
        title: 'Participantes válidos',
        body: `Solo podrán participar en un combate Redux:

• Los personajes presentes durante el desarrollo del rol previo.
• Los personajes que hayan manifestado su intención de participar antes del inicio del combate.

Una vez iniciado el enfrentamiento:

• No podrán incorporarse nuevos participantes.
• Únicamente se aplicarán las excepciones contempladas en esta normativa.

Se permite comunicación OOC exclusivamente para determinar qué participantes formarán parte del enfrentamiento antes de su inicio.`
      },
      {
        title: 'Lista de objetos prohibidos',
        body: `Los siguientes elementos no podrán utilizarse en ningún enfrentamiento PVP:

### a) Cuchilla del Borracho

• Prohibida en PVP.
• Permitida únicamente en actividades PVE.

### b) Sopa de Aloe

• Prohibida en cualquier modalidad de combate PVP.

### c) Té de Aloe

• Prohibido en cualquier modalidad de combate PVP.`
      },
      {
        title: 'Disposición final',
        body: 'El objetivo de esta normativa es garantizar enfrentamientos equilibrados, transparentes y centrados en la experiencia narrativa del Roleplay. Cualquier vacío legal, conducta abusiva o situación no contemplada expresamente será evaluada por la administración, quien tendrá la última palabra sobre su resolución.'
      }
    ]
  },
  {
    id: 'rol',
    title: 'Normativa de rol e interacción',
    intro: 'Estas normas regulan el comportamiento y las interacciones dentro del entorno de Roleplay. Todo jugador deberá conocerlas y respetarlas para garantizar una experiencia inmersiva, coherente y justa para toda la comunidad.',
    items: [
      {
        title: 'Conceptos fundamentales',
        body: `## In Character (IC)

Todo aquello que pertenece al personaje y ocurre dentro del rol.

Incluye:

• Pensamientos, acciones y conocimientos del personaje.
• Relaciones, conflictos y decisiones tomadas dentro del entorno de juego.
• Todo lo que sucede durante la interpretación del personaje.`
      },
      {
        title: 'Out of Character (OOC)',
        body: `Todo aquello ajeno al personaje y al entorno de rol.

Incluye:

• Conversaciones entre jugadores.
• Problemas técnicos.
• Consultas administrativas.
• Información conocida por el jugador pero no por su personaje.

La información OOC nunca debe utilizarse para beneficiar o perjudicar acciones IC.`
      },
      {
        title: 'Metagaming (MG)',
        body: `Se considera Metagaming utilizar información obtenida fuera del rol para tomar decisiones dentro del rol.

Ejemplos:

• Utilizar información obtenida por Discord, streams o chats privados para localizar personajes.
• Compartir ubicaciones, planes o información IC mediante canales OOC.
• Actuar sobre información que tu personaje jamás pudo conocer de forma legítima.`
      },
      {
        title: 'Powergaming (PG)',
        body: `Se considera Powergaming realizar acciones imposibles, exageradas o abusivas que rompan la lógica del entorno de rol.

Ejemplos:

• Realizar acciones físicamente imposibles.
• Obligar a otros personajes a aceptar resultados sin posibilidad de reacción.
• Aprovechar limitaciones del juego para obtener ventajas irreales.`
      },
      {
        title: 'Death Match (DM)',
        body: `Consiste en atacar o matar a otro personaje sin justificación narrativa, motivo IC o rol previo.

Todo enfrentamiento hostil debe contar con una construcción narrativa previa que justifique la situación.`
      },
      {
        title: 'Evasión de Rol',
        body: `Se considera evasión de rol cualquier intento deliberado de evitar las consecuencias de una interacción.

Ejemplos:

• Desconectarse durante un rol.
• Ignorar acciones dirigidas hacia tu personaje.
• Negarse a responder interacciones válidas.
• Buscar excusas mecánicas para evitar el desarrollo del rol.`
      },
      {
        title: 'Fair Play',
        body: `Todos los jugadores deberán actuar con honestidad, madurez y espíritu deportivo.

Se espera que cada participante priorice la calidad narrativa y la diversión colectiva por encima del beneficio personal.`
      },
      {
        title: 'Character Kill (CK)',
        body: `El Character Kill representa la muerte definitiva de un personaje.

Cuando un CK es aplicado:

• El personaje deja de existir dentro del servidor.
• Se pierden relaciones, historia, influencia y desarrollo narrativo.
• Las pertenencias, propiedades y recursos podrán verse afectados según determine la administración.

El CK constituye una medida excepcional y requiere supervisión administrativa.`
      },
      {
        title: 'Player Kill Temporal (PKT)',
        body: `El PKT representa una consecuencia narrativa menos severa que un CK.

Puede implicar:

• Pérdida parcial de memoria.
• Desconocimiento de determinados acontecimientos.
• Consecuencias narrativas previamente pactadas.
• Sustitución narrativa del personaje por otro individuo similar cuando la historia así lo requiera.

Las condiciones deberán ser acordadas entre las partes involucradas.`
      },
      {
        title: 'Sistema de PVP y roles hostiles',
        body: `Todo enfrentamiento hostil deberá contar con una justificación narrativa previa.

Se considera inicio válido de un conflicto:

• Ataques intencionados contra personajes o seguidores.
• Ataques realizados por seguidores.
• Invasión de propiedades privadas, bases o asentamientos.
• Robo a personajes o clanes.
• Daños intencionados a bienes de terceros.
• Cualquier acción hostil que afecte directamente a otro jugador.

Para iniciar un conflicto deberán utilizarse los comandos:

/PVP INTENT

Y posteriormente:

/PVP START

La parte afectada deberá responder mediante rol.

A partir de ese momento podrán producirse dos desenlaces:

• Respuesta al ataque.
• Intento de huida mediante las mecánicas correspondientes.`
      },
      {
        title: 'Normas de rol',
        body: `## Rol previo obligatorio

Queda prohibido iniciar cualquier enfrentamiento PVP sin un desarrollo narrativo previo.

Las consecuencias y posibles desenlaces deberán estar claramente establecidos antes del conflicto.`
      },
      {
        title: 'Prohibición de evasión de rol',
        body: `Toda acción genera consecuencias.

Los jugadores deberán responder las interacciones dirigidas hacia sus personajes.

Ignorar deliberadamente una situación de rol será considerado evasión.`
      },
      {
        title: 'ERP (Rol Erótico)',
        body: `Está terminantemente prohibido realizar ERP en:

• Ciudades.
• Asentamientos.
• Zonas públicas.
• Puntos de interés.

Los personajes sorprendidos realizando este tipo de actividades podrán enfrentar consecuencias tanto IC como OOC.`
      },
      {
        title: 'Finalización de roles',
        body: `Todo rol iniciado deberá llegar a una conclusión.

Si surge un desacuerdo entre jugadores, deberá resolverse de manera OOC, respetando las normas del servidor y manteniendo una actitud cordial.`
      },
      {
        title: 'Respeto a roles ajenos',
        body: `Queda prohibido intervenir deliberadamente en roles ajenos con la intención de perjudicar, interrumpir o alterar su desarrollo.

Se deberá respetar la escena en curso.

Especialmente se recomienda no intervenir en ERP ajenos.`
      },
      {
        title: 'Razas fantásticas',
        body: `Las habilidades raciales deberán mantenerse dentro de parámetros coherentes y acordes a:

• El lore del servidor.
• La ficha aprobada.
• Las limitaciones establecidas por la administración.

Ninguna raza posee capacidades ilimitadas.`
      },
      {
        title: 'Conflictos y discusiones',
        body: `Queda prohibido resolver disputas mediante el chat global del juego.

Toda situación deberá trasladarse a:

• Canales OOC.
• Tickets administrativos.
• Mediación del Staff.

El incumplimiento podrá derivar en advertencias o sanciones.`
      },
      {
        title: 'Valoración de la vida',
        body: `Todo personaje debe valorar su propia vida y la de las personas que considera importantes.

Si decides iniciar conflictos, amenazas o acciones agresivas, deberás aceptar las consecuencias derivadas de ellas.`
      },
      {
        title: 'Uso obligatorio del /DO',
        body: `Toda acción agresiva, invasiva o que afecte directamente a otro personaje deberá anunciarse mediante un /DO.

Ejemplo:

/do Intentaría propinarle un fuerte golpe en el rostro, ¿podría hacerlo?

Respuesta:

/do No, sujetaría su brazo antes de que alcance a golpearme.

o

/do Sí, el impacto sería fuerte y visible.`
      },
      {
        title: 'Respuesta obligatoria a los /DO',
        body: `Todo /DO deberá recibir una respuesta.

Ignorar o evitar responder un /DO válido podrá ser considerado evasión de rol.`
      },
      {
        title: 'Personajes menores de edad',
        body: `Está completamente prohibido:

• Interpretar personajes menores de edad.
• Hacer referencias sexuales relacionadas con menores.
• Desarrollar cualquier narrativa romántica o erótica relacionada con menores.

Todos los personajes deberán tener una edad mínima de 18 años.`
      },
      {
        title: 'Ambientación del servidor',
        body: `El servidor está enfocado en un entorno de Fantasía Medieval.

Por ello:

• Los diálogos.
• Las acciones.
• Las costumbres.
• La narrativa.

Deberán mantener coherencia con la ambientación establecida.`
      },
      {
        title: 'Violaciones y abuso sexual',
        body: `Queda terminantemente prohibido cualquier rol relacionado con:

• Violaciones.
• Abuso sexual.
• Coacción sexual.
• Roles forzados de índole sexual.

La tolerancia ante estas situaciones es cero.`
      },
      {
        title: 'Dones y habilidades',
        body: `No está permitido utilizar:

• Poderes inexistentes en el lore.
• Habilidades no aprobadas.
• Capacidades ajenas a la raza o clase del personaje.

Toda habilidad deberá estar respaldada por la normativa vigente.`
      },
      {
        title: 'Normativa de Character Kill (CK)',
        body: `El CK constituye una de las consecuencias más graves dentro del servidor.

Para su aplicación:

• Deberá existir una justificación narrativa sólida.
• Deberá ser consecuencia directa de una cadena de roles significativa.
• Será revisado y evaluado por la administración.

La administración se reserva el derecho de:

• Aprobarlo.
• Rechazarlo.
• Modificar sus condiciones.
• Aplicar medidas alternativas.

## Enfrentamientos con riesgo de CK

Cuando exista autorización administrativa:

• Tanto atacantes como defensores asumirán el riesgo de CK.
• Si existe superioridad numérica contra el defensor, los atacantes deberán combatir de forma individual.
• No se permitirá el abuso de curaciones o mecánicas destinadas a generar ventajas injustas.
• Una vez derrotado un atacante podrá intervenir el siguiente, salvo que el defensor haya sido derrotado previamente.`
      },
      {
        title: 'Normativa de PKT',
        body: `El PKT podrá utilizarse cuando las partes involucradas deseen evitar la muerte definitiva de un personaje.

Podrá aplicarse en:

• Narrativas de desarrollo.
• Conflictos amistosos.
• Roles consensuados.
• Determinados conflictos hostiles.

Las consecuencias deberán ser previamente acordadas entre las partes y respetadas por todos los participantes.`
      },
      {
        body: '> El objetivo de esta normativa es garantizar una experiencia de rol inmersiva, coherente y justa para toda la comunidad. La interpretación responsable y el respeto mutuo siempre tendrán prioridad sobre cualquier beneficio individual.'
      }
    ]
  },
  {
    id: 'construccion',
    title: 'Normativa de construcción, thralls, mascotas y monturas',
    intro: 'Estas normas tienen como finalidad garantizar el correcto funcionamiento del servidor, mantener un rendimiento óptimo y asegurar una convivencia justa entre todos los jugadores.',
    items: [
      {
        title: 'Construcción y decoración',
        body: `## Límites de construcción

Con el objetivo de preservar la estabilidad y fluidez del servidor, todas las construcciones deberán respetar los límites establecidos por la administración.

El servidor dispone de una amplia variedad de casas prefabricadas que cuentan como elementos decorativos y pueden modificarse en:

• Tamaño.
• Dimensiones.
• Estilo arquitectónico.
• Colores.

Se recomienda encarecidamente utilizar estas estructuras para optimizar el rendimiento general del servidor.

## Límites permitidos por grupo

### 1 Jugador

• 300 piezas de construcción.
• 300 piezas decorativas.

### 2 a 3 Jugadores

• 400 piezas de construcción.
• 400 piezas decorativas.

### 4 Jugadores

• 450 piezas de construcción.
• 450 piezas decorativas.

### 5 o más Jugadores

• 550 piezas de construcción.
• 550 piezas decorativas.

## Consideraciones importantes

• La administración podrá solicitar modificaciones si una construcción afecta el rendimiento del servidor.
• Las edificaciones excesivamente grandes, innecesarias o diseñadas para evadir estos límites podrán ser retiradas parcial o totalmente.
• Los intentos de dividir estructuras para superar los límites establecidos podrán ser considerados una infracción.`
      },
      {
        title: 'Uso del terreno',
        body: `## Distancia entre construcciones

Dentro del servidor no existe el concepto de propiedad territorial absoluta.

Los jugadores podrán construir libremente siempre que respeten las distancias mínimas establecidas.

## Distancia obligatoria

Toda construcción deberá encontrarse a una distancia mínima de:

> 45 cimientos

Respecto a:

• Bases de otros jugadores.
• Asentamientos de clanes.
• Construcciones oficiales.
• Estructuras creadas por la administración.

## Reserva de terrenos

Está terminantemente prohibido:

• Apartar terrenos mediante cimientos.
• Reservar espacios utilizando colocables.
• Bloquear zonas con estructuras sin uso real.
• Impedir la expansión de otros jugadores mediante construcciones destinadas únicamente a ocupar espacio.

Las construcciones utilizadas para reservar territorio podrán ser eliminadas por la administración.`
      },
      {
        title: 'Propiedades y zonas privadas',
        body: `## Invasión de propiedades

Toda base, vivienda o asentamiento constituye una propiedad privada dentro del entorno de rol.

Ingresar sin autorización a:

• Bases de jugadores.
• Sedes de facciones.
• Asentamientos raciales.
• Instalaciones privadas.

Podrá ser considerado un acto hostil.

## Consecuencias

Los propietarios o responsables del lugar podrán responder mediante rol y aplicar consecuencias narrativas.

Estas consecuencias podrán incluir:

• Expulsión de la propiedad.
• Captura temporal.
• Heridas narrativas.
• PK acordado entre las partes.

Las lesiones podrán variar desde consecuencias leves hasta heridas graves según el contexto del rol desarrollado.`
      },
      {
        title: 'Thralls, monturas y mascotas',
        body: `## Límites permitidos

Con el fin de reducir la carga del servidor y mantener el equilibrio de juego, cada jugador podrá disponer de:

• 01 Thrall de combate.
• 01 Montura.
• 01 Mascota.

## Sustitución permitida

La mascota podrá sustituirse por un segundo Thrall si el jugador así lo desea.

Ejemplo:

• 02 Thralls y 01 Montura.

o

• 01 Thrall, 01 Mascota y 01 Montura.

## Thralls de trabajo

Se permite la utilización de Thralls destinados a estaciones de trabajo.

Condiciones:

• Solo un Thrall por mesa.
• Solo una mesa por especialidad.
• Solo una estación de procesamiento por categoría.

## Universal Crafting y Universal Processing

El servidor dispone de los sistemas:

• Universal Crafting.
• Universal Processing.

Estos sistemas permiten:

• Integrar múltiples estaciones en un único objeto.
• Reducir significativamente el espacio utilizado.
• Optimizar el rendimiento del servidor.
• Disminuir los costes de procesamiento de recursos.

Si tienes dudas sobre su funcionamiento, el Staff podrá ayudarte dentro del juego.`
      },
      {
        title: 'Robos y seguridad',
        body: `## Responsabilidad sobre pertenencias

Cada jugador es responsable de proteger adecuadamente su hogar, base y pertenencias.

La administración no se responsabiliza por pérdidas ocasionadas por descuidos de construcción o seguridad.

## Robo permitido

El robo de objetos estará permitido únicamente cuando exista un acceso evidente y legítimo.

Ejemplos:

• Puertas abiertas.
• Entradas sin protección.
• Accesos sin cerrar.
• Huecos estructurales que permitan el ingreso sin explotar errores del juego.

## Robo no permitido

No estará permitido:

• Utilizar exploits.
• Atravesar estructuras mediante bugs.
• Aprovechar errores del mapa.
• Acceder mediante métodos ilegítimos.

Cualquier acción de este tipo será considerada una infracción.`
      },
      {
        title: 'Zonas prohibidas de construcción',
        body: `## Ciudad Capital de Telith

Queda terminantemente prohibido construir en las zonas cercanas a la ciudad capital de Telith.

Esta restricción existe para preservar:

• El desarrollo narrativo de la ciudad.
• La estética del entorno.
• El acceso libre a los jugadores.
• Los eventos organizados por la administración.

## Medidas administrativas

Toda construcción realizada dentro de las zonas restringidas podrá ser:

• Eliminada.
• Modificada.
• Desmantelada.

Por parte de la administración.

Estas acciones podrán ejecutarse sin previo aviso cuando se considere necesario.`
      },
      {
        title: 'Disposición final',
        body: 'Las normas de construcción buscan mantener un equilibrio entre la libertad creativa de los jugadores y el correcto funcionamiento del servidor. Cualquier situación no contemplada expresamente en esta normativa será evaluada por la administración, quien tendrá la decisión final sobre su aplicación e interpretación.'
      }
    ]
  }
];

export const FANDOM = {
  razas: {
    title: 'Razas',
    description: 'El códice de los pueblos de Maledicta: razas del pacto, sub razas y malditos.',
    entries: CHARACTER_CATALOG.archetypes
  },
  clases: {
    title: 'Clases',
    description: 'Disciplinas de combate, magia y devoción presentes en el universo.',
    entries: CHARACTER_CATALOG.classes
  },
  alineaciones: {
    title: 'Alineaciones',
    description: 'Filosofías y posturas morales dentro del mundo.',
    entries: CHARACTER_CATALOG.alignments
  },
  historia: {
    title: 'Historia canon',
    description: 'Cronología y acontecimientos fundamentales de Maledicta.',
    entries: [{
      title: 'Tomo I — El mundo antes de Maledicta',
      body: `Mucho antes de que existiera una bandera capaz de unir a los pueblos, el mundo conoció únicamente la guerra.

Las fronteras de los antiguos territorios estaban marcadas por cicatrices imposibles de borrar. Montañas partidas por terremotos y fuerzas elementales. Bosques consumidos por guerras mágicas. Ciudades reducidas a ruinas. Llanuras convertidas en cementerios donde los espíritus de los caídos permanecían atrapados durante generaciones.

Los pueblos del mundo eran numerosos y sus diferencias parecían imposibles de superar.

Los Celestiales afirmaban haber sido elegidos por fuerzas superiores para proteger y guiar la creación.

Los Elfos defendían que su conexión con la naturaleza, la memoria y los conocimientos ancestrales los convertía en los legítimos guardianes del mundo.

Los Dracónidos sostenían que la sangre de los dragones primordiales corría por sus venas y que su linaje los convertía en herederos de un poder mucho más antiguo que cualquier reino.

Los Enanos habían construido sus civilizaciones bajo las montañas y consideraban que ningún pueblo comprendía mejor que ellos el valor de la resistencia, la construcción y el trabajo de la forja.

Los Cambiapieles, conocidos también como Yokai, mantenían una relación diferente con la naturaleza. Sus cuerpos y espíritus podían adoptar formas sobrenaturales, y muchos pueblos los consideraban impredecibles.

Los Semi-Gigantes dominaban regiones donde pocos podían sobrevivir. Su enorme fuerza y resistencia los convirtió en guerreros temidos y guardianes de territorios remotos.

Los Elementales eran distintos a cualquier otro pueblo. Sus cuerpos y almas estaban vinculados a fuerzas primordiales de la naturaleza. Fuego, agua, tierra, aire y otras manifestaciones elementales formaban parte de su existencia.

Los Serpentinos habitaban regiones hostiles donde la supervivencia exigía paciencia, adaptación y conocimiento del entorno. Sus sentidos y su relación con los venenos los convirtieron en excelentes cazadores y exploradores.

Los Cirrus eran conocidos por una característica que ninguna otra raza compartía: cada individuo poseía dos almas. Dos voluntades coexistiendo dentro de un mismo cuerpo. Para algunos eran una bendición. Para otros, una maldición.

Y lejos de las grandes civilizaciones existían otros pueblos que habían sido apartados de la historia.

Los Dhampiros, descendientes de antiguos linajes vampíricos, sobrevivían ocultos entre las sombras. Su sangre les concedía capacidades que ningún humano común poseía, pero también los condenaba a convivir con un hambre que nunca desaparecía por completo.

Los Licántropos, marcados por una antigua maldición, vivían entre la civilización y la bestia. Algunos aprendieron a dominar su transformación. Otros terminaron completamente consumidos por ella.

Finalmente estaban los Humanos.

Durante mucho tiempo fueron considerados el pueblo más débil.

No poseían la fuerza de los Semi-Gigantes.

No tenían la resistencia natural de los Enanos.

No podían manipular las fuerzas elementales como los Elementales.

No poseían sangre dracónica.

No compartían la percepción ancestral de los Elfos.

No tenían la naturaleza sobrenatural de los Cambiapieles.

No poseían la conexión superior de los Celestiales.

No tenían los sentidos de los Serpentinos.

No compartían la dualidad espiritual de los Cirrus.

Y tampoco poseían las capacidades sobrenaturales de los Dhampiros o Licántropos.

Pero los Humanos tenían algo que las demás razas habían comenzado a olvidar.

Podían adaptarse.

Aprender.

Observar.

Cambiar.

Mientras las demás razas desarrollaban sus dones naturales durante generaciones, los Humanos aprendían de todos ellos.

Estudiaban la metalurgia de los Enanos.

Aprendían las artes de los Elfos.

Observaban las técnicas de los Dracónidos.

Investigaban los secretos de los Elementales.

Estudiaban las transformaciones de los Cambiapieles.

Aprendían de los Celestiales.

Intentaban comprender a los Cirrus.

Incluso investigaban las maldiciones de los Licántropos y la sangre de los Dhampiros.

Aquello que parecía una debilidad terminaría convirtiéndose en la característica que cambiaría la historia del mundo.

Pero antes de que los Humanos descubrieran su verdadero potencial, todas las razas estaban demasiado ocupadas enfrentándose entre sí.

Durante siglos, las guerras se sucedieron una tras otra.

Algunas duraban años.

Otras generaciones enteras.

Las ciudades crecían únicamente para ser destruidas.

Los héroes se convertían en leyendas.

Las leyendas terminaban convertidas en cenizas.

Poco a poco, el odio se convirtió en una herencia.

Los hijos aprendían los nombres de sus enemigos antes incluso de conocer los nombres de sus propios vecinos.

Cada pueblo estaba convencido de que su forma de vivir era la correcta.

Ninguno estaba dispuesto a ceder.

Ninguno aceptaba compartir.

      Y ninguno imaginaba que la verdadera amenaza todavía no había aparecido.`
    }, {
      title: 'Tomo II — Los presagios del Vacío',
      body: `Mientras las distintas razas continuaban enfrentándose por territorios, recursos y antiguos rencores, algo comenzó a despertar más allá de los límites conocidos de la realidad.

En las profundidades del Vacío, allí donde ninguna luz podía alcanzar y donde incluso las fuerzas elementales parecían perder su significado, una presencia comenzó a observar.

Antigua.

Silenciosa.

Hambrienta.

Al principio nadie comprendió lo que estaba ocurriendo.

Los primeros en percibirlo fueron los Elfos.

Sus sabios comenzaron a registrar anomalías en los ciclos naturales. Árboles que enfermaban sin causa. Animales que abandonaban territorios donde habían vivido durante siglos. Lugares donde la magia parecía desaparecer lentamente.

Los Cambiapieles y Yokai fueron los siguientes.

Sus espíritus animales comenzaron a reaccionar ante algo que no podían ver. Algunas criaturas huían de determinados lugares sin explicación. Otras permanecían inmóviles, mirando hacia zonas aparentemente vacías.

Los Celestiales también comenzaron a recibir señales.

Las estrellas parecían apagarse durante breves instantes.

Algunas constelaciones desaparecían de los cielos para regresar horas después.

Sus sacerdotes y videntes comenzaron a hablar de una oscuridad que no pertenecía ni al mundo mortal ni a ninguna fuerza celestial conocida.

Los Dracónidos sintieron algo diferente.

La sangre ancestral que corría por sus venas reaccionaba ante una presencia desconocida.

Los dragones más antiguos dejaron de dormir tranquilamente.

Algunos abandonaron sus guaridas.

Otros comenzaron a vigilar el cielo durante noches enteras.

Los Elementales fueron quizás los que recibieron la advertencia más clara.

Las fuerzas primordiales comenzaron a comportarse de manera irregular.

El fuego ardía sin combustible.

Los ríos cambiaban de dirección.

La tierra temblaba sin que existieran terremotos.

El viento soplaba desde lugares donde no había ninguna corriente atmosférica.

Era como si los propios elementos estuvieran intentando escapar de algo.

Los Enanos descubrieron señales bajo las montañas.

En túneles donde jamás había existido actividad sísmica comenzaron a aparecer grietas.

Algunas conducían hacia profundidades que no figuraban en ningún mapa.

Los exploradores que descendían por ellas regresaban hablando de sonidos provenientes de lugares donde no debería existir vida.

Los Serpentinos percibieron las anomalías incluso antes de comprenderlas.

Sus sentidos detectaban vibraciones bajo la tierra.

No eran pasos.

No eran movimientos de criaturas.

Era algo mucho más grande.

Algo que parecía moverse lentamente debajo del mundo.

Los Semi-Gigantes comenzaron a encontrar animales muertos en territorios donde no existían depredadores capaces de cazarlos.

No tenían heridas visibles.

Simplemente estaban vacíos.

Como si algo hubiese tomado aquello que los mantenía vivos.

Los Cirrus comenzaron a experimentar el fenómeno de una forma completamente distinta.

Sus dos almas podían percibir cosas que una sola mente jamás habría detectado.

En algunos individuos, ambas almas comenzaron a escuchar el mismo susurro.

Una voz sin palabras.

Una presencia sin rostro.

Algunos afirmaban que la voz provenía del futuro.

Otros aseguraban que venía de debajo de la tierra.

Y algunos sostenían que provenía de un lugar situado fuera del mundo.

Los Dhampiros también descubrieron que algo estaba cambiando.

La sangre que consumían comenzó a perder parte de su fuerza.

Algunas criaturas que normalmente podían alimentar su naturaleza vampírica apenas les proporcionaban energía.

Los antiguos linajes vampíricos comenzaron a sospechar que la esencia vital del mundo estaba desapareciendo.

Los Licántropos recibieron una advertencia todavía más brutal.

Las bestias que habitaban dentro de ellos comenzaron a comportarse de manera extraña.

Durante las noches más oscuras, algunos licántropos podían sentir una presencia observándolos desde más allá de los bosques.

La bestia interior reconocía aquel olor.

Pero no sabía nombrarlo.

No era presa.

No era depredador.

Era algo completamente diferente.

Los primeros en comprender que todos aquellos acontecimientos estaban relacionados fueron los antiguos sabios de distintas razas.

Durante años compararon sus descubrimientos.

Las conclusiones fueron aterradoras.

El mundo estaba enfermando.

Las cosechas comenzaron a marchitarse sin explicación.

Los espíritus dejaron de responder a determinadas plegarias.

Las corrientes mágicas se volvieron inestables.

Los portales comenzaron a colapsar.

Los elementos perdieron equilibrio.

La vida animal comenzó a comportarse de manera antinatural.

Y entonces aparecieron las visiones.

Los sabios élficos vieron un océano de oscuridad devorando el cielo.

Los Celestiales contemplaron estrellas extinguiéndose una tras otra.

Los Dracónidos vieron montañas cubiertas por una sombra que ninguna llama podía destruir.

Los Elementales percibieron sus propios elementos siendo consumidos.

Los Cambiapieles vieron espíritus animales huyendo de algo que no podía ser visto.

Los Cirrus escucharon la misma advertencia a través de sus dos almas.

Los Enanos soñaron con sus montañas abiertas desde el interior.

Los Serpentinos sintieron algo desplazándose bajo la tierra.

Los Semi-Gigantes vieron ejércitos enteros caer sin que ningún enemigo estuviera presente.

Los Dhampiros contemplaron océanos de sangre completamente secos.

Los Licántropos escucharon a sus propias bestias aullar de miedo.

Y todos tuvieron la misma visión.

Las distintas razas, que durante siglos se habían considerado enemigas, aparecían juntas bajo una misma sombra.

No como conquistadores.

No como vencedores.

Sino como supervivientes.

Muchos ignoraron aquellas advertencias.

Otros las utilizaron para alimentar el miedo y justificar nuevas guerras.

Algunos líderes incluso acusaron a las demás razas de haber provocado el fenómeno.

Pero los presagios continuaron.

Hasta que ocurrió el acontecimiento que cambiaría la historia para siempre.

Una grieta apareció en el cielo.

No sobre un reino.

No sobre una ciudad.

Sino en el corazón mismo del continente.

Durante siete días y siete noches, una tormenta de energía desconocida cubrió los cielos.

Rayos de luz negra descendieron sobre la tierra.

Las sombras comenzaron a moverse sin necesidad de cuerpos.

Y de las grietas de la realidad comenzaron a surgir criaturas imposibles.

Seres sin alma.

Sin nombre.

Sin compasión.

Los sobrevivientes encontrarían un nombre para ellos.

Los Vacíos.

Y por primera vez en la historia, todas las razas comprendieron una verdad aterradora.

Si continuaban luchando entre ellas, no quedaría nadie para reclamar la victoria.

      Porque el mundo entero estaba a punto de desaparecer.`
    }, {
      title: 'Tomo III — El cataclismo de las almas',
      body: `La aparición de Los Vacíos no fue el verdadero comienzo de la destrucción.

Fue solamente la primera señal visible de un problema mucho más antiguo.

Mientras los ejércitos de las distintas razas luchaban contra aquellas criaturas, los sabios comenzaron a descubrir algo todavía más aterrador.

Los cuerpos podían morir.

Las ciudades podían ser destruidas.

Los territorios podían desaparecer.

Pero aquello que realmente estaba siendo destruido era mucho más profundo.

Las almas.

Los primeros síntomas aparecieron entre los muertos.

Algunas almas dejaron de regresar al ciclo natural.

Otras desaparecieron inmediatamente después de la muerte.

En algunos lugares, los cadáveres permanecían intactos durante días, pero nadie podía sentir la presencia espiritual que normalmente acompañaba a los fallecidos.

Los Elfos fueron los primeros en llamar al fenómeno La Marchitez.

Los Celestiales lo llamaron La Ruptura.

Los Elementales comenzaron a referirse a él como El Desequilibrio.

Los Dracónidos lo llamaron El Agotamiento.

Los Enanos simplemente lo describieron como La Muerte del Mundo.

Los Cambiapieles y Yokai aseguraban que los espíritus estaban abandonando la tierra.

Los Cirrus afirmaban que podían sentir cómo las almas estaban siendo arrancadas del ciclo.

Los Serpentinos detectaban una ausencia bajo la tierra que cada día parecía extenderse más.

Los Semi-Gigantes observaban cómo criaturas enteras desaparecían sin dejar rastro espiritual.

Incluso los Dhampiros comenzaron a sufrir las consecuencias.

La sangre ya no contenía la misma energía vital.

Alimentarse dejó de ser suficiente.

Y los Licántropos descubrieron que su propia maldición comenzaba a debilitarse en determinadas regiones.

Por primera vez, todas las razas estaban experimentando el mismo problema.

Pero todavía no comprendían su origen.

Los grandes oráculos comenzaron entonces una investigación conjunta.

Durante generaciones, las seis grandes corrientes espirituales habían sostenido el equilibrio del mundo.

La energía celestial.

La esencia feérica y natural.

La sangre dracónica.

La fuerza de la tierra y la forja.

Los espíritus y las transformaciones sobrenaturales.

Y las fuerzas primordiales que habitaban dentro de los Elementales.

Con el paso de los siglos, aquellas energías habían sido utilizadas cada vez con mayor intensidad.

La magia había crecido.

Las civilizaciones habían prosperado.

Las guerras se habían vuelto más poderosas.

Los rituales habían aumentado.

Los portales habían sido abiertos.

Las transformaciones habían sido perfeccionadas.

Los grandes hechizos habían comenzado a consumir cantidades de energía espiritual que generaciones anteriores jamás habrían imaginado posibles.

El mundo había estado utilizando sus propias almas para alimentar su progreso.

Y ahora estaba pagando el precio.

Los sabios descubrieron que cada generación nacía con una cantidad ligeramente menor de energía espiritual.

Al principio la diferencia era insignificante.

Después comenzó a acumularse.

Finalmente se convirtió en una crisis.

Los nacimientos disminuyeron.

Los niños nacían con vínculos espirituales más débiles.

Las criaturas mágicas comenzaron a desaparecer.

Los espíritus naturales dejaron de responder.

Las almas de los muertos comenzaron a perderse.

Y cuanto más intentaban las razas utilizar su poder para combatir la crisis, más rápido empeoraba.

Era un círculo imposible de romper.

Utilizaban magia para salvar el mundo.

La magia consumía la esencia del mundo.

Y esa pérdida debilitaba todavía más el mundo.

Entonces los oráculos descubrieron algo que cambiaría para siempre la percepción de los Humanos.

Los Humanos no sufrían el mismo problema.

Sus almas eran diferentes.

No porque fueran más poderosas.

No porque fueran superiores.

Sino porque eran adaptables.

Mientras las demás razas poseían una conexión espiritual definida, la esencia humana permanecía abierta.

Un alma humana podía aprender.

Podía resonar.

Podía establecer vínculos diferentes.

Podía absorber conocimientos y experiencias de otras culturas sin perder completamente su identidad.

Los sabios comenzaron a estudiar aquella anomalía.

Y encontraron algo todavía más antiguo.

Los Humanos no eran una creación independiente.

Miles de años atrás, antes de que las grandes razas existieran como eran conocidas, había existido una humanidad primordial.

Con el paso de las eras, distintas corrientes espirituales habían alterado a grupos de aquella humanidad.

Algunas desarrollaron una conexión celestial.

Otras desarrollaron sangre dracónica.

Algunas establecieron vínculos profundos con la naturaleza.

Otras desarrollaron capacidades elementales.

Algunas despertaron espíritus sobrenaturales.

Y otras evolucionaron hacia cuerpos capaces de soportar condiciones extremas.

Con el paso de los milenios, aquellas diferencias se hicieron tan grandes que los pueblos olvidaron su origen común.

Los Humanos, sin embargo, conservaron algo que las demás razas habían perdido.

La capacidad de resonar con diferentes esencias.

Aquello que durante siglos había sido considerado una debilidad comenzó a parecer una posible solución.

Pero existía un problema.

La humanidad no podía simplemente transformarse en otra raza.

La esencia de cada individuo debía ser preparada.

Estudiada.

Vinculada.

Y finalmente integrada con una nueva corriente espiritual.

La teoría era peligrosa.

Pero también era la primera esperanza que las razas habían encontrado en generaciones.

Si las almas humanas podían establecer vínculos con las distintas esencias sin destruirse en el proceso, quizás podían ayudar a restaurar el equilibrio.

Quizás podían convertirse en un puente entre los pueblos.

Quizás podían ayudar a reparar aquello que las antiguas guerras habían destruido.

Fue entonces cuando apareció una mujer que cambiaría para siempre la historia del continente.

Su nombre era Borghild.

Y todavía no era una reina.

Ni una guerrera.

Ni una noble.

Era simplemente una humana que había comprendido algo que los grandes gobernantes se habían negado a aceptar.

Las razas no sobrevivirían separadas.

Tendrían que aprender a compartir el mundo.

Y para lograrlo, necesitarían algo que nunca habían intentado antes.

      Un pacto.`
    }, {
      title: 'Tomo IV — El surgimiento de Borghild',
      body: `Borghild nació lejos de los grandes palacios y de las antiguas capitales.

Era humana.

Hija de una pequeña comunidad costera, creció en un lugar donde las diferencias entre razas no eran una cuestión de tratados ni de discursos políticos.

Eran parte de la vida cotidiana.

En los puertos podía encontrarse a un Enano comerciando metales, a un Elfo intercambiando conocimientos, a un Serpentino vendiendo productos provenientes de tierras lejanas o a un Cambiapieles ocultando cuidadosamente sus rasgos sobrenaturales.

Borghild creció observando a todos ellos.

Desde joven demostró una característica poco común.

Escuchaba.

Mientras otros discutían para demostrar que tenían razón, ella intentaba comprender por qué pensaban de aquella manera.

Mientras los gobernantes hablaban de fronteras, ella hablaba con las personas que vivían dentro de ellas.

Mientras los sacerdotes discutían sobre las distintas fuerzas espirituales, ella preguntaba qué ocurría con aquellos que no pertenecían a ninguna de ellas.

Con el tiempo comenzó a viajar.

Recorrió territorios élficos.

Descendió a ciudades construidas por los Enanos.

Visitó fortalezas dracónidas.

Estudió las comunidades de los Elementales.

Conoció las tradiciones de los Cambiapieles y Yokai.

Entró en territorios controlados por los Semi-Gigantes.

Aprendió las costumbres de los Serpentinos.

Conversó con miembros de comunidades Cirrus y descubrió cómo dos almas podían compartir una misma existencia.

También conoció las historias que nadie quería contar sobre los Dhampiros y los Licántropos.

Durante sus viajes comprendió algo que los grandes gobernantes no habían conseguido ver.

Todas las razas tenían miedo.

Los Enanos temían perder sus montañas.

Los Elfos temían que el conocimiento desapareciera.

Los Dracónidos temían que su linaje ancestral llegara a su fin.

Los Elementales temían que las fuerzas primordiales se extinguieran.

Los Cambiapieles temían perder su conexión con los espíritus.

Los Celestiales temían que las fuerzas superiores abandonaran el mundo.

Los Semi-Gigantes temían que sus territorios fueran destruidos.

Los Serpentinos temían quedar atrapados en un mundo incapaz de sostener la vida.

Los Cirrus temían que sus dos almas terminaran separándose.

Los Dhampiros temían que su sangre dejara de sostenerlos.

Los Licántropos temían que la maldición terminara consumiendo lo poco que quedaba de su humanidad.

Y los Humanos temían prácticamente todo.

Porque eran quienes menos protección natural poseían.

Pero Borghild descubrió que aquel miedo también podía convertirse en algo diferente.

Podía convertirse en voluntad.

Durante años estudió los antiguos registros encontrados por los sabios.

Comparó las tradiciones de cada pueblo.

Analizó las distintas formas en que cada raza utilizaba su energía espiritual.

Y finalmente llegó a una conclusión.

Los Humanos no necesitaban convertirse en otra raza.

Necesitaban aprender a establecer vínculos con las esencias que habían dado forma al mundo.

Su alma podía funcionar como un puente.

Un humano podía resonar con una esencia celestial.

Podía despertar una conexión dracónica.

Podía vincularse con las fuerzas elementales.

Podía desarrollar una relación profunda con la naturaleza.

Podía despertar una herencia espiritual relacionada con los Cambiapieles.

Podía incluso establecer vínculos con otras corrientes que habían permanecido ocultas durante siglos.

Pero aquello debía hacerse de manera voluntaria.

Borghild rechazó desde el principio cualquier propuesta que implicara esclavizar a los Humanos o utilizar sus almas como simples recursos.

La solución no podía convertirse en otra forma de guerra.

Tenía que ser un pacto.

Un acuerdo entre pueblos.

Un sistema donde cada persona pudiera decidir qué camino seguir.

Por ello comenzó a reunir información.

Estudió antiguas ceremonias.

Consultó a sacerdotes.

Habló con sabios.

Visitó templos.

Entró en bibliotecas prohibidas.

Incluso buscó respuestas en lugares donde ninguna persona sensata habría entrado.

Durante esos años descubrió algo todavía más inquietante.

La Marchitez no podía detenerse destruyendo a Los Vacíos.

Los Vacíos eran una consecuencia.

El problema era mucho más profundo.

El equilibrio espiritual del mundo estaba roto.

Y si las razas continuaban consumiendo las mismas energías de la misma manera, eventualmente no quedaría nada que proteger.

Borghild comprendió entonces que no bastaba con detener la guerra.

Había que cambiar la relación entre las razas y las almas.

Necesitaban un lugar donde las diferentes esencias pudieran coexistir.

Un territorio neutral.

Un reino que no perteneciera a ninguna raza.

Un lugar donde los Humanos pudieran establecer vínculos con las distintas corrientes espirituales sin convertirse en propiedad de ninguna de ellas.

Ese reino todavía no existía.

Pero Borghild ya tenía un nombre para él.

Maledicta.

Y para fundarlo necesitaría convencer a aquellos que durante siglos habían considerado imposible cualquier forma de unidad.

Los líderes de las grandes razas.

Los guardianes de las antiguas esencias.

Y aquellos pueblos que habían sido expulsados de la historia.

Borghild tendría que conseguir que todos aceptaran algo que parecía contrario a todo lo que habían aprendido desde su nacimiento.

Que el futuro del mundo no podía pertenecer a una sola raza.

      Tenía que pertenecer a todas.`
    }, {
      title: 'Tomo V — La verdad del alma humana',
      body: `Los descubrimientos de Borghild comenzaron con una pregunta sencilla.

¿Por qué los Humanos podían aprender de todas las demás razas?

Al principio, los sabios pensaron que se trataba simplemente de una característica cultural.

Los Humanos viajaban más.

Comerciaban con distintos pueblos.

Aprendían diferentes idiomas.

Adoptaban técnicas extranjeras.

Pero Borghild descubrió que aquello no explicaba completamente el fenómeno.

Existía algo dentro del alma humana.

Algo mucho más antiguo.

Durante años, Borghild estudió los registros anteriores a las primeras grandes civilizaciones. Muchos habían sido destruidos durante las guerras, pero algunos sobrevivieron ocultos en templos, fortalezas, bibliotecas subterráneas y santuarios olvidados.

Los registros hablaban de una época en la que las razas actuales todavía no existían.

Existía un único pueblo humano.

Una humanidad primordial.

Aquellos humanos poseían una conexión espiritual mucho más abierta que la de las generaciones posteriores.

Con el paso de los milenios, diferentes fuerzas comenzaron a influir sobre ellos.

La energía celestial transformó a algunos.

Las fuerzas elementales alteraron a otros.

La sangre dracónica despertó en determinados linajes.

La conexión con la naturaleza cambió a otros grupos.

Los espíritus sobrenaturales comenzaron a vincularse con determinados individuos.

Las condiciones extremas de ciertas regiones transformaron a otros pueblos.

Con el tiempo, aquellas diferencias se hicieron hereditarias.

Las comunidades comenzaron a separarse.

Los cuerpos cambiaron.

Las culturas evolucionaron.

Las capacidades espirituales se hicieron más especializadas.

Y finalmente surgieron las distintas razas.

Los Celestiales.

Los Elfos.

Los Dracónidos.

Los Elementales.

Los Cambiapieles y Yokai.

Los Enanos.

Los Semi-Gigantes.

Los Serpentinos.

Los Cirrus.

Y muchas otras ramas que con el tiempo desarrollarían sus propias identidades.

Incluso los linajes malditos de los Dhampiros y los Licántropos podían rastrear sus orígenes hasta aquella humanidad ancestral, aunque sus transformaciones hubieran seguido caminos completamente diferentes.

La historia había convertido aquellas ramas en pueblos separados.

Pero en su origen existía una misma raíz.

Los Humanos.

Borghild comprendió entonces la verdadera naturaleza de su pueblo.

La humanidad no era una raza incompleta.

Era una raza adaptable.

Su alma no estaba completamente vinculada a una única esencia.

Permanecía abierta.

Eso explicaba por qué los Humanos podían aprender de otras culturas con tanta facilidad.

Pero también explicaba algo mucho más importante.

Un alma humana podía establecer una conexión espiritual con otras esencias sin abandonar completamente su naturaleza original.

No significaba que cualquier humano pudiera convertirse inmediatamente en otra raza.

La transformación requería tiempo.

Disciplina.

Preparación.

Y, sobre todo, voluntad.

La esencia humana debía entrar primero en contacto con una nueva corriente espiritual.

Después debía comenzar una lenta integración.

Si el proceso se realizaba incorrectamente, el alma podía sufrir daños irreversibles.

Por eso Borghild comprendió que la transformación debía desarrollarse mediante etapas.

La primera sería la Resonancia.

El alma humana entraría en contacto con una esencia.

Todavía no existiría una transformación física significativa.

El individuo seguiría siendo completamente humano.

Pero comenzaría a sentir cambios.

Sueños extraños.

Nuevos instintos.

Atracción hacia determinados lugares.

Cambios en la percepción.

Sensaciones que no podía explicar.

La segunda etapa sería la Vinculación.

La esencia elegida comenzaría a fusionarse lentamente con el alma.

Los primeros cambios físicos o mágicos podrían aparecer.

Un individuo vinculado con la esencia dracónica podría desarrollar pequeñas escamas.

Alguien conectado con una esencia celestial podría comenzar a percibir señales provenientes del cielo.

Un futuro Cambiapieles podría comenzar a sentir la presencia de su espíritu animal.

Un individuo conectado con una esencia elemental podría manifestar pequeñas alteraciones relacionadas con su elemento.

La tercera etapa sería el Despertar.

La nueva esencia alcanzaría suficiente estabilidad para modificar de manera evidente al individuo.

Su cuerpo, sus capacidades y su percepción comenzarían a reflejar la naturaleza elegida.

El individuo sería reconocido oficialmente como miembro de una Casa.

Pero todavía conservaría una parte importante de su identidad humana.

Finalmente llegaría la Ascensión.

La esencia ancestral alcanzaría su máximo desarrollo.

El individuo despertaría completamente aquello que había permanecido dormido dentro de su alma.

No dejaría de haber sido humano.

Había despertado una herencia que siempre había existido en la humanidad.

Esta revelación cambió completamente la propuesta de Borghild.

Maledicta ya no sería simplemente un refugio.

Sería un lugar donde los Humanos podrían descubrir cuál de las antiguas esencias respondía a su alma.

Pero existía una condición fundamental.

Nadie podía ser obligado.

La elección debía pertenecer al individuo.

Ninguna Casa tendría derecho a reclamar un alma humana.

Ningún gobernante podría decidir por otra persona.

Ninguna raza podría considerar a los Humanos como recursos.

La transformación tendría que comenzar con una decisión.

Una elección consciente.

Un pacto.

Y para proteger esa elección, Borghild necesitaría crear algo que todavía no existía.

      Las Casas de Maledicta.`
    }, {
      title: 'Tomo VI — El gran pacto de Maledicta',
      body: `Borghild sabía que descubrir la verdad no era suficiente.

El mundo no cambiaría simplemente porque una humana hubiera encontrado antiguos registros.

Necesitaba convencer a quienes habían pasado generaciones enteras luchando entre sí.

Por eso comenzó la tarea más peligrosa de su vida.

Reunir a los gobernantes de los distintos pueblos.

Su primer viaje la llevó hasta las ciudades de los Enanos.

Allí explicó que la crisis espiritual no podía solucionarse mediante la guerra.

Los Enanos escucharon.

Pero no confiaron.

Durante generaciones habían defendido sus montañas de invasores y enemigos.

No estaban dispuestos a entregar sus conocimientos a un reino que todavía no existía.

Borghild no les pidió que entregaran nada.

Les ofreció un lugar donde sus conocimientos pudieran sobrevivir.

Un territorio donde la forja, la construcción y la resistencia de los Enanos pudieran convertirse en parte de un nuevo futuro.

Después viajó hacia los territorios Élficos.

Los Elfos exigieron pruebas.

Borghild presentó los registros antiguos.

Mostró las anomalías de la naturaleza.

Y explicó que la Marchitez no respetaba fronteras.

Los bosques no podían protegerse si el mundo entero estaba muriendo.

Los sabios Élficos aceptaron continuar las conversaciones.

Los Dracónidos fueron mucho más difíciles de convencer.

Consideraban que su sangre provenía de los primeros guardianes del mundo.

No aceptaban fácilmente la idea de compartir sus conocimientos con otros pueblos.

Borghild les hizo una pregunta.

Si el mundo desaparecía, ¿de qué serviría conservar el linaje?

Los Dracónidos no respondieron.

Pero aceptaron escuchar.

Los Elementales tampoco confiaban en los Humanos.

Sus líderes temían que cualquier alianza pudiera utilizar sus fuerzas primordiales como armas.

Borghild estableció una condición.

Ninguna esencia podría ser utilizada sin consentimiento.

Ningún pueblo tendría derecho a controlar las fuerzas de otro.

Los Cambiapieles y Yokai exigieron todavía más.

No querían templos.

No querían fronteras.

Querían libertad.

Borghild aceptó.

El nuevo reino no obligaría a nadie a abandonar sus tradiciones.

Los Semi-Gigantes exigieron territorios donde sus comunidades pudieran vivir sin ser tratados como simples guerreros.

Los Serpentinos pidieron autonomía sobre sus regiones.

Los Cirrus exigieron reconocimiento de sus dos almas como parte de una misma identidad.

Cada pueblo presentó sus condiciones.

Cada uno defendía sus propios intereses.

Y Borghild comprendió que aquella era precisamente la razón por la que el pacto podía funcionar.

No necesitaban convertirse en iguales.

Necesitaban aceptar sus diferencias.

Pero todavía quedaban dos pueblos que prácticamente nadie quería mencionar.

Los Dhampiros.

Y los Licántropos.

Durante generaciones habían sido perseguidos por las demás razas.

Muchos gobernantes consideraban que sus maldiciones los convertían en una amenaza.

Borghild no aceptó aquella conclusión.

Los buscó.

Los encontró lejos de las grandes ciudades.

Y les ofreció algo que nadie les había ofrecido durante siglos.

Un lugar dentro del nuevo orden.

No como prisioneros.

No como monstruos.

No como herramientas.

Como pueblos.

Los Dhampiros aceptaron escuchar.

Los Licántropos también.

Pero ambos dejaron claro que no olvidarían el pasado.

Borghild tampoco les pidió que lo olvidaran.

Finalmente, representantes de los distintos pueblos se reunieron en un territorio neutral.

Allí se firmó el acuerdo que cambiaría la historia.

El Pacto de las Seis Esencias.

El nombre hacía referencia a las seis grandes corrientes espirituales que habían dado forma al mundo conocido.

Pero el pacto no pertenecía exclusivamente a seis pueblos.

Era un acuerdo destinado a proteger el equilibrio entre todas las razas.

El nuevo reino recibiría un nombre.

Maledicta.

Un territorio neutral.

Un lugar donde los Humanos podrían llegar voluntariamente para descubrir la esencia con la que su alma resonaba.

Los Humanos no serían esclavos.

No serían sacrificios.

No serían propiedad de ninguna Casa.

Serían participantes del pacto.

Cada individuo tendría derecho a permanecer humano.

Podría vivir en Maledicta sin elegir ninguna esencia.

Podría abandonar el reino.

Podría rechazar una Casa.

Podría cambiar su camino mientras el proceso espiritual todavía lo permitiera.

La transformación sería voluntaria.

Pero aquellos que decidieran comenzar el proceso tendrían que aceptar una condición.

Deberían entregar una parte de su alma al Pacto.

Ese acto recibiría el nombre de Ofrenda del Primer Vínculo.

La Ofrenda no destruiría el alma humana.

La conectaría con el sistema espiritual de Maledicta.

A partir de ese momento, la transformación comenzaría.

Las Casas serían las encargadas de guiar a los iniciados.

Cada una protegería una esencia.

Cada una desarrollaría sus propios métodos.

Y todas responderían ante la Corona.

Finalmente, los representantes de los pueblos reconocieron a Borghild como soberana.

No porque perteneciera a la raza más poderosa.

No porque tuviera el ejército más grande.

Sino porque había sido la única capaz de sentar a todos en la misma mesa.

Borghild fue coronada como la Primera Reina de Maledicta.

Y ante todos los presentes pronunció el principio que definiría el nuevo reino:

Ninguna raza gobernaría sobre las demás.

Ninguna esencia tendría derecho a reclamar un alma.

Y ningún humano sería obligado a convertirse en algo que no hubiera elegido ser.

El mundo acababa de conocer una nueva nación.

Pero nadie comprendía todavía el verdadero precio del pacto.

Porque la Marchitez no había desaparecido.

      Solo había sido contenida.`
    }, {
      title: 'Tomo VII — La ofrenda del Primer Vínculo y la transformación',
      body: `La creación de Maledicta estableció una nueva posibilidad para la humanidad.

Pero también creó un proceso que debía ser comprendido.

Un humano no podía convertirse en otra raza de un día para otro.

La transformación no era una enfermedad.

No era una maldición.

Tampoco era una simple alteración física.

Era una transformación espiritual.

Cada humano que llegaba a Maledicta conservaba su identidad.

Su cuerpo.

Sus recuerdos.

Sus emociones.

Su voluntad.

Pero dentro de su alma existían posibilidades que todavía no habían despertado.

Los Custodios del Pacto fueron creados para estudiar esas posibilidades.

Su primera tarea consistía en examinar al individuo.

No buscaban únicamente sus habilidades.

Observaban sus sueños.

Sus instintos.

Sus deseos.

Sus recuerdos.

Sus emociones dominantes.

La manera en que reaccionaba ante diferentes fuerzas.

La forma en que su alma respondía ante las distintas esencias.

Aquello permitía determinar qué camino podía resultar compatible con su naturaleza.

Pero la decisión final siempre pertenecía al humano.

Ningún Custodio podía elegir por él.

Ninguna Casa podía reclamarlo.

El individuo podía aceptar la afinidad que los Custodios habían descubierto.

Podía rechazarla.

O podía decidir permanecer completamente humano.

Aquellos que aceptaban comenzar la transformación realizaban la ceremonia conocida como la Ofrenda del Primer Vínculo.

Durante la ceremonia, el humano entregaba una pequeña parte de su esencia al Pacto.

No era una mutilación del alma.

No significaba perder recuerdos.

No significaba abandonar la humanidad.

Era la creación de un vínculo.

A partir de ese momento, la esencia elegida comenzaba a interactuar con el alma humana.

Y la transformación podía comenzar.

PRIMERA ETAPA — RESONANCIA

La primera etapa era conocida como Resonancia.

Durante este período, la transformación era prácticamente invisible.

El individuo continuaba siendo completamente humano.

Sin embargo, comenzaban a aparecer pequeñas señales.

Un humano vinculado a una esencia dracónica podía comenzar a sentir calor en el pecho.

Uno conectado con una esencia elemental podía percibir cambios en su elemento con mayor facilidad.

Un futuro Celestial podía experimentar sueños relacionados con estrellas o recibir sensaciones difíciles de explicar.

Un Cambiapieles podía comenzar a sentir la presencia de un espíritu animal.

Un Elfo podía experimentar una conexión más profunda con determinados lugares naturales.

Un Enano podía sentir una afinidad particular hacia las montañas y los metales.

Un Serpentino podía percibir vibraciones que antes ignoraba.

Cada individuo experimentaba la Resonancia de una manera diferente.

Algunos apenas notaban cambios.

Otros comenzaban a experimentar transformaciones desde los primeros días.

Durante esta etapa, todavía era posible abandonar el proceso sin completar la transformación.

SEGUNDA ETAPA — VINCULACIÓN

Si el individuo decidía continuar, comenzaba la segunda etapa.

La Vinculación.

La esencia elegida empezaba a fusionarse progresivamente con el alma humana.

Los cambios comenzaban a manifestarse físicamente.

Un futuro Dracónido podía desarrollar pequeñas escamas.

Un futuro Celestial podía manifestar una luminosidad sobrenatural.

Un Elemental podía alterar parcialmente su cuerpo según su afinidad.

Un Cambiapieles podía desarrollar rasgos relacionados con su espíritu animal.

Un Semi-Gigante podía comenzar a desarrollar mayor masa y resistencia.

Un Serpentino podía experimentar cambios en sus sentidos.

Un Cirrus podía comenzar a percibir con mayor claridad a su segunda alma.

Los cambios no eran idénticos para todos.

La esencia respondía a la personalidad del individuo.

Dos personas pertenecientes a una misma Casa podían experimentar transformaciones completamente diferentes.

Por eso los Custodios consideraban que la transformación era tanto espiritual como individual.

TERCERA ETAPA — DESPERTAR

La tercera etapa era conocida como Despertar.

En este momento, la esencia había alcanzado suficiente estabilidad dentro del alma.

La transformación física y espiritual se volvía evidente.

El individuo comenzaba a desarrollar capacidades propias de la esencia que había elegido.

Ya no era simplemente un humano conectado a una esencia.

Había comenzado a convertirse en algo nuevo.

Durante esta etapa, la persona era reconocida oficialmente por su Casa.

Recibía entrenamiento.

Aprendía a controlar sus nuevas capacidades.

Y comenzaba a comprender las responsabilidades que implicaba formar parte del Pacto.

Sin embargo, todavía conservaba una conexión profunda con su origen humano.

La humanidad no desaparecía.

Se integraba.

CUARTA ETAPA — ASCENSIÓN

La última etapa era conocida como Ascensión.

Era el punto máximo de la transformación.

La esencia ancestral alcanzaba su plena expresión.

El individuo se convertía en un verdadero representante de su linaje.

Su cuerpo podía cambiar de manera permanente.

Sus capacidades espirituales alcanzaban niveles que un humano común no podía conseguir.

Y su conexión con la Casa se volvía completa.

Pero la Ascensión no significaba que el individuo hubiera dejado de ser humano.

Al contrario.

Para los Custodios, aquello demostraba la verdadera naturaleza de la humanidad.

Los Humanos nunca habían sido una raza incompleta.

Habían sido una raza capaz de contener múltiples posibilidades.

La transformación simplemente despertaba una de ellas.

Por eso, en Maledicta, convertirse en otra raza no significaba abandonar la humanidad.

Significaba descubrir una parte de ella que había permanecido dormida durante generaciones.

Sin embargo, existía una razón por la cual Borghild había impuesto límites estrictos al proceso.

El Pacto necesitaba equilibrio.

Si demasiadas almas comenzaban a alimentar una misma esencia, esa esencia podía crecer más allá de lo permitido.

Y si una sola corriente espiritual llegaba a dominar a las demás, el equilibrio que mantenía contenido a la Marchitez podía romperse.

Borghild sabía esto.

Los Custodios más antiguos también lo sabían.

Pero la mayoría de los habitantes de Maledicta jamás conocerían la verdad.

Porque detrás del sistema de Casas, detrás de las ceremonias y detrás de la transformación existía un secreto que la Primera Reina había decidido ocultar.

La Marchitez no había sido destruida.

Solo estaba siendo alimentada.

      Y cada alma vinculada al Pacto formaba parte de ese equilibrio.`
    }, {
      title: 'Tomo VIII — Las Casas de Maledicta',
      body: `Cuando Borghild estableció el Pacto de las Seis Esencias, comprendió que una simple ceremonia no sería suficiente para mantener unido al nuevo reino.

Los Humanos necesitaban orientación.

Las distintas esencias necesitaban guardianes.

Y cada individuo que decidiera iniciar su transformación necesitaba un lugar al cual pertenecer.

Así nacieron las Casas de Maledicta.

Las Casas no eran simples familias.

Eran instituciones.

Cada una representaba una determinada tradición espiritual y protegía los conocimientos relacionados con una esencia.

Su función era enseñar, proteger y guiar a quienes decidieran recorrer el camino de la transformación.

Sin embargo, ninguna Casa podía reclamar un humano.

Ese principio fue establecido por Borghild desde el nacimiento de Maledicta.

La elección pertenecía siempre al individuo.

Las Casas podían enseñar.

Podían orientar.

Podían presentar sus tradiciones.

Pero no podían obligar.

Cada Casa desarrolló su propia identidad.

Sus propios rituales.

Sus propios maestros.

Y sus propios métodos para ayudar a los iniciados a controlar sus nuevas capacidades.

Con el tiempo, algunas Casas se convirtieron en centros de conocimiento.

Otras en academias de combate.

Algunas protegían templos.

Otras controlaban territorios enteros.

Pero todas respondían ante la Corona.

LA CASA CELESTIAL

Los Celestiales consideraban que el alma humana podía contener una conexión con fuerzas superiores.

Su Casa se convirtió en un lugar de estudio espiritual, disciplina y protección.

Los iniciados aprendían a controlar la energía celestial y a utilizarla para proteger a otros.

Aquellos que alcanzaban niveles superiores podían manifestar alas de luz o desarrollar formas más complejas de conexión con las fuerzas superiores.

Sin embargo, los Celestiales no consideraban que todo aquel que siguiera su camino estuviera destinado a convertirse en un ser perfecto.

La esencia celestial respondía también a las decisiones del individuo.

Algunos desarrollaban una naturaleza luminosa.

Otros manifestaban aspectos más oscuros.

Borghild permitió ambas posibilidades.

La Casa debía enseñar a controlar la esencia.

No decidir qué debía ser la persona.

LA CASA ÉLFICA

Los Elfos dedicaron su Casa al conocimiento, la percepción y la conexión con la naturaleza.

Sus maestros enseñaban a los iniciados a escuchar aquello que otros no podían percibir.

Los sonidos más pequeños.

Los cambios del viento.

Las alteraciones de la vegetación.

Las huellas dejadas por criaturas.

Los ecos de acontecimientos antiguos.

Los iniciados también aprendían a preservar conocimientos y memorias.

La Casa Élfica consideraba que olvidar el pasado era una de las mayores amenazas para cualquier civilización.

Por eso sus bibliotecas se convirtieron en algunos de los lugares más importantes de Maledicta.

LA CASA DRACÓNIDA

La Casa Dracónida protegía los conocimientos relacionados con la sangre ancestral.

Sus maestros enseñaban disciplina, resistencia y control del poder elemental.

Los iniciados aprendían a soportar la transformación de su cuerpo y a controlar las capacidades que despertaban dentro de ellos.

Las escamas.

Los cuernos.

La resistencia.

Y finalmente el Aliento Ancestral.

Los miembros más avanzados podían desarrollar una conexión mucho más profunda con su linaje dracónico.

La Casa consideraba que el poder sin control era simplemente otra forma de debilidad.

LA CASA ELEMENTAL

Los Elementales establecieron una Casa dedicada al estudio de las fuerzas primordiales.

Sus iniciados aprendían a controlar su afinidad elemental.

Fuego.

Agua.

Tierra.

Aire.

Y otras manifestaciones más extrañas que habían sido descubiertas con el paso de los siglos.

La Casa no enseñaba simplemente a utilizar elementos como armas.

También enseñaba a comprenderlos.

Un iniciado debía aprender cuándo utilizar su poder y cuándo dejar que el mundo siguiera su curso natural.

Los maestros Elementales repetían una frase que terminó convirtiéndose en parte de la tradición:

El elemento no obedece al que intenta dominarlo.

Responde al que aprende a comprenderlo.

LA CASA CAMBIA-PIEL

Los Cambiapieles y Yokai desarrollaron una Casa completamente diferente a las demás.

Sus enseñanzas estaban relacionadas con los espíritus, la transformación y el instinto.

Los iniciados aprendían que el cuerpo podía ser una frontera entre diferentes naturalezas.

Primero aprendían a reconocer su espíritu.

Después a escucharlo.

Y finalmente a transformarse sin perder el control.

La Casa enseñaba que la naturaleza sobrenatural no debía ser reprimida.

Pero tampoco debía gobernar completamente al individuo.

El objetivo era alcanzar un equilibrio entre la persona y la criatura que existía dentro de ella.

LA CASA DE LA FORJA

Los Enanos fundaron una Casa dedicada a la resistencia, la construcción y el dominio de la metalurgia.

Sus iniciados aprendían a sobrevivir en condiciones extremas.

Aprendían a utilizar herramientas.

A fabricar.

A reparar.

A construir.

Y a convertir materiales aparentemente inútiles en objetos capaces de durar generaciones.

La Casa también desarrolló técnicas para fabricar armas y armaduras destinadas a los miembros de las demás Casas.

Con el tiempo, los artesanos Enanos se convirtieron en una parte esencial de la economía de Maledicta.

LA CASA DEL COLOSO

Los Semi-Gigantes establecieron su propia tradición alrededor de la fuerza física y la resistencia.

Sus entrenamientos eran brutales.

Los iniciados aprendían a cargar pesos enormes.

Resistir impactos.

Mover obstáculos.

Y utilizar su tamaño sin convertirse en simples instrumentos de destrucción.

La Casa del Coloso enseñaba que la fuerza debía tener propósito.

Un cuerpo poderoso podía proteger.

Construir.

Transportar.

Combatir.

Pero también podía destruir aquello que intentaba proteger.

LA CASA SERPENTINA

Los Serpentinos desarrollaron una Casa basada en la supervivencia.

Sus miembros estudiaban venenos, rastreo, sigilo y adaptación.

Los iniciados aprendían a interpretar vibraciones.

Seguir rastros.

Sobrevivir en ambientes hostiles.

Y utilizar toxinas de manera controlada.

La Casa Serpentina también se convirtió en una de las principales fuentes de exploradores de Maledicta.

Sus miembros eran enviados a territorios donde otras razas no podían sobrevivir.

LA CASA CIRRUS

La Casa Cirrus fue quizás la más difícil de comprender.

Cada iniciado debía aprender a convivir con dos almas.

Dos voces.

Dos perspectivas.

Dos voluntades.

Los maestros Cirrus enseñaban que ninguna de las dos almas debía ser considerada automáticamente superior.

El objetivo era alcanzar cooperación.

Al principio, las dos almas podían discutir.

Después aprendían a comunicarse.

Más adelante podían alternar el control.

Y finalmente podían actuar juntas.

Los Cirrus que alcanzaban los niveles superiores eran capaces de realizar acciones que parecían imposibles para una sola persona.

Para ellos, la dualidad no era una enfermedad.

Era una forma diferente de existencia.

LAS CASAS MALDITAS

Los Dhampiros y Licántropos recibieron un lugar dentro del sistema de Maledicta, pero su incorporación fue diferente.

Sus linajes no habían nacido del mismo proceso espiritual que las demás Casas.

Sus transformaciones estaban relacionadas con antiguas maldiciones.

Por ello, Borghild decidió que sus conocimientos debían permanecer separados.

Los Dhampiros establecieron sus propios círculos de sangre y enseñaron a controlar el hambre, la velocidad y las capacidades nocturnas.

Los Licántropos formaron sus propias órdenes y enseñaron técnicas para controlar la transformación y mantener la conciencia durante la aparición de la bestia.

No todos los miembros de estos pueblos aceptaron formar parte de Maledicta.

Algunos permanecieron completamente independientes.

Otros consideraban que la Corona no tenía derecho a gobernarlos.

Borghild respetó aquella decisión.

La pertenencia al reino nunca sería utilizada como condición para reconocer la existencia de un pueblo.

Así, las Casas crecieron.

Algunas prosperaron.

Otras entraron en rivalidad.

Algunas desarrollaron alianzas.

Otras comenzaron a competir por la influencia dentro de la Corona.

Pero todas compartían una misma responsabilidad.

Proteger el Pacto.

Y aunque los habitantes de Maledicta creían que el Pacto existía para proteger el mundo de la Marchitez, solo unos pocos conocían la verdad.

Las Casas no solo estaban ayudando a preservar el equilibrio.

También estaban alimentándolo.

Cada alma vinculada fortalecía una esencia.

Cada esencia fortalecida contribuía a contener la Marchitez.

Y mientras el sistema funcionara, el mundo continuaría existiendo.

Pero Borghild sabía que ningún equilibrio podía mantenerse para siempre.

Especialmente cuando existían demasiadas almas.

Demasiadas esencias.

Y demasiados secretos.`
    }, {
      title: 'Tomo IX — Las razas malditas y los pueblos ocultos',
      body: `Mucho antes de que Maledicta fuera fundada, existían pueblos que las demás razas preferían no mencionar.

No porque fueran menos importantes. Sino porque su existencia recordaba a todos que las transformaciones del alma no siempre producían seres capaces de vivir en armonía.

Entre esos pueblos se encontraban los Dhampiros y los Licántropos. Durante siglos, sus nombres habían sido asociados con historias de sangre, violencia y maldiciones. Pero la realidad era mucho más compleja.

LOS DHAMPIROS

Los Dhampiros descendían de antiguos linajes vampíricos. No eran completamente humanos, pero tampoco pertenecían por completo a la naturaleza de los vampiros. Su sangre conservaba parte de aquella herencia. Su cuerpo podía resistir condiciones que afectarían a otras razas. La oscuridad favorecía sus sentidos. Sus reflejos podían superar los límites normales y, en determinadas circunstancias, su sangre podía recuperar parte de la vitalidad perdida.

Pero esa herencia tenía un precio.

El hambre.

La sangre no era simplemente alimento para un Dhampiro. Podía convertirse en una necesidad difícil de controlar. Por eso los primeros Dhampiros que llegaron a Maledicta desarrollaron métodos estrictos para controlar sus impulsos.

Los maestros de su linaje enseñaban que negar la existencia del hambre era peligroso. Había que reconocerla. Comprenderla. Y aprender a dominarla.

Los Dhampiros que perdían el control podían convertirse en una amenaza incluso para otros miembros de su propio pueblo. Aquellos que alcanzaban un dominio superior despertaban características cada vez más cercanas a sus antiguos ancestros vampíricos. Sus cuerpos se volvían más rápidos, sus sentidos más precisos y su capacidad para sobrevivir durante la noche aumentaba considerablemente.

Sin embargo, cada despertar de aquella herencia podía hacer más difícil mantener el equilibrio entre el individuo y su naturaleza.

LOS LICÁNTROPOS

Los Licántropos tenían una historia diferente. Su condición no provenía de una herencia vampírica, sino de una antigua maldición.

La transformación podía manifestarse de diferentes maneras. Algunos desarrollaban únicamente garras y sentidos animales. Otros podían alterar partes de su cuerpo. Los más poderosos eran capaces de transformarse completamente en bestias.

Pero el verdadero peligro no estaba en la transformación.

Estaba en perderse dentro de ella.

La maldición potenciaba emociones como la ira, el miedo y el instinto de supervivencia. Por eso los primeros maestros Licántropos desarrollaron métodos de disciplina destinados a mantener la conciencia durante la transformación.

La llamada Furia Lunar se convirtió en uno de los fenómenos más estudiados. Cuando un Licántropo sufría heridas graves o era llevado al límite, la maldición podía despertar con una intensidad extraordinaria. Su fuerza aumentaba, sus sentidos se agudizaban y su comportamiento se volvía más agresivo.

Para algunos, aquella transformación era una herramienta. Para otros, era una lucha constante.

EL MIEDO DE LAS OTRAS RAZAS

Durante siglos, las demás razas habían utilizado las historias sobre Dhampiros y Licántropos para justificar su persecución. Se hablaba de ellos como monstruos, como criaturas incapaces de convivir con otras sociedades y como descendientes de fuerzas que debían haber desaparecido.

Pero Borghild descubrió que muchas de aquellas historias habían sido exageradas.

Los Dhampiros no eran simplemente depredadores. Los Licántropos no eran simplemente bestias. Ambos pueblos poseían familias, tradiciones, lenguas, creencias y conflictos internos como cualquier otra sociedad.

Borghild comprendió entonces uno de los principios fundamentales de Maledicta:

Una naturaleza peligrosa no determina por sí sola el destino de una persona.

Por esa razón, se negó a convertir a estos pueblos en enemigos oficiales del reino. Sin embargo, tampoco ignoró los peligros que podían representar.

Maledicta estableció reglas especiales para sus comunidades. Los Dhampiros debían controlar sus prácticas relacionadas con la sangre. Los Licántropos debían responder por las transformaciones que pudieran poner en peligro a otros habitantes.

Las leyes no los castigaban por ser quienes eran. Castigaban las acciones cometidas contra otros. Aquella diferencia sería fundamental para la supervivencia del reino.

LOS PUEBLOS QUE NUNCA ENTRARON

No todos aceptaron el Pacto. Algunos grupos consideraban que Maledicta era simplemente otra forma de control. Otros desconfiaban de Borghild. Y algunos rechazaban completamente la idea de entregar parte de su esencia a una Corona.

Estos pueblos permanecieron fuera de las fronteras políticas del reino. Algunos vivían en regiones remotas. Otros se ocultaban dentro de las ciudades. Algunos incluso adoptaban identidades pertenecientes a otras razas para evitar ser perseguidos.

Borghild permitió que existieran. Mientras respetaran las leyes fundamentales del territorio, podían permanecer en Maledicta sin revelar su verdadera naturaleza.

Aquella decisión creó una situación desconocida hasta entonces.

Por primera vez, enemigos históricos podían caminar por las mismas calles. Un Elfo podía comerciar con un Dhampiro. Un Enano podía trabajar junto a un Licántropo. Un Celestial podía estudiar junto a un Cambiapieles. Un Serpentino podía compartir conocimiento con un Elemental. Y un Humano podía decidir voluntariamente qué esencia quería conocer.

La convivencia no eliminó el miedo. Tampoco eliminó los prejuicios. Pero creó algo que antes no existía:

la posibilidad de elegir.

EL PRIMER CONFLICTO

La integración de estos pueblos no tardó en provocar problemas. Algunos miembros de las Casas consideraban que los Dhampiros y Licántropos representaban una amenaza para el Pacto. Otros sostenían que sus maldiciones podían alterar el equilibrio de las almas.

Los debates llegaron hasta la Corona. Borghild escuchó ambas posiciones. Y finalmente estableció una nueva regla.

Ninguna raza sería considerada enemiga únicamente por su naturaleza. Pero ninguna naturaleza quedaría por encima de la ley.

Aquella decisión evitó una nueva guerra. Sin embargo, también dejó una pregunta sin respuesta.

Si la Marchitez estaba debilitando las almas del mundo...

¿qué ocurriría con las almas que habían sido alteradas por antiguas maldiciones?

Los primeros estudios realizados por los maestros de Maledicta encontraron algo inquietante. La sangre de los Dhampiros reaccionaba ante determinadas manifestaciones de la Marchitez. Y las transformaciones de los Licántropos parecían percibirla incluso antes que otras razas.

Aquello significaba que sus maldiciones podían no ser únicamente enfermedades espirituales. Podían estar relacionadas con algo mucho más antiguo.

Algo que existía antes del nacimiento de Maledicta.

Algo que quizá también había creado aquellas maldiciones.

Borghild ordenó que los estudios fueran ocultados. No quería provocar otra persecución.

Pero desde ese momento, los Dhampiros y Licántropos dejaron de ser considerados únicamente pueblos malditos. Se convirtieron en una pieza de un misterio mucho mayor.

Y mientras las Casas de Maledicta intentaban mantener el equilibrio entre las distintas esencias, algo comenzó a moverse bajo las raíces del reino.

Algo que había estado allí desde antes del Pacto.

Algo que había estado esperando.`
    }, {
      title: 'Tomo X — La corona de Borghild y el reino de Maledicta',
      body: `La creación del Pacto había evitado la destrucción del mundo.

Pero evitar una guerra no significaba construir un reino.

Maledicta necesitaba leyes. Necesitaba fronteras. Necesitaba instituciones. Y, sobre todo, necesitaba una autoridad capaz de mantener unidas a razas que durante siglos habían considerado enemigas.

Por decisión de los representantes del Pacto, Borghild fue reconocida como la primera Reina de Maledicta.

No recibió la corona por pertenecer a la raza más poderosa. Los Humanos no poseían la mayor fuerza física. No controlaban los elementos. No tenían sentidos sobrenaturales. No poseían alas ni sangre dracónica.

Su valor dentro del Pacto era precisamente otro.

Los Humanos podían adaptarse. Podían aprender de las demás razas. Podían establecer vínculos con distintas esencias. Y podían convertirse en un puente entre pueblos que jamás habían conseguido comprenderse.

Borghild convirtió esa característica en el fundamento de su gobierno.

UN REINO SIN DUEÑO

La primera decisión de Borghild fue establecer que Maledicta no pertenecería a una sola raza.

Ninguna Casa tendría soberanía absoluta. Ninguna esencia tendría derecho a gobernar sobre las demás. Los territorios del reino serían administrados mediante acuerdos entre las diferentes Casas y la Corona.

Los Humanos ocuparían una posición particular. Eran los participantes principales del proceso de transformación, pero no serían considerados superiores.

Su función era mantener el vínculo.

No dominarlo.

Este principio quedó grabado en las primeras leyes del reino.

Maledicta no pertenece a una raza.

Maledicta pertenece al Pacto.

EL CONSEJO DE LAS CASAS

Para evitar que la Corona se convirtiera en una monarquía absoluta, Borghild creó el Consejo de las Casas.

Cada tradición reconocida podía enviar representantes. Los Celestiales aportaban conocimientos sobre protección y energía espiritual. Los Elfos, conocimientos sobre naturaleza y memoria. Los Dracónidos, conocimientos sobre linajes ancestrales y fuerzas elementales. Los Enanos, conocimientos sobre construcción, metalurgia y resistencia. Los Cambiapieles y Yokai, conocimientos sobre espíritus y transformación. Los Elementales, conocimientos sobre las fuerzas primordiales. Los Semi-Gigantes, conocimientos sobre resistencia y fuerza física. Los Serpentinos, conocimientos sobre supervivencia, venenos y ambientes extremos. Los Cirrus, conocimientos sobre la dualidad del alma.

Los Dhampiros y Licántropos mantenían representantes propios cuando sus comunidades aceptaban participar en las decisiones del reino.

La Corona tenía la última autoridad política. Pero una decisión que afectara directamente al equilibrio entre las Casas debía ser discutida ante el Consejo.

Borghild sabía que ningún sistema podía eliminar completamente los conflictos. Su objetivo era impedir que los conflictos volvieran a convertirse en guerras.

LAS LEYES DEL PACTO

Durante los primeros años del reino se establecieron las Leyes Fundamentales de Maledicta.

La primera establecía que ninguna persona podía ser obligada a participar en el Ciclo de Renovación.

La segunda establecía que ninguna Casa podía reclamar la propiedad de un alma.

La tercera establecía que ninguna raza podía ser perseguida únicamente por su naturaleza.

La cuarta establecía que el uso de poderes capaces de afectar a grandes cantidades de personas debía estar regulado.

La quinta establecía que todo miembro de una Casa debía responder por las consecuencias de sus actos.

Y la sexta establecía el principio que Borghild consideraba más importante:

El poder recibido mediante el Pacto no elimina la responsabilidad de quien lo posee.

Estas leyes fueron aceptadas por la mayoría de los pueblos. Pero no todos estaban satisfechos.

Algunos consideraban que Borghild había concedido demasiadas libertades. Otros pensaban que había concedido demasiado poder a la Corona. Y algunos creían que el Pacto completo era un error.

EL CRECIMIENTO DE MALEDICTA

Con el paso de las décadas, Maledicta dejó de ser un pequeño territorio neutral. Se convirtió en una nación.

Las ciudades comenzaron a crecer alrededor de los centros de las Casas. Los Enanos construyeron enormes estructuras de piedra. Los Elfos establecieron bosques protegidos. Los Elementales crearon santuarios donde las fuerzas primordiales podían manifestarse. Los Celestiales levantaron templos. Los Dracónidos construyeron fortalezas. Los Serpentinos exploraron territorios peligrosos. Los Semi-Gigantes ayudaron a levantar murallas y estructuras que ninguna otra raza podía construir con tanta rapidez. Los Cambiapieles y Yokai establecieron lugares dedicados al estudio de los espíritus. Los Cirrus crearon centros para estudiar la naturaleza de las almas.

Los Dhampiros y Licántropos permanecieron principalmente en sus propias comunidades, aunque algunos comenzaron a integrarse en las ciudades del reino.

Maledicta se convirtió en algo que Borghild jamás había imaginado. Una sociedad donde seres de naturalezas completamente diferentes podían compartir una misma nación.

Pero aquella diversidad también creó nuevos problemas.

La convivencia generó matrimonios. Alianzas. Rivalidades. Religiones. Comercio. Familias. Y nuevas generaciones que nunca habían conocido el mundo anterior al Pacto.

Para ellos, la guerra entre las razas comenzó a convertirse en una historia antigua.

LA SEGUNDA GENERACIÓN

Los primeros Humanos que participaron en el Ciclo de Renovación comenzaron a experimentar transformaciones cada vez más profundas.

Sus hijos crecieron en un mundo diferente. Algunos nacían con una conexión más fuerte hacia determinadas esencias. Otros mostraban características que ningún maestro había visto anteriormente. Y algunos parecían capaces de establecer vínculos con más de una tradición.

Aquello preocupó a los maestros.

El Pacto había sido diseñado para mantener un equilibrio. Pero las nuevas generaciones estaban creando posibilidades que Borghild no había previsto.

Algunos Humanos podían manifestar características similares a las de otras razas sin abandonar completamente su naturaleza humana. Otros desarrollaban capacidades únicas. Y algunos mostraban señales de que sus almas estaban cambiando demasiado rápido.

Borghild ordenó que estos casos fueran estudiados. Los registros fueron almacenados en los archivos más protegidos del reino.

Pero los resultados nunca fueron publicados.

Porque los investigadores descubrieron algo imposible.

Las almas humanas no solo podían vincularse con las distintas esencias. También podían alterar la manera en que esas esencias se manifestaban.

El Humano no era simplemente un recipiente.

Era un catalizador.

LA CORONA Y EL SECRETO

Durante los últimos años de su reinado, Borghild comenzó a visitar personalmente los lugares donde se realizaban las ceremonias del Primer Vínculo.

Observaba a los iniciados. Escuchaba sus relatos. Y estudiaba los cambios que sufrían sus almas.

Cada ceremonia parecía fortalecer Maledicta.

Pero también aparecía el mismo patrón.

Después de cada gran ceremonia, los maestros detectaban pequeñas alteraciones en las profundidades del reino.

Vibraciones.

Cambios en la energía.

Sueños compartidos.

Y ocasionalmente, desapariciones de animales y criaturas que habitaban regiones cercanas.

Borghild comprendió finalmente la verdad que había estado intentando evitar.

El Pacto estaba funcionando.

La Marchitez estaba siendo contenida.

Pero algo estaba recibiendo aquella energía.

Algo debajo de Maledicta.

Algo que no pertenecía a ninguna Casa.

Algo que no respondía ante ninguna raza.

La Reina ordenó construir cámaras subterráneas para investigar las profundidades del reino.

Los primeros exploradores descendieron.

Algunos regresaron.

Otros no.

Los que volvieron hablaban de estructuras antiguas enterradas bajo la piedra. Eran anteriores a la fundación de Maledicta. Anterior incluso a las primeras ciudades conocidas.

Y en las paredes de aquellas estructuras aparecía repetido un símbolo.

Una forma circular.

Una espiral incompleta.

Borghild comprendió entonces que el Pacto no había comenzado la historia de Maledicta. Solo había continuado una historia mucho más antigua.

Y quizá, sin saberlo, los fundadores del reino habían vuelto a activar algo que había permanecido dormido durante siglos.

La Reina decidió mantener aquel descubrimiento en secreto.

No por ella.

Sino porque revelar la verdad podía destruir el Pacto que había dedicado toda su vida a construir.

Desde entonces, la Corona de Maledicta tuvo dos responsabilidades.

Gobernar el reino que todos podían ver.

Y proteger el secreto que existía debajo de él.`
    }, {
      title: 'Tomo XI — La Marchitez y el verdadero propósito del Pacto',
      body: `Durante generaciones, los habitantes de Maledicta creyeron que la Marchitez había sido derrotada.

Los libros hablaban de ella como una antigua calamidad. Los sacerdotes aseguraban que el Gran Pacto había salvado al mundo. Las Casas enseñaban que las almas humanas entregaban parte de su esencia para mantener el equilibrio. Y la mayoría aceptaba aquella explicación.

Pero la verdad era diferente.

La Marchitez nunca había desaparecido.

Había sido contenida.

LA ENFERMEDAD DEL MUNDO

La Marchitez no era una criatura. No era una raza. No era un ejército. Era un deterioro espiritual.

Las almas perdían lentamente su fuerza. Los lugares donde la energía espiritual era más débil comenzaban a deteriorarse. Los animales enfermaban. Las plantas perdían su vitalidad. Los sueños se volvían extraños. Las personas comenzaban a olvidar recuerdos importantes.

En los casos más graves, algunas almas simplemente dejaban de responder. El cuerpo continuaba existiendo. Pero aquello que lo hacía verdaderamente una persona comenzaba a desaparecer.

Los antiguos pueblos habían interpretado estos fenómenos de diferentes maneras. Los Celestiales hablaban de una desconexión con las fuerzas superiores. Los Elfos hablaban de una enfermedad de la naturaleza. Los Dracónidos creían que las antiguas energías del mundo estaban muriendo. Los Elementales detectaban alteraciones en las fuerzas primordiales. Los Cambiapieles y Yokai hablaban de espíritus que desaparecían. Los Cirrus describían la pérdida de una de las dos almas. Los Dhampiros y Licántropos percibían la Marchitez de una manera diferente, a través de sus propios instintos y sentidos.

Pero todas aquellas interpretaciones describían partes de un mismo fenómeno.

El mundo estaba perdiendo energía.

EL DESCUBRIMIENTO DE BORGHILD

Borghild fue la primera en comprender qué relación existía entre la Marchitez y los Humanos.

La adaptabilidad de los Humanos no era solamente una característica física o cultural. También existía en sus almas.

Una esencia humana podía establecer vínculos que otras razas no podían reproducir de la misma manera. Podía resonar con distintas fuerzas. Podía aprender de ellas. Y, bajo determinadas condiciones, podía transferir parte de esa energía.

El Gran Pacto utilizaba precisamente esa propiedad. Cada Humano que participaba voluntariamente en el Ciclo de Renovación establecía un vínculo con una esencia. Una pequeña parte de su alma comenzaba a alimentar aquella conexión. Y esa energía terminaba reforzando el equilibrio espiritual de Maledicta.

Pero había algo más.

La energía no desaparecía.

Era recibida.

EL VERDADERO RECEPTOR

Las primeras investigaciones de Borghild habían supuesto que la energía del Pacto simplemente se distribuía por el mundo. Con el tiempo descubrió que no era así.

Una parte de aquella energía descendía. Se filtraba hacia las profundidades. Atravesaba las estructuras antiguas enterradas bajo Maledicta. Y desaparecía en lugares que ninguna Casa había conseguido explorar completamente.

Aquello significaba que el Pacto tenía un segundo efecto.

Mientras protegía al mundo de la Marchitez, también estaba alimentando algo.

Borghild no sabía qué era. Pero sabía que existía. Y cuanto más investigaba, más antigua parecía aquella presencia.

EL EQUILIBRIO DE LAS ESENCIAS

La Corona descubrió entonces otro peligro.

El Pacto no podía crecer indefinidamente. Cada esencia necesitaba mantener un equilibrio.

Si demasiadas almas humanas establecían vínculos con una misma esencia, aquella fuerza podía comenzar a crecer de manera desproporcionada.

Un exceso de energía celestial podía alterar la relación entre voluntad y espíritu. Una acumulación excesiva de energía dracónica podía provocar manifestaciones elementales incontrolables. Una concentración extrema de energía cambiapieles podía afectar la frontera entre cuerpo y espíritu.

Los Elementales podían provocar alteraciones físicas en el territorio. Los Cirrus podían sufrir conflictos cada vez mayores entre sus dos almas. Incluso las esencias relacionadas con las antiguas maldiciones podían generar consecuencias impredecibles.

Por esa razón, las Casas comenzaron a registrar cuidadosamente cada nuevo vínculo. La elección de una esencia dejó de ser solamente una cuestión espiritual.

Se convirtió también en una cuestión de equilibrio.

EL CICLO DE RENOVACIÓN

El sistema creado por Borghild comenzó a adquirir una estructura precisa.

Un Humano llegaba a la edad suficiente para tomar una decisión. Los Custodios estudiaban su personalidad, sus recuerdos, sus instintos y sus aspiraciones. Después le presentaban las diferentes tradiciones.

El individuo podía aceptar. Podía rechazar. Podía esperar. Incluso podía cambiar de opinión.

Si aceptaba, comenzaba el proceso. Primero aparecía la Resonancia. Después la Vinculación. Más adelante podía producirse el Despertar. Y finalmente, aquellos que alcanzaban un dominio excepcional podían llegar a la Ascensión.

Cada etapa fortalecía el vínculo. Y cada vínculo ayudaba a mantener la Marchitez bajo control.

Pero el precio no era siempre evidente.

Cuanto más profunda era la transformación, más difícil podía resultar para un individuo regresar completamente a su estado anterior.

Por eso Borghild insistió en que nadie debía ser obligado.

El Pacto necesitaba almas dispuestas.

No almas sometidas.

EL SECRETO DE LA REINA

Borghild ocultó esta verdad al pueblo. No podía decirles que el sistema que había salvado al mundo también estaba alimentando una presencia desconocida.

Si las personas descubrían que sus almas estaban siendo utilizadas como parte de algo que no comprendían, el Pacto podía destruirse.

Y si el Pacto se destruía...

La Marchitez regresaría.

Borghild quedó atrapada entre dos posibilidades. Decir la verdad y arriesgarse a provocar el colapso de Maledicta. O mantener el secreto y permitir que el sistema continuara funcionando.

Eligió la segunda opción.

Desde entonces, solo un pequeño grupo de personas conocía la verdad. La Reina. Los Custodios más antiguos. Algunos miembros del Consejo. Y los guardianes de las cámaras subterráneas.

El secreto pasó de generación en generación. Pero cada generación conocía menos detalles que la anterior.

Con el tiempo, la razón original del Pacto comenzó a convertirse en una leyenda. La gente recordaba que las almas debían ser vinculadas, pero olvidaba por qué. Recordaba que Maledicta debía proteger el equilibrio, pero olvidaba qué estaba siendo contenido.

Y las cámaras subterráneas fueron selladas.

LA PREGUNTA QUE NADIE PODÍA RESPONDER

Durante los últimos años de su vida, Borghild escribió una última advertencia.

No fue entregada al Consejo. No fue colocada en los archivos reales. Fue escondida dentro de una cámara construida debajo del palacio.

En ella dejó registrada una única pregunta:

Si la Marchitez se alimenta de las almas del mundo... ¿qué estaba esperando aquello que se alimentaba del Pacto?

Borghild nunca encontró la respuesta.

Pero sabía que algún día alguien la encontraría.

Porque las estructuras bajo Maledicta continuaban expandiéndose. Las vibraciones eran cada vez más frecuentes. Los sueños comenzaban a repetirse entre personas que nunca se habían conocido.

Y, en las regiones más antiguas del reino, algunos Custodios comenzaron a escuchar una voz durante las ceremonias.

Una voz que no pertenecía a ninguna de las esencias conocidas.

Una voz que no pedía. No amenazaba. No negociaba.

Simplemente esperaba.

Y mientras el pueblo celebraba el éxito del Gran Pacto, aquella presencia continuaba alimentándose de cada nueva alma que entraba en el Ciclo de Renovación.

Maledicta había salvado al mundo.

Pero todavía nadie sabía exactamente de qué.`
    }]
  },
  ciudades: {
    title: 'Ciudades y localizaciones',
    description: 'Asentamientos, regiones y lugares de importancia.',
    entries: [{ title: 'Contenido pendiente', body: CONTENT_PENDING }]
  },
  dioses: {
    title: 'Dioses y entidades',
    description: 'Deidades, fuerzas y presencias divinas del universo.',
    entries: [{ title: 'Contenido pendiente', body: CONTENT_PENDING }]
  },
  eventos: {
    title: 'Eventos',
    description: 'Acontecimientos actuales e históricos del servidor.',
    entries: [{ title: 'Contenido pendiente', body: CONTENT_PENDING }]
  },
  bosses: {
    title: 'Jefes del mapa',
    description: 'Jefes, botín, horarios y ubicaciones conocidos en Maledicta.',
    // Cada jefe tiene sus imágenes en assets/bosses/: `<id>-jefe.webp` (el combate) y `<id>-mapa.webp` (la ubicación).
    entries: [
      {
        id: 'arbol-decadente',
        name: 'El árbol decadente',
        creature: 'Ent EAA (De MOD)',
        health: '150000',
        loot: [
          { chance: '100%', item: 'entre 40 y 75 platas' },
          { chance: '2%', item: '1 oro' },
          { chance: '1%', item: 'Runa de vida' }
        ],
        spawn: '3 horas',
        location: 'Isla ubicada en isla P8'
      },
      {
        id: 'el-desterrado',
        name: 'El desterrado',
        creature: 'Death Night Boss EAA (De MOD)',
        health: '300000',
        loot: [
          { chance: '100%', item: 'entre 75 y 150 platas' },
          { chance: '1%', item: 'entre 1 y 2 oros' },
          { chance: '1%', item: 'Runa de poder' }
        ],
        spawn: '3 horas',
        location: 'Ciudad sin nombre D6'
      },
      {
        id: 'meruen-segundo-archivista',
        name: 'Meruen el segundo archivista',
        creature: 'Lich Boss EAA (De MOD)',
        health: '120000',
        loot: [
          { chance: '100%', item: 'entre 35 y 70 platas' },
          { chance: '1%', item: 'Black fire staff' },
          { chance: '1%', item: 'Runa del sueño' }
        ],
        spawn: '3 horas',
        location: 'Forlon temple K12'
      },
      {
        id: 'ursula-la-perdida',
        name: 'Úrsula la perdida',
        creature: 'Banshee Boss EAA (De MOD)',
        health: '175000',
        loot: [
          { chance: '100%', item: 'entre 55 y 80 platas' },
          { chance: '75%', item: 'entre 1 y 3 Mechones de mujer muerta' },
          { chance: '1%', item: 'Runa del caos' },
          { chance: '35%', item: 'entre 1 y 5 esencia de alma' },
          { chance: '15%', item: 'Garras de la plaga' }
        ],
        spawn: '3 horas',
        location: 'Los túmulos devastados B11 (tierra de espectros)'
      },
      {
        id: 'senor-del-nucleo',
        name: 'El señor del núcleo',
        creature: 'Rampage Boss EAA (De MOD)',
        health: '750000',
        loot: [
          { chance: '100%', item: 'entre 80 y 160 platas' },
          { chance: '1%', item: '1 esmeralda' },
          { chance: '1%', item: 'Runa de la tierra' },
          { chance: '1%', item: 'entre 1 y 2 oros' },
          { chance: '15%', item: 'Everburn pairblades' }
        ],
        spawn: '3 horas',
        location: 'El volcán G13'
      },
      {
        id: 'morguith-primer-archivista',
        name: 'Morguith el primer archivista',
        creature: 'Blodmoon Beast Boss EAA (De MOD)',
        health: '975000',
        loot: [
          { chance: '100%', item: 'entre 90 y 170 platas' },
          { chance: '1%', item: 'entre 1 y 3 oros' },
          { chance: '1%', item: 'Runa de espíritu' },
          { chance: '2%', item: 'entre 1 y 3 esmeraldas' },
          { chance: '5%', item: 'Bloodborne legacy' }
        ],
        spawn: '3 horas',
        location: 'Citadel de la flama negra J15'
      }
    ]
  },
  actualizaciones: {
    title: 'Actualizaciones',
    description: 'Cambios recientes del servidor y del lore.',
    entries: [{ title: 'Contenido pendiente', body: CONTENT_PENDING }]
  }
};

export const DISCORD_INVITE_URL = 'https://discord.gg/nTkMBccSZC';

/**
 * Noticias, de la más reciente a la más antigua. `date` en formato AAAA-MM-DD.
 * Cada sección puede tener `body` (párrafos separados por línea en blanco), `races` e `image`
 * ({ src, alt }, ruta dentro de crearPJ/). `tone` define el color del emblema de cada raza
 * (ver .news-emblem--* en styles.css). El cierre siempre termina con el logo de Maledicta.
 */
export const NEWS = [
  {
    id: 'crece-gracias-a-su-comunidad',
    date: '2026-10-23',
    kicker: 'Mensaje a la comunidad',
    title: 'Maledicta crece gracias a su comunidad',
    greeting: '¡Buenas, gente!',
    summary: 'Maledicta es un mundo que construimos entre todos, y cada persona que forma parte de esta comunidad ayuda a darle vida. Cada historia, cada aventura, cada evento y cada momento compartido hacen que este proyecto siga creciendo y tenga cada vez más para ofrecer.',
    highlight: { title: 'Apoyá a Maledicta', subtitle: 'Aportes voluntarios · Boosts de Discord' },
    sections: [
      {
        title: 'Aportes voluntarios',
        image: { src: 'assets/news/apoyo-comunidad.webp', alt: 'Un bárbaro sentado sobre un tronco sostiene un casco vacío, con su espada apoyada a un lado.' },
        body: 'Quienes tengan ganas y posibilidades de aportar económicamente al servidor, pueden hacerlo de manera voluntaria. Cada contribución nos ayuda a seguir mejorando la experiencia, incorporar novedades, ampliar el contenido y continuar construyendo el mundo que imaginamos para Maledicta.'
      },
      {
        title: 'Boosts de Discord',
        body: 'También queremos destacar la importancia de los Boosts de Discord. Son una gran forma de apoyar a la comunidad, mejorar nuestro espacio y darle más presencia al servidor para que siga creciendo junto a todos ustedes.'
      },
      {
        body: `Cada aporte, grande o pequeño, suma a este proyecto. Lo más importante es que cada uno pueda colaborar desde sus posibilidades y con las ganas de ver a Maledicta convertirse en un lugar cada vez más grande, activo y lleno de historias.

Gracias por ser parte de esta aventura, por el tiempo que le dedican, por compartir sus ideas y por ayudarnos a construir algo que podamos disfrutar durante mucho tiempo.`
      }
    ],
    signature: '¡Sigamos haciendo crecer Maledicta juntos!'
  },
  {
    id: 'fase-beta',
    date: '2026-10-23',
    kicker: 'Anuncio oficial',
    title: 'La tierra de las oportunidades',
    greeting: '¡Escuchad, viajeros y soñadores!',
    summary: 'Maledicta, la tierra donde los límites se desvanecen y las oportunidades florecen, abre sus puertas a una nueva era. Un lugar donde el esfuerzo, la valentía y la ambición pueden forjar tu propia historia.',
    highlight: { title: 'Fase Beta', subtitle: 'Abrirá el 20 de noviembre' },
    sections: [
      {
        body: 'Desde el momento en que se publique este mensaje, podrás abrir ticket de creación de personaje y realizar todas las consultas que necesites.'
      },
      {
        title: 'Todos comienzan como humanos',
        body: 'Cada aventurero dará sus primeros pasos como humano, y luego podrá elegir firmar un pacto con una de las 5 razas disponibles, para acceder a sus habilidades, conocimientos y una nueva forma de vida.'
      },
      {
        title: 'Razas del pacto',
        races: [
          { name: 'Enanos', tone: 'bronze', icon: 'hammer' },
          { name: 'Elfos', tone: 'emerald', icon: 'leaf' },
          { name: 'Dracónidos', tone: 'crimson', icon: 'flame' },
          { name: 'Cambiapieles / Yokai', tone: 'blood', icon: 'mask' },
          { name: 'Celestiales', tone: 'azure', icon: 'star' }
        ]
      },
      {
        body: 'Si no deseas comenzar como humano, también tendrás la opción de elegir una de las siguientes 4 razas, que iniciarán directamente y podrás subir de nivel con ellas.'
      },
      {
        title: 'Sub razas disponibles',
        races: [
          { name: 'Elementales', tone: 'azure', icon: 'waves' },
          { name: 'Semi-Gigantes', tone: 'bronze', icon: 'mountain' },
          { name: 'Serpentinos', tone: 'emerald', icon: 'serpent' },
          { name: 'Cirrus', tone: 'violet', icon: 'cloud' }
        ]
      }
    ],
    closing: 'Existen 2 razas malditas, pero no queremos comunicarlas por ahora...',
    signature: 'Ya lo sabrán...'
  }
];

/**
 * Maledicta TCG: el juego de cartas del universo Maledicta, versión para navegador.
 * Los archivos del juego (exportados desde Godot) van en la carpeta /tcg/ del sitio.
 */
export const MALEDICTA_TCG = {
  id: 'maledicta-tcg',
  title: 'Maledicta TCG',
  url: './tcg/',
  genre: 'Juego de cartas coleccionables · Estrategia',
  platform: 'Navegador o Windows',
  launcher: {
    url: './descargas/MaledictaLauncher.zip',
    version: '0.1.0-beta.5',
    detail: 'Windows 10/11 · 41 MB · BETA'
  },
  discord: 'Para jugar tenés que iniciar sesión con tu cuenta de Discord dentro del juego, tanto en la web como con el launcher. Sin iniciar sesión no se puede jugar. Tu colección, tus mazos, tus Lunas y tu medalla quedan en tu cuenta y son los mismos en los dos lados.',
  ways: [
    {
      icon: '🌐',
      title: 'En el navegador',
      tag: 'Al instante',
      points: [
        'No se instala nada: se abre en una pestaña.',
        'Ideal para probarlo o jugar desde cualquier computadora.',
        'Se descarga cada vez que lo abrís y su rendimiento depende del navegador.'
      ]
    },
    {
      icon: '🖥️',
      title: 'Con el launcher (Windows)',
      tag: 'Recomendado',
      points: [
        'Se instala una sola vez y abre el juego como un programa de Windows, sin los límites de memoria del navegador.',
        'Descarga el juego (184 MB) y lo mantiene actualizado solo.',
        'Comprueba cada archivo con su firma y puede repararlo si algo se daña.'
      ]
    }
  ],
  install: [
    'Descargá el launcher y extraé el archivo .zip.',
    'Abrí MaledictaLauncher.exe y tocá «Instalar». Se instala solo para tu usuario y no pide permisos de administrador.',
    'Si Windows muestra «Windows protegió tu PC», tocá «Más información» y después «Ejecutar de todas formas». Aparece porque el launcher está en BETA y todavía no tiene firma digital.',
    'En el launcher tocá DESCARGAR, después JUGAR, e iniciá sesión con Discord dentro del juego.'
  ],
  hook: 'Armá tu mazo, ocupá la mesa y derribá a los campeones de Maledicta… o desafiá a otros jugadores online.',
  synopsis: [
    'Los héroes y criaturas de Maledicta se enfrentan sobre una mesa de seis filas y cinco columnas. Cada carta tiene su coste de maná, su ataque, su vida, su defensa y palabras clave que cambian el combate: veneno, escudo, sigilo, bloqueo y muchas más.',
    'Empezás con un mazo de 40 cartas y 500 monedas de oro. Vencé a los rivales de la campaña, conseguí sobres y armá tus mazos. Con tu cuenta de Discord entrás al lobby online para chatear, combatir e intercambiar cartas con otros jugadores.'
  ],
  features: [
    'Colocá personajes, movelos por la mesa y atacá a las cartas que tengas al lado.',
    'Llegá a la última fila rival para golpear directamente a tu oponente.',
    'Equipá armas, lanzá magias del Grimorio y escondé trampas en la mesa.',
    'Abrí sobres, coleccioná cartas (algunas Shiny) y armá hasta cinco mazos de hasta 60 cartas, con un máximo de 4 copias de la misma carta.',
    'Lobby online: chat, combates contra otros jugadores e intercambios de cartas.',
    'Elegí tu nombre y tu foto de perfil: los ven todos en el lobby y en los combates.',
    'Combatí online y contra la Maledict-IA para subir de medalla y escalar en la clasificación.'
  ],
  note: 'Se juega con mouse; en el navegador conviene la pantalla completa (F11). Clic derecho para mover la cámara de la mesa.'
};

export const OTHER_GAMES_INTRO = {
  kicker: 'Fuera del universo Maledicta',
  title: 'Luna88 Games',
  body: 'Esta es la sección de juegos creados por Luna88 Games. Espero que puedas disfrutar de sus creaciones y no te olvides de apoyarla para que siga aprendiendo a desarrollar y crear más contenido.'
};

/**
 * Juegos de Luna88 Games. Cada uno se muestra como una ficha en «Otros juegos».
 * Los textos están tomados del propio juego (pantallas de preparación, introducción y créditos).
 */
export const OTHER_GAMES = [
  {
    id: 'el-lugar-donde-termina-la-luz',
    title: 'El Lugar Donde Termina la Luz',
    url: 'https://html-classic.itch.zone/html/19757883/index.html?v=1791982589',
    genre: 'Supervivencia narrativa · Terror sensorial',
    platform: 'Navegador · itch.io',
    hook: 'Respirá despacio. Algo acaba de respirar con vos.',
    synopsis: [
      'Despertaste en un lugar que tu memoria todavía se resiste a reconocer. Tus brazos permanecen sujetos y el aire tiene un sabor metálico, húmedo, parecido al de una habitación cerrada durante años.',
      'Tu visión ha quedado reducida a cero. A partir de este momento, vas a depender del oído, el tacto, la memoria espacial y tu capacidad para reconocer patrones. El lugar tiene una historia, y tu cuerpo conserva fragmentos de ella.'
    ],
    features: [
      'Elegí el nombre de quien despierta y cómo se reparten su hambre y su sed.',
      'Sobreviví día a día controlando el hambre, la sed, el pánico y la integridad de tu cuerpo.',
      'Tomá decisiones junto a Lucas, Valentina, Martín y Sofía… y una voz que parece conocer tu nombre.',
      'Guardá la partida y retomala cuando quieras.'
    ],
    note: 'Jugalo con sonido: cada ruido, distancia y silencio puede ser una pista.',
    thanks: 'A Ivan, gracias por ayudarme con el diseño de este juego y por inspirarme a explorar mis habilidades, desarrollar mis ideas y llevar mi creatividad más lejos.'
  }
];

export const GUIDES = [
  {
    id: 'primeros-pasos',
    title: 'Primeros pasos',
    summary: 'Qué hacer después de crear tu personaje.',
    body: 'Completa el registro en esta web, descarga tu ficha y abre un ticket de validación en el Discord de Maledicta.'
  },
  {
    id: 'como-comenzar',
    title: 'Cómo comenzar',
    summary: 'El camino desde la bienvenida hasta el servidor.',
    body: 'Pulsa "Crear Personaje", completa cada paso del registro, lee el lore y las normativas, genera tu ficha y entrégala al Staff por Discord.'
  },
  {
    id: 'roleplay',
    title: 'Roleplay',
    summary: 'Guía de interpretación en Maledicta.',
    body: CONTENT_PENDING
  },
  {
    id: 'economia',
    title: 'Economía',
    summary: 'Sistemas económicos del servidor.',
    body: CONTENT_PENDING
  },
  {
    id: 'sistemas',
    title: 'Sistemas del servidor',
    summary: 'Mecánicas y reglas de juego.',
    body: CONTENT_PENDING
  }
];

export const FAQ = [
  {
    question: '¿Qué necesito para entrar al servidor?',
    answer:
      'Completar el registro de personaje en esta web, descargar la ficha generada e ingresar al Discord de Maledicta para abrir un ticket de validación con tu documento.'
  },
  {
    question: '¿Por qué mi personaje debe ser humano?',
    answer:
      'La condición de personajes humanos forma parte del lore oficial de Maledicta. Consulta la sección "¿Por qué todos los jugadores son humanos?" en el apartado de Lore cuando el Staff publique el contenido completo.'
  },
  {
    question: '¿Dónde entrego mi ficha?',
    answer:
      'En el Discord de Maledicta, abriendo un ticket de validación y adjuntando la ficha descargada desde esta web. La web no reemplaza el proceso de revisión del Staff.'
  },
  {
    question: '¿Cómo puedo consultar nuevamente mi ficha?',
    answer:
      'Una vez completado el registro, accede a "Mi Personaje" desde el Centro de Información. Podrás revisar tus datos, descargar e imprimir la ficha cuando lo necesites.'
  },
  {
    question: '¿Pierdo mi progreso si cierro la web?',
    answer:
      'No. Tu progreso y ficha se guardan automáticamente en este navegador. Al volver, retomarás donde lo dejaste.'
  }
];

export const STAFF_DELIVERY = {
  title: 'Tu personaje está listo',
  steps: [
    'Descarga tu ficha desde el botón correspondiente.',
    'Ingresa al Discord de Maledicta.',
    'Abre un ticket de validación.',
    'Adjunta la ficha descargada.',
    'Espera la revisión del Staff.'
  ],
  reminder:
    'Esta web prepara y entrega tu ficha. La validación oficial siempre ocurre en Discord mediante ticket.'
};
