import { positionCharacterActionLink, positionSpeechBubble, resolveCharacterCollision } from './character-physics.js';
import { mascotContextDialogues } from './mascota-context-dialogues.js';

const PAYPAL_URL = 'https://paypal.me/WeCraft?locale.x=es_XC&country.x=AR';
const STORAGE_KEY = 'maledicta-donation-mascot-v1';
let activeMascotSection = 'general';
let mascotSectionChangeHandler = null;

const normalizeMascotSection = (section) => {
  if (typeof section !== 'string') return 'general';
  if (section.startsWith('razas/')) return 'razas';
  if (section.startsWith('noticias/')) return 'noticias';
  if (section === 'alimentar') return 'alimentar';   // ahí habla la hoguera (hoguera.js)
  return Object.prototype.hasOwnProperty.call(mascotContextDialogues, section) ? section : 'general';
};

export const setMascotSection = (section) => {
  const nextSection = normalizeMascotSection(section);
  if (nextSection === activeMascotSection) return;
  activeMascotSection = nextSection;
  mascotSectionChangeHandler?.(nextSection);
};

const guideSteps = [
  {
    title: 'El Oni ganó',
    text: 'El Oni se quedó con el tesoro y ahora administra las donaciones. Lunita todavía está procesando la derrota.',
    art: '<div class="mascot-art mascot-art--portal" aria-label="Lunita y el Oni junto al tesoro"><span class="mascot-portal-seal">M</span><div><small>EL TESORO CAMBIÓ DE MANOS</small><strong>MALEDICTA</strong><em>Una nueva aventura</em></div><b>✦</b></div>'
  },
  {
    title: 'Donaciones por PayPal',
    text: 'Durante esta etapa, PayPal es el único medio para colaborar con Maledicta.',
    art: '<div class="mascot-art mascot-art--wallet" aria-label="Aportes mediante PayPal"><div class="mascot-wallet"><span>EL TESORO DEL ONI</span><strong>PayPal</strong><b>♡ Cada aporte cuenta</b></div><div class="mascot-payments"><span>Traslado</span><span>Mantenimiento</span></div></div>',
    link: `<a class="mascot-action-link" href="${PAYPAL_URL}" target="_blank" rel="noopener noreferrer">Colaborar mediante PayPal <span aria-hidden="true">↗</span></a>`
  },
  {
    title: 'Nos preparamos para la mudanza',
    text: 'Maledicta está preparando la migración a otro proveedor de hosting. Cada aporte ayuda a financiar el traslado y el mantenimiento del servidor.',
    art: '<div class="mascot-art mascot-art--donation" aria-label="Preparativos para la migración del servidor"><strong>Próxima parada: nuevo hogar</strong><small>El castillo y el servidor también necesitan cajas.</small></div>',
    note: 'El Oni lleva la bolsa de monedas. Lunita supervisa que alcance para su habitación.'
  }
];

const line = (text, mood = 'curious') => ({ text, mood });
const dialogueBanks = {
  welcome: [
    line('¡Hola! Soy Lunita, guardiana de Maledicta. ¿Empezamos creando tu personaje o explorando el reino?', 'proud'),
    line('¡Saludos, viajera! Estoy acá para ayudarte a encontrar tu próximo camino por Maledicta.', 'playful')
  ],
  donaciones: [
    line('Bueno… el Oni ganó. Se quedó con el tesoro y ahora también administra la billetera. Yo solamente superviso que no se lo gaste en comida.', 'proud'),
    line('¡Atención, habitantes de Maledicta! El Oni ha tomado el control de las donaciones. Se acepta PayPal y se agradece cada moneda para nuestra próxima mudanza.', 'surprised'),
    line('Yo tenía un plan brillante para conseguir monedas… después apareció el Oni con una cuenta de PayPal. Admito que su estrategia funcionó.', 'blushing'),
    line('¿Escuchaste? ¡Nos mudamos de proveedor! El Oni dice que necesita fondos para transportar el castillo. Espero que también haya presupuestado mi habitación.', 'curious'),
    line('El Oni ganó la batalla económica. Yo gané experiencia, una pequeña crisis de orgullo y permiso para seguir hablando con ustedes.', 'playful'),
    line('Si querés ayudar a Maledicta, el Oni tiene la información de PayPal. Yo puedo acompañarte moralmente durante la operación.', 'grateful'),
    line('¡El tesoro cambió de manos! Ahora las monedas pasan por PayPal y ayudan a preparar el nuevo hogar de nuestro servidor.', 'surprised'),
    line('El Oni está muy ocupado contando aportes. Dice que cada moneda nos acerca al nuevo proveedor. Yo estoy ocupada vigilando que cuente bien.', 'proud'),
    line('Antes soñaba con conquistar castillos. Ahora sueño con un servidor estable y una mudanza sin dragones incendiando los muebles.', 'dreamy'),
    line('El Oni me ganó por estrategia, por fuerza y por tener una cuenta de PayPal. Definitivamente tengo que mejorar mis habilidades administrativas.', 'blushing'),
    line('¡Se viene una mudanza! El servidor necesita un nuevo hogar y el Oni ya está juntando monedas. Yo llevo las cajas… bueno, algunas.', 'cheerful'),
    line('Dicen que el dinero no compra la felicidad. Aunque puede ayudarnos a conseguir un servidor mejor, y eso me pone bastante feliz.', 'grateful'),
    line('El Oni prometió que, cuando terminemos la migración, habrá una celebración. Estoy negociando que incluya un banquete para mí.', 'playful'),
    line('¿Querés ayudar a Maledicta a cambiar de hogar? PayPal es el camino. El Oni se encarga del tesoro y yo de poner cara de agradecida.', 'grateful'),
    line('¡Qué ironía! Pasé tanto tiempo buscando tesoros y ahora el Oni encontró uno en PayPal. Voy a tener que actualizar mi mapa.', 'curious'),
    line('El Oni dice que cada aporte cuenta. Yo digo que también cuenta cada persona que sigue acompañando a Maledicta durante esta aventura.', 'proud'),
    line('Nuestro próximo destino está decidido: un nuevo proveedor para Maledicta. El Oni lleva la bolsa de monedas y yo llevo mi mejor sonrisa.', 'cheerful'),
    line('¡No le cuentes al Oni que estoy aprendiendo a administrar PayPal! Si se entera, capaz que me pone a trabajar en contabilidad.', 'playful'),
    line('El Oni ganó esta ronda, pero yo sigo siendo la guerrera más simpática del castillo. Además, puedo recordarte que las donaciones por PayPal ayudan con la mudanza.', 'proud'),
    line('Gracias por seguir acompañando a Maledicta. Cada aporte mediante PayPal ayuda a construir esta nueva etapa. El Oni manda saludos… y yo también, aunque todavía estoy procesando mi derrota.', 'grateful')
  ],
  drag: [
    line('¡Wooooow! ¡Me mareoooo!', 'dizzy'),
    line('¡Esooo! ¡Ese lugar tiene mejor luz!', 'cheerful'),
    line('¡Despacio, despacio! ¡Que todavía tengo el orgullo dando vueltas!', 'dizzy'),
    line('¡JA! ¡Siempre quise volar!', 'cheerful'),
    line('¡Qué paseo! ¡Así voy a inspeccionar el nuevo hogar del servidor!', 'surprised'),
    line('¡Más a la izquierda! ¡Creo que por ahí el Oni escondió el tesoro!', 'curious'),
    line('¡Uy! ¡Me estás despeinando! ¡Mi melena es patrimonio nórdico!', 'blushing'),
    line('¡Qué vistas! Desde aquí puedo ver al Oni contando sus monedas otra vez.', 'curious'),
    line('¡Jajajaja! ¡Soy una guerrera, no una bolsa de papas!', 'playful'),
    line('¡Ese rincón me gusta! Desde aquí puedo supervisar la mudanza.', 'proud'),
    line('¡Cuidado con mi espada! ¡La última vez casi corto una pestaña!', 'surprised'),
    line('¡Qué elegante traslado! Deberías trabajar en la realeza.', 'grateful'),
    line('¡Arriba, arriba! ¡Quiero ver si el Oni dejó algún tesoro escondido!', 'curious'),
    line('¡Me estás dando más vueltas que al plan de mudanza del castillo!', 'dizzy'),
    line('¡Ahí, ahí! ¡Ese es mi nuevo puesto de vigilancia!', 'proud')
  ],
  release: [
    line('¡Puf! ¡Aterrizaje perfecto!', 'cheerful'),
    line('Creo que voy a necesitar un minuto para recuperar la dignidad.', 'blushing'),
    line('¡Este sitio tiene potencial! Quizás hasta consiga una oficina lejos de contabilidad.', 'curious'),
    line('¡Gracias por el transporte, noble criatura!', 'grateful'),
    line('¡Aquí me quedo! Desde este lugar puedo vigilar que el Oni cuente bien.', 'proud'),
    line('¡Qué buena ubicación! Ahora puedo supervisar los preparativos de la mudanza.', 'cheerful'),
    line('¡Listo! Ya elegí mi nuevo trono. El Oni puede quedarse con el tesoro, pero el trono es mío.', 'playful')
  ],
  discord: [
    line('¡Ey, ese es el Discord de Maledicta! ¡No me tapes con tu melena, Jojo!', 'playful'),
    line('¡Compañero, paso! El logo también tiene que salir en la foto.', 'cheerful'),
    line('¡Duelo amistoso! Yo vigilo la mudanza y vos cuidás el chat, ¿trato hecho?', 'proud'),
    line('¡No te pongas celoso, Discord! El Oni ya se quedó con el tesoro.', 'playful'),
    line('¡Uy, perdón, colega! Casi te piso el canal de bienvenida.', 'blushing'),
    line('¡A la cuenta de tres, choque de escudos! Uno, dos... mejor vamos por hidromiel.', 'cheerful')
  ],
  oni: [
    line('¡Eh! ¡Cuidado con esos cuernos! ¡Compartimos el reino, grandulón!', 'surprised'),
    line('¡No ocupes todo el espacio! ¡Yo también tengo que patrullar!', 'playful'),
    line('¡Vaya choque! Espero que tus cuatro colas estén bien.', 'curious'),
    line('¡Ahí viene el campeón del tesoro! ¿Ya terminaste de contar o necesitás otra supervisora?', 'playful')
  ],
  click: [
    line('¡Oh! ¡Alguien quiere hablar conmigo! ¿Traés noticias de la mudanza?', 'surprised'),
    line('¡Aquí estoy! Siempre disponible para conversaciones, aventuras y para vigilar el tesoro del Oni.', 'cheerful'),
    line('¿Necesitás ayuda? Soy experta en supervivencia, espadas y detectar planes de mudanza sospechosos.', 'proud'),
    line('¡Decime! Tengo toda la atención del mundo. Bueno... casi toda. Todavía estoy pensando en mi derrota.', 'playful'),
    line('¡Bienvenido! ¿Te cuento cómo ayudar a Maledicta en esta nueva etapa?', 'curious'),
    line('¡Qué alegría verte! El Oni dice que todo marcha según su plan. Yo digo que lo vigilemos.', 'grateful')
  ],
  hoguera_vuelve: [
    line('¡No me saques del calor! Vuelvo corriendo a la hoguera.', 'surprised'),
    line('Muy lindo el paseo, pero si me alejo del fuego me congelo. ¡Me vuelvo!', 'blushing'),
    line('¡Alguien tiene que cuidar la hoguera! Y ese alguien soy yo.', 'proud')
  ],
  wake: [
    line('¡Cinco minutitos más...! ¿Eh? ¿Hay comida? ¡YA DESPERTÉ!', 'surprised'),
    line('¡Buenos días! ¿Me perdí alguna novedad sobre la mudanza mientras dormía?', 'curious'),
    line('¡Qué siesta! Creo que soñé con un cofre lleno de monedas que el Oni no había visto.', 'dreamy'),
    line('¡Estoy lista para otra jornada de aventuras! ¿Vos cómo venís?', 'cheerful'),
    line('¡Qué bueno que volviste! Ya estaba empezando a hablar con mi espada.', 'grateful')
  ],
  linger: [
    line('¿Seguís ahí? ¡Me gusta tu compañía!', 'grateful'),
    line('Creo que estamos haciendo buena pareja de aventuras. Vos navegás y yo superviso.', 'playful'),
    line('Tengo una pregunta importante... ¿el Oni ya terminó de contar sus monedas?', 'curious'),
    line('¡Qué paciencia tenés! Esa cualidad va a venir bien durante la mudanza.', 'cheerful'),
    line('Si te quedás un ratito más, te cuento cómo el Oni ganó la batalla del tesoro.', 'curious')
  ]
};

const chooseDialogue = (bankName, recentPhrases) => {
  if (bankName === 'alimentar') return null;
  const bank = bankName === 'bienvenida'
    ? [...mascotContextDialogues.bienvenida, ...dialogueBanks.welcome]
    : bankName === 'guide'
      ? dialogueBanks.donaciones
    : mascotContextDialogues[bankName] || dialogueBanks[bankName] || mascotContextDialogues.general;
  const candidates = bank.filter(({ text }) => !recentPhrases.includes(text));
  const fallback = [...mascotContextDialogues.general, ...dialogueBanks.linger]
    .filter(({ text }) => !recentPhrases.includes(text));
  const choices = candidates.length ? candidates : fallback;
  return choices[Math.floor(Math.random() * choices.length)];
};

const readSavedState = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch (error) {
    console.warn('No se pudo leer el estado de la mascota:', error);
    return {};
  }
};

export const initializeMascot = () => {
  if (document.querySelector('#maledicta-lunita')) return;
  const saved = readSavedState();
  const root = document.createElement('div');
  root.id = 'maledicta-lunita';
  root.className = 'maledicta-mascot';
  root.innerHTML = `
    <div class="mascot-speech" hidden role="status"></div>
    <button class="mascot-companion" type="button" aria-label="Hablar con Lunita" title="Pulsa Escape para poner a Lunita a dormir" aria-expanded="false" aria-controls="lunita-paypal-link">
      <span class="mascot-mood-mark" aria-hidden="true"></span>
      <span class="mascot-zs" aria-hidden="true">Z<span>z</span></span>
      <img src="./assets/maledicta/mascota/guerrera.svg" alt="Lunita, guardiana de Maledicta" width="118" height="140" draggable="false" />
      <span class="mascot-food" aria-hidden="true">♡</span>
    </button>
    <a id="lunita-paypal-link" class="mascot-support-link" href="${PAYPAL_URL}" target="_blank" rel="noopener noreferrer" aria-label="Apoyar a Maledicta mediante PayPal">
      <span aria-hidden="true">♡</span> Apoyar <span aria-hidden="true">↗</span>
    </a>
    <section class="mascot-guide" aria-label="Información de la migración de Maledicta" hidden>
      <header class="mascot-guide-header">
        <span class="mascot-guide-emblem" aria-hidden="true">M</span>
        <div><small>LUNITA Y EL TRIUNFO DEL ONI</small><strong>Una nueva etapa para Maledicta</strong></div>
        <button class="mascot-close" type="button" data-mascot-action="sleep" aria-label="Cerrar y poner a dormir">×</button>
      </header>
      <div class="mascot-region-warning" role="note">
        <strong>El Oni ganó la disputa del tesoro.</strong>
        <p>Las donaciones se reciben exclusivamente mediante PayPal para ayudar a financiar la migración de hosting y el mantenimiento del servidor.</p>
      </div>
      <div class="mascot-progress" aria-label="Progreso de la guía"></div>
      <div class="mascot-guide-content"></div>
      <footer class="mascot-guide-footer"></footer>
    </section>
  `;
  document.body.append(root);

  const companion = root.querySelector('.mascot-companion');
  const supportLink = root.querySelector('.mascot-support-link');
  const speech = root.querySelector('.mascot-speech');
  const panel = root.querySelector('.mascot-guide');
  const content = root.querySelector('.mascot-guide-content');
  const progress = root.querySelector('.mascot-progress');
  const footer = root.querySelector('.mascot-guide-footer');
  let step = Number.isInteger(saved.step) ? Math.min(guideSteps.length - 1, Math.max(0, saved.step)) : 0;
  let sleeping = saved.sleeping === true;
  let completed = saved.completed === true;
  let welcomed = saved.welcomed === true;
  let speechTimer;
  let supportTimer;
  let moodTimer;
  let autonomousTimer;
  let sleepYawnTimer;
  let yawnAnimationTimer;
  let pendingDialogueTimer;
  let contextualDialogueTimer;
  let speechEndsAt = 0;
  let speechIsContextual = false;
  let dragStart = null;
  let guideDragStart = null;
  let moved = false;
  let guideDragMoved = false;
  let dragAnnounced = false;
  let discordOverlap = false;
  let discordEncounterThisDrag = false;
  let lastDiscordDialogueAt = 0;
  let discordReactionTimer;
  let discordBadgeTimer;
  let characterOverlap = false;
  let lastCharacterDialogueAt = 0;
  const recentPhrases = [];
  let hoguera = null;        // { left, top, ancla, timer } mientras está en "Alimentar Servidor"
  const moodClasses = ['dizzy', 'cheerful', 'hungry', 'blushing', 'curious', 'surprised', 'dreamy', 'grateful', 'proud', 'playful'];

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        left: hoguera ? hoguera.left : parseFloat(root.style.left) || null,
        top: hoguera ? hoguera.top : parseFloat(root.style.top) || null,
        sleeping,
        step,
        completed,
        welcomed
      }));
    } catch (error) {
      console.warn('No se pudo guardar el estado de la mascota:', error);
    }
  };
  const positionSpeech = () => {
    positionSpeechBubble(
      speech,
      companion,
      [
        document.querySelector('.oni-speech'),
        document.querySelector('.seth-speech')
      ],
      '--mascot-tail-offset'
    );
  };
  const checkDiscordCollision = () => {
    const discordLogo = document.querySelector('.discord-badge-logo');
    const logoBox = discordLogo?.getBoundingClientRect();
    const mascotBox = companion.getBoundingClientRect();
    const overlaps = Boolean(
        logoBox
        && discordLogo.getClientRects().length
        && mascotBox.left < logoBox.right
        && mascotBox.right > logoBox.left
        && mascotBox.top < logoBox.bottom
        && mascotBox.bottom > logoBox.top
    );
    if (!overlaps) {
        discordOverlap = false;
        return;
    }
    if (discordOverlap) return;
    discordOverlap = true;
    discordEncounterThisDrag = true;
    if (Date.now() - lastDiscordDialogueAt < 1800) return;
    lastDiscordDialogueAt = Date.now();
    root.classList.add('is-discord-duel');
    window.clearTimeout(discordReactionTimer);
    discordReactionTimer = window.setTimeout(() => root.classList.remove('is-discord-duel'), 1300);
    const discordBadge = discordLogo.closest('.discord-badge');
    if (discordBadge) {
        discordBadge.classList.add('is-friendly-rivalry');
        window.clearTimeout(discordBadgeTimer);
        discordBadgeTimer = window.setTimeout(() => discordBadge.classList.remove('is-friendly-rivalry'), 1100);
    }
    sayRandom('discord');
  };
  const checkOniCollision = () => {
    const oni = document.querySelector('#maledicta-oni');
    const collided = resolveCharacterCollision(root, oni);
    if (collided) document.dispatchEvent(new Event('maledicta:characters-repositioned'));
    if (!collided) {
      characterOverlap = false;
      return;
    }
    if (characterOverlap) return;
    characterOverlap = true;
    root.classList.add('is-character-bump');
    window.setTimeout(() => root.classList.remove('is-character-bump'), 700);
    document.dispatchEvent(new CustomEvent('maledicta:character-contact', { detail: { source: 'warrior' } }));
  };
  const moveToward = (left, top) => {
    const target = clampPosition(left, top);
    for (let step = 0; step < 256; step += 1) {
      const currentLeft = root.offsetLeft;
      const currentTop = root.offsetTop;
      const dx = target.left - currentLeft;
      const dy = target.top - currentTop;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.5) return;
      const travel = Math.min(24, distance);
      setPosition(currentLeft + dx / distance * travel, currentTop + dy / distance * travel, false);
      checkOniCollision();
      checkDiscordCollision();
      if (root.offsetLeft === currentLeft && root.offsetTop === currentTop) return;
    }
  };
  const positionGuide = () => {
    if (panel.hidden || guideDragStart) return;
    const margin = 12;
    const gap = 14;
    const mascot = companion.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    panel.style.maxHeight = '';
    const panelWidth = panel.offsetWidth;
    const panelHeight = panel.offsetHeight;
    const maxLeft = Math.max(margin, viewportWidth - panelWidth - margin);
    const maxTop = Math.max(margin, viewportHeight - panelHeight - margin);
    const centeredLeft = clamp(mascot.left + mascot.width / 2 - panelWidth / 2, margin, maxLeft);
    const characters = [...document.querySelectorAll('#maledicta-lunita, #maledicta-oni')]
      .map((character) => character.getBoundingClientRect());
    const leftCandidates = [
      centeredLeft,
      mascot.left - panelWidth - gap,
      mascot.right + gap,
      margin,
      maxLeft
    ].map((left) => clamp(left, margin, maxLeft))
      .filter((left, index, list) => list.indexOf(left) === index);
    const spaces = leftCandidates.flatMap((left, index) => {
      const obstructions = characters
        .filter((character) => left < character.right && left + panelWidth > character.left)
        .map((character) => ({
          top: Math.max(margin, character.top),
          bottom: Math.min(viewportHeight - margin, character.bottom)
        }))
        .filter((character) => character.bottom > character.top)
        .sort((a, b) => a.top - b.top);
      const available = [];
      let cursor = margin;
      obstructions.forEach((character) => {
        if (character.top > cursor) available.push({ left, top: cursor, bottom: character.top, index });
        cursor = Math.max(cursor, character.bottom);
      });
      if (cursor < viewportHeight - margin) {
        available.push({ left, top: cursor, bottom: viewportHeight - margin, index });
      }
      return available;
    });
    const fullSpace = spaces.find((space) => space.bottom - space.top >= panelHeight);
    let placement;
    if (fullSpace) {
      const top = clamp(
        mascot.top + mascot.height / 2 - panelHeight / 2,
        fullSpace.top,
        fullSpace.bottom - panelHeight
      );
      placement = { left: fullSpace.left, top };
    } else {
      const bestSpace = spaces.reduce((best, space) => (
        !best || space.bottom - space.top > best.bottom - best.top ? space : best
      ), null);
      const availableHeight = bestSpace ? bestSpace.bottom - bestSpace.top : viewportHeight - margin * 2;
      panel.style.maxHeight = `${availableHeight}px`;
      placement = bestSpace
        ? { left: bestSpace.left, top: bestSpace.top }
        : { left: margin, top: margin };
    }
    panel.style.left = `${placement.left}px`;
    panel.style.top = `${placement.top}px`;
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
  };
  const guidePositionIsClear = (left, top) => {
    const margin = 8;
    const maxLeft = Math.max(margin, document.documentElement.clientWidth - panel.offsetWidth - margin);
    const maxTop = Math.max(margin, window.innerHeight - panel.offsetHeight - margin);
    const position = {
      left: Math.max(margin, Math.min(maxLeft, left)),
      top: Math.max(margin, Math.min(maxTop, top))
    };
    const right = position.left + panel.offsetWidth;
    const bottom = position.top + panel.offsetHeight;
    const overlapsCharacter = [...document.querySelectorAll('#maledicta-lunita, #maledicta-oni')]
      .some((character) => {
        if (character === root) return false;
        const bounds = character.getBoundingClientRect();
        return position.left < bounds.right && right > bounds.left
          && position.top < bounds.bottom && bottom > bounds.top;
      });
    if (overlapsCharacter) return false;
    panel.style.left = `${position.left}px`;
    panel.style.top = `${position.top}px`;
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
    return true;
  };
  const positionSupportLink = () => positionCharacterActionLink(supportLink, companion.querySelector('img'));
  const clampPosition = (left, top) => {
    const supportClearance = root.classList.contains('is-support-open') ? 12 : 0;
    return {
      left: Math.max(8, Math.min(window.innerWidth - root.offsetWidth - 8, left)),
      top: Math.max(8, Math.min(window.innerHeight - root.offsetHeight - 8 - supportClearance, top))
    };
  };
  const setPosition = (left, top, shouldSave = true) => {
    const position = clampPosition(left, top);
    root.style.left = `${position.left}px`;
    root.style.top = `${position.top}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
    positionSpeech();
    positionGuide();
    if (root.classList.contains('is-support-open')) positionSupportLink();
    if (shouldSave) save();
  };
  document.addEventListener('maledicta:characters-repositioned', positionSupportLink);
  const hideSupportLink = () => {
    window.clearTimeout(supportTimer);
    supportTimer = null;
    root.classList.remove('is-support-open');
    companion.setAttribute('aria-expanded', 'false');
  };
  const showSupportLink = () => {
    window.clearTimeout(supportTimer);
    root.classList.add('is-support-open');
    companion.setAttribute('aria-expanded', 'true');
    setPosition(root.offsetLeft, root.offsetTop, false);
    supportTimer = window.setTimeout(hideSupportLink, 4000);
  };
  if (Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
    setPosition(saved.left, saved.top, false);
  }
  root.classList.toggle('is-sleeping', sleeping);
  companion.setAttribute('aria-label', sleeping ? 'Despertar a Lunita' : 'Hablar con Lunita');
  if (completed) root.classList.add('is-celebrating');

  const stopAutonomousTimer = () => {
    if (autonomousTimer) window.clearInterval(autonomousTimer);
    autonomousTimer = null;
  };
  const startAutonomousTimer = () => {
    stopAutonomousTimer();
    if (sleeping || document.hidden) return;
    autonomousTimer = window.setInterval(() => {
      if (sleeping || document.hidden) {
        stopAutonomousTimer();
        return;
      }
      if (!panel.hidden) return;
      sayRandom(activeMascotSection, false, true);
    }, 15000);
  };
  const scheduleSleepYawn = () => {
    window.clearTimeout(sleepYawnTimer);
    sleepYawnTimer = null;
    if (!sleeping || document.hidden) return;
    sleepYawnTimer = window.setTimeout(() => {
      if (!sleeping || document.hidden) return;
      root.classList.add('is-yawning');
      window.clearTimeout(yawnAnimationTimer);
      yawnAnimationTimer = window.setTimeout(() => root.classList.remove('is-yawning'), 950);
      scheduleSleepYawn();
    }, 60000);
  };
  const clearMood = () => {
    window.clearTimeout(moodTimer);
    root.classList.remove(...moodClasses.map((mood) => `is-${mood}`));
    companion.dataset.mood = '';
  };
  const clearDialogue = () => {
    window.clearTimeout(speechTimer);
    speechEndsAt = 0;
    speechIsContextual = false;
    speech.hidden = true;
    speech.textContent = '';
    delete speech.dataset.speechEndsAt;
    clearMood();
  };
  const say = (entry, priority = false, contextual = false) => {
    const oniSpeech = document.querySelector('.oni-speech');
    if (oniSpeech && !oniSpeech.hidden) {
      if (!priority) return false;
      document.dispatchEvent(new CustomEvent('maledicta:dialogue-priority', {
        detail: { speaker: 'lunita' }
      }));
    }
    window.clearTimeout(speechTimer);
    clearMood();
    speechIsContextual = contextual;
    speech.textContent = entry.text;
    speech.hidden = false;
    positionSpeech();
    companion.dataset.mood = entry.mood;
    root.classList.add(`is-${entry.mood}`);
    const duration = Math.min(7000, Math.max(4000, entry.text.length * 35)) + 2000;
    speechEndsAt = Date.now() + duration;
    speech.dataset.speechEndsAt = String(speechEndsAt);
    speechTimer = window.setTimeout(() => {
      speech.hidden = true;
      speechEndsAt = 0;
      speechIsContextual = false;
      delete speech.dataset.speechEndsAt;
    }, duration);
    moodTimer = window.setTimeout(clearMood, 1800);
    return true;
  };
  const speechWait = (otherSpeech) => {
    const endsAt = Number(otherSpeech.dataset.speechEndsAt);
    return Number.isFinite(endsAt) ? Math.max(100, endsAt - Date.now() + 40) : 250;
  };
  const sayRandom = (bankName, restartTimer = true, contextual = false) => {
    window.clearTimeout(pendingDialogueTimer);
    if (!contextual) {
      window.clearTimeout(contextualDialogueTimer);
      contextualDialogueTimer = null;
    } else {
      if (bankName !== activeMascotSection || sleeping || document.hidden || !panel.hidden) return;
      if (!speech.hidden) {
        scheduleContextDialogue(bankName, speechWait(speech));
        return;
      }
      const oniSpeech = document.querySelector('.oni-speech');
      if (oniSpeech && !oniSpeech.hidden) {
        scheduleContextDialogue(bankName, speechWait(oniSpeech));
        return;
      }
    }
    const entry = chooseDialogue(bankName, recentPhrases);
    if (!entry) return;
    if (!say(entry, restartTimer, contextual)) return;
    recentPhrases.push(entry.text);
    if (recentPhrases.length > 5) recentPhrases.shift();
    if (restartTimer) {
      startAutonomousTimer();
    }
  };
  const scheduleContextDialogue = (section = activeMascotSection, delay = 900) => {
    window.clearTimeout(contextualDialogueTimer);
    contextualDialogueTimer = null;
    if (sleeping || document.hidden || !panel.hidden) return;
    contextualDialogueTimer = window.setTimeout(() => {
      contextualDialogueTimer = null;
      if (section !== activeMascotSection || sleeping || document.hidden || !panel.hidden) return;
      if (!speech.hidden) {
        scheduleContextDialogue(section, speechWait(speech));
        return;
      }
      const oniSpeech = document.querySelector('.oni-speech');
      if (oniSpeech && !oniSpeech.hidden) {
        scheduleContextDialogue(section, speechWait(oniSpeech));
        return;
      }
      sayRandom(section, false, true);
    }, delay);
  };
  document.addEventListener('maledicta:dialogue-priority', (event) => {
    if (event.detail?.speaker !== 'oni') return;
    window.clearTimeout(pendingDialogueTimer);
    window.clearTimeout(contextualDialogueTimer);
    contextualDialogueTimer = null;
    clearDialogue();
  });
  const interruptForInteraction = () => {
    window.clearTimeout(pendingDialogueTimer);
    window.clearTimeout(contextualDialogueTimer);
    contextualDialogueTimer = null;
    clearDialogue();
    startAutonomousTimer();
  };

  const renderGuide = () => {
    const finalScreen = step >= guideSteps.length;
    progress.innerHTML = guideSteps.map((item, index) => `
      <span class="mascot-progress-item ${index < step ? 'is-done' : ''} ${index === step && !finalScreen ? 'is-current' : ''}">
        <span>${index < step ? '✓' : index + 1}</span><small>${item.title}</small>
      </span>`).join('');
    if (finalScreen) {
      content.innerHTML = `
        <div class="mascot-finale">
          <div class="mascot-finale-stars" aria-hidden="true">✦　✧　✦</div>
          <span class="mascot-finale-icon" aria-hidden="true">♡</span>
          <h2>¡Gracias por acompañar a Maledicta!</h2>
          <p>El Oni ganó la disputa y administra las donaciones. Los aportes mediante PayPal ayudan a financiar la migración y el mantenimiento del servidor.</p>
          <a class="mascot-action-link mascot-action-link--bright" href="${PAYPAL_URL}" target="_blank" rel="noopener noreferrer">Colaborar mediante PayPal <span aria-hidden="true">↗</span></a>
        </div>`;
      footer.innerHTML = `<button type="button" class="mascot-nav-button" data-mascot-action="back">← Volver a la guía</button><button type="button" class="mascot-nav-button mascot-nav-button--primary" data-mascot-action="sleep">Listo</button>`;
      return;
    }
    const current = guideSteps[step];
    content.innerHTML = `
      <div class="mascot-step-art">${current.art}</div>
      <div class="mascot-step-copy"><p class="mascot-step-eyebrow">PASO ${step + 1} DE ${guideSteps.length}</p>
        <h2>${current.title}</h2><p>${current.text}</p>
        ${current.note ? `<p class="mascot-step-note">${current.note}</p>` : ''}
        ${current.link || ''}
      </div>`;
    footer.innerHTML = `
      <button type="button" class="mascot-nav-button" data-mascot-action="back" ${step === 0 ? 'disabled' : ''}>← Anterior</button>
      <button type="button" class="mascot-nav-button mascot-nav-button--primary" data-mascot-action="next">${step === guideSteps.length - 1 ? 'Completar guía ✓' : 'Siguiente →'}</button>`;
  };

  const openGuide = (dialogueBank = 'guide') => {
    window.clearTimeout(sleepYawnTimer);
    window.clearTimeout(yawnAnimationTimer);
    sleeping = false;
    root.classList.remove('is-sleeping');
    root.classList.remove('is-yawning');
    root.classList.add('is-excited');
    showSupportLink();
    panel.hidden = false;
    companion.setAttribute('aria-expanded', 'true');
    companion.setAttribute('aria-label', 'Hablar con Lunita');
    renderGuide();
    positionGuide();
    sayRandom(dialogueBank);
    if (dialogueBank === 'wake') {
      pendingDialogueTimer = window.setTimeout(() => {
        if (!sleeping && !panel.hidden) sayRandom('guide');
      }, 4600);
    }
    save();
    window.setTimeout(() => root.classList.remove('is-excited'), 900);
  };
  const sleep = () => {
    sleeping = true;
    stopAutonomousTimer();
    hideSupportLink();
    window.clearTimeout(pendingDialogueTimer);
    window.clearTimeout(contextualDialogueTimer);
    contextualDialogueTimer = null;
    clearDialogue();
    panel.hidden = true;
    root.classList.remove('is-support-open');
    panel.style.left = '';
    panel.style.top = '';
    panel.style.right = '';
    panel.style.bottom = '';
    companion.setAttribute('aria-expanded', 'false');
    companion.setAttribute('aria-label', 'Despertar a Lunita');
    root.classList.add('is-sleeping');
    setPosition(window.innerWidth - root.offsetWidth - 8, window.innerHeight - root.offsetHeight - 8);
    scheduleSleepYawn();
    save();
  };

  root.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.mascot-guide-header') && !event.target.closest('.mascot-close')) {
      guideDragStart = {
        x: event.clientX,
        y: event.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop,
        pointerId: event.pointerId,
        pointerType: event.pointerType
      };
      guideDragMoved = false;
      if (event.pointerType !== 'mouse') panel.setPointerCapture(event.pointerId);
      return;
    }
    if (event.target.closest('.mascot-guide')) return;
    if (event.target.closest('.mascot-companion')) {
      dragStart = {
        x: event.clientX,
        y: event.clientY,
        left: root.offsetLeft,
        top: root.offsetTop,
        pointerId: event.pointerId,
        pointerType: event.pointerType
      };
      moved = false;
      dragAnnounced = false;
      discordEncounterThisDrag = false;
      if (event.pointerType !== 'mouse') companion.setPointerCapture(event.pointerId);
    }
  });
  const moveDrag = (event) => {
    if (!dragStart) return;
    if (event.pointerId !== undefined
      && (dragStart.pointerType === 'mouse' || event.pointerId !== dragStart.pointerId)) return;
    if (event.pointerId === undefined && (dragStart.pointerType !== 'mouse' || event.buttons !== 1)) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (moved) {
      event.preventDefault();
      showSupportLink();
      if (!dragAnnounced) {
        dragAnnounced = true;
        root.classList.add('is-dragging');
        sayRandom('drag');
      }
      moveToward(dragStart.left + dx, dragStart.top + dy);
    }
  };
  window.addEventListener('pointermove', moveDrag);
  window.addEventListener('mousemove', moveDrag);
  const finishDrag = (event) => {
    if (!dragStart) return;
    if (event.pointerId !== undefined
      && (dragStart.pointerType === 'mouse' || event.pointerId !== dragStart.pointerId)) return;
    if (event.pointerId === undefined && dragStart.pointerType !== 'mouse') return;
    if (moved) {
      root.classList.remove('is-dragging');
      companion.dataset.dragged = 'true';
      save();
      window.setTimeout(() => { delete companion.dataset.dragged; }, 0);
      pendingDialogueTimer = window.setTimeout(() => {
        sayRandom(hoguera ? 'hoguera_vuelve' : discordEncounterThisDrag ? 'discord' : 'release');
      }, 750);
    }
    dragStart = null;
  };
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('mouseup', finishDrag);
  const moveGuideDrag = (event) => {
    if (!guideDragStart) return;
    if (event.pointerId !== undefined
      && (guideDragStart.pointerType === 'mouse' || event.pointerId !== guideDragStart.pointerId)) return;
    if (event.pointerId === undefined && (guideDragStart.pointerType !== 'mouse' || event.buttons !== 1)) return;
    const dx = event.clientX - guideDragStart.x;
    const dy = event.clientY - guideDragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) guideDragMoved = true;
    if (!guideDragMoved) return;
    event.preventDefault();
    panel.classList.add('is-guide-dragging');
    guidePositionIsClear(guideDragStart.left + dx, guideDragStart.top + dy);
  };
  window.addEventListener('pointermove', moveGuideDrag);
  window.addEventListener('mousemove', moveGuideDrag);
  const finishGuideDrag = (event) => {
    if (!guideDragStart) return;
    if (event.pointerId !== undefined
      && (guideDragStart.pointerType === 'mouse' || event.pointerId !== guideDragStart.pointerId)) return;
    if (event.pointerId === undefined && guideDragStart.pointerType !== 'mouse') return;
    panel.classList.remove('is-guide-dragging');
    guideDragStart = null;
  };
  window.addEventListener('pointerup', finishGuideDrag);
  window.addEventListener('pointercancel', finishGuideDrag);
  window.addEventListener('mouseup', finishGuideDrag);
  document.addEventListener('maledicta:character-contact', () => {
    const now = Date.now();
    if (now - lastCharacterDialogueAt < 10000) return;
    lastCharacterDialogueAt = now;
    root.classList.add('is-character-bump');
    window.setTimeout(() => root.classList.remove('is-character-bump'), 700);
    save();
    sayRandom('oni');
  });

  companion.addEventListener('click', () => {
    if (companion.dataset.dragged === 'true') return;
    const wasSleeping = sleeping;
    sleeping = false;
    root.classList.remove('is-sleeping');
    window.clearTimeout(sleepYawnTimer);
    showSupportLink();
    companion.setAttribute('aria-label', 'Hablar con Lunita');
    sayRandom(wasSleeping ? 'wake' : 'click');
    if (wasSleeping) scheduleContextDialogue(activeMascotSection, 900);
    save();
  });
  supportLink.addEventListener('click', () => sayRandom('donaciones'));
  root.addEventListener('click', (event) => {
    if (event.target.closest('a.mascot-action-link')) {
      sayRandom('donaciones');
      return;
    }
    const actionButton = event.target.closest('[data-mascot-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.mascotAction;
    if (action === 'sleep') {
      sleep();
      return;
    }
    if (action === 'back') {
      interruptForInteraction();
      step = Math.max(0, step - 1);
      save();
      renderGuide();
      return;
    }
    if (action === 'next') {
      interruptForInteraction();
      if (step < guideSteps.length - 1) {
        step += 1;
        save();
        renderGuide();
      } else {
        step = guideSteps.length;
        completed = true;
        root.classList.add('is-celebrating');
        save();
        renderGuide();
        sayRandom('finish');
      }
    }
  });

  // ------------------------------------------------ La Hoguera ("Alimentar Servidor")
  const HOGUERA_CLASES = ['hog-feliz', 'hog-calma', 'hog-frio', 'hog-panico', 'hog-aterrada'];
  const HOGUERA_MOOD = { furiosa: 'hog-feliz', viva: 'hog-calma', debil: 'hog-frio', brasas: 'hog-panico', apagada: 'hog-aterrada' };
  const pegarAlFuego = () => {
    if (!hoguera || dragStart || sleeping) return;
    const ancla = hoguera.ancla;
    let left;
    let top;
    const r = ancla?.isConnected ? ancla.getBoundingClientRect() : null;
    const visible = r && r.bottom > 60 && r.top < window.innerHeight - 40;
    root.classList.toggle('is-junto-fuego', Boolean(visible));
    if (visible) {
      left = r.left + r.width / 2 - root.offsetWidth / 2;
      top = r.bottom - root.offsetHeight;
    } else {
      left = window.innerWidth - root.offsetWidth - 14;
      top = window.innerHeight - root.offsetHeight - 32;
    }
    const dx = left - root.offsetLeft;
    const dy = top - root.offsetTop;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    const lejos = Math.hypot(dx, dy) > 140;
    const k = lejos ? 0.22 : 1;      // si la alejaron, vuelve caminando; si scrolleás, va pegada
    setPosition(root.offsetLeft + dx * k, root.offsetTop + dy * k, false);
  };
  document.addEventListener('maledicta:hoguera', (event) => {
    const d = event.detail || {};
    if (d.activo) {
      if (!hoguera) {
        hoguera = { left: root.offsetLeft, top: root.offsetTop, ancla: d.ancla, dormia: sleeping, timer: window.setInterval(pegarAlFuego, 60) };
        if (sleeping) {
          sleeping = false;
          window.clearTimeout(sleepYawnTimer);
          root.classList.remove('is-sleeping', 'is-yawning');
          companion.setAttribute('aria-label', 'Hablar con Lunita');
          startAutonomousTimer();
        }
        root.classList.add('is-hoguera', 'is-excited');
        window.setTimeout(() => root.classList.remove('is-excited'), 900);
      }
      if (d.ancla) hoguera.ancla = d.ancla;
      root.classList.remove(...HOGUERA_CLASES);
      if (HOGUERA_MOOD[d.estado]) root.classList.add(HOGUERA_MOOD[d.estado]);
      pegarAlFuego();
      return;
    }
    if (!hoguera) return;
    window.clearInterval(hoguera.timer);
    const previa = hoguera;
    hoguera = null;
    root.classList.remove('is-hoguera', 'is-junto-fuego', ...HOGUERA_CLASES);
    if (previa.dormia) sleep();
    else if (Number.isFinite(previa.left) && Number.isFinite(previa.top)) setPosition(previa.left, previa.top);
  });
  document.addEventListener('maledicta:lunita-decir', (event) => {
    const d = event.detail || {};
    if (!d.text) return;
    if (!d.prioridad && (sleeping || !speech.hidden || !panel.hidden || document.hidden)) return;
    if (d.prioridad && sleeping) {
      sleeping = false;
      root.classList.remove('is-sleeping');
      companion.setAttribute('aria-label', 'Hablar con Lunita');
    }
    if (say({ text: d.text, mood: d.mood || 'curious' }, Boolean(d.prioridad), !d.prioridad) && d.prioridad) {
      root.classList.add('is-excited');
      window.setTimeout(() => root.classList.remove('is-excited'), 900);
    }
  });

  window.addEventListener('resize', () => {
    setPosition(root.offsetLeft, root.offsetTop);
    checkOniCollision();
    positionSpeech();
    positionGuide();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutonomousTimer();
      window.clearTimeout(sleepYawnTimer);
      sleepYawnTimer = null;
      window.clearTimeout(contextualDialogueTimer);
      contextualDialogueTimer = null;
      return;
    }
    if (sleeping) scheduleSleepYawn();
    else {
      startAutonomousTimer();
      scheduleContextDialogue(activeMascotSection);
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (!panel.hidden || document.activeElement === companion)) sleep();
  });

  if (!sleeping && !welcomed) {
    welcomed = true;
    save();
  }
  mascotSectionChangeHandler = (section) => {
    if (speechIsContextual) clearDialogue();
    scheduleContextDialogue(section);
  };
  scheduleContextDialogue(activeMascotSection);
  if (sleeping) scheduleSleepYawn();
  else startAutonomousTimer();
  save();
};
