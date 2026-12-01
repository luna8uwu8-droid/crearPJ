import { positionCharacterActionLink, positionSpeechBubble, resolveCharacterCollision } from './character-physics.js';

const STORAGE_KEY = 'maledicta-oni-v1';
const PAYPAL_URL = 'https://paypal.me/WeCraft?locale.x=es_XC&country.x=AR';
const spirits = ['red', 'green', 'pink', 'black'];
const mood = (text, expression = 'spirit') => ({ text, expression });
let requestedVisibility = true;
let applyVisibility = () => {};

export const setOniVisibility = (visible) => {
  if (requestedVisibility === visible) return;
  requestedVisibility = visible;
  applyVisibility(visible);
};

const dialogueBanks = {
  red: [
    mood('El Oni ganó la disputa del tesoro. PayPal es la única vía para colaborar y acercarnos a nuestro nuevo hogar.', 'proud'),
    mood('Los grandes reinos necesitan grandes voluntades. ¿Vas a dejar que Maledicta crezca sin tu aporte?', 'proud'),
    mood('Hmph... hasta los espíritus más poderosos necesitan recursos para conservar su territorio. PayPal puede ayudarte a fortalecer este reino.', 'stern'),
    mood('Tu pequeña contribución puede alimentar una llama que seguirá ardiendo durante mucho tiempo.', 'fire'),
    mood('Los Oni respetamos a quienes protegen aquello que consideran suyo. Maledicta también merece esa lealtad.', 'proud'),
    mood('Tengo cuatro colas, dos cuernos y un reino que proteger. ¡Ayudame a mantenerlo en pie!', 'stern'),
    mood('Un verdadero aliado deja huella. Tu aporte mediante PayPal puede convertirse en una mejora para todos los habitantes de Maledicta.', 'fire'),
    mood('Que quede claro: este reino tiene mucho por conquistar. Cada contribución nos acerca a nuestro próximo gran proyecto.', 'proud'),
    mood('Lunita supervisa mis cuentas. Dice que es por responsabilidad; yo digo que no supera la derrota.', 'proud')
  ],
  green: [
    mood('Maledicta prepara la migración a otro proveedor. Cada aporte por PayPal ayuda con el traslado y el mantenimiento del servidor.', 'wise'),
    mood('¿Conocés PayPal? Es una forma directa de colaborar con el mantenimiento y crecimiento de Maledicta.', 'calm'),
    mood('Cada contribución ayuda a sostener nuestro servidor de Conan Exiles y mantenerlo disponible para la comunidad.', 'calm'),
    mood('Luna utiliza estos recursos para invertir en herramientas que permiten desarrollar nuevas funcionalidades para Maledicta.', 'wise'),
    mood('Nuestra página web también forma parte del proyecto. Mantenerla y mejorarla requiere recursos y trabajo constante.', 'wise'),
    mood('Las contribuciones recibidas se destinan exclusivamente al desarrollo, mantenimiento y crecimiento de Maledicta.', 'calm'),
    mood('Un pequeño aporte puede convertirse en herramientas, mejoras técnicas y nuevas posibilidades para nuestra comunidad.', 'wise'),
    mood('La infraestructura, el alojamiento y las nuevas funciones sostienen el proyecto. Cada aporte voluntario ayuda a que Maledicta siga creciendo.', 'calm'),
    mood('El traslado del servidor no se hace solo. Por suerte, gané la disputa y también sé administrar el presupuesto.', 'wise')
  ],
  pink: [
    mood('¡El Oni ganó el tesoro! Ahora juntamos aportes por PayPal para mudar Maledicta. ¡Prometo ayudar con las cajas!', 'playful'),
    mood('Onichan~ ¿Sabías que mis cuatro colitas brillan mucho más cuando Maledicta recibe cariño?', 'sweet'),
    mood('¡Kyaa! Quiero seguir siendo el Oni más kawaii de toda la página. ¿Me ayudás a mantener mi energía?', 'sweet'),
    mood('Dicen que las donaciones hacen crecer los reinos... ¡Yo creo que también me hacen más hermoso!', 'playful'),
    mood('Nee~ ¿Me regalarías un poquito de energía para seguir acompañándote por aquí?', 'sweet'),
    mood('Arigatou~ Cada aporte ayuda a mantener vivo este pequeño universo que compartimos.', 'sweet'),
    mood('¡Mis cuernitos están brillando! Creo que Maledicta necesita más proyectos bonitos... y yo quiero verlos todos.', 'playful'),
    mood('Onichan, si querés ayudar a que nuestro rinconcito siga creciendo, podés dejar tu aporte por PayPal. ¡Prometo mover mis cuatro colitas de felicidad!', 'sweet'),
    mood('¡Qué bonito sería ver Maledicta llena de nuevas aventuras! Cada contribución ayuda a que ese sueño siga tomando forma.', 'playful'),
    mood('Lunita dice que gané por mi cuenta de PayPal. ¡Yo digo que también fue por mi increíble talento!', 'sweet')
  ],
  black: [
    mood('Gané la disputa, pero Maledicta sigue siendo de todos. PayPal nos ayuda a preparar el cambio de proveedor y sostener el servidor.', 'soft'),
    mood('¿Sabés...? A veces me pregunto cuánto tiempo podré seguir habitando este pequeño rincón de Maledicta.', 'shy'),
    mood('Me gusta cuando entrás a la página. Por un instante, siento que mi espíritu tiene un lugar al que pertenecer.', 'soft'),
    mood('Maledicta necesita recursos para seguir creciendo... Ojalá pueda acompañarlos durante mucho tiempo.', 'soft'),
    mood('Mi llama espiritual está un poquito débil. Las contribuciones ayudan a mantener encendido este mundo que compartimos.', 'shy'),
    mood('¿Puedo contarte un secreto? Me gustaría seguir aquí cuando vuelvas mañana... y también cuando regreses dentro de muchos meses.', 'soft'),
    mood('Si alguna vez sentís ganas de ayudar a Maledicta, podés hacerlo mediante PayPal. Cada aporte ayuda a que este lugar siga existiendo.', 'shy'),
    mood('Tengo miedo de las sombras que se acercan cuando la energía escasea... Pero todavía hay muchos proyectos por descubrir.', 'soft'),
    mood('Quiero seguir acompañándote, mostrarte mis cuatro colitas y conocer a quienes llegan a este reino. Si querés ayudar a que Maledicta continúe creciendo, tu aporte será muy valioso.', 'soft'),
    mood('Lunita todavía procesa su derrota. Yo también proceso la idea de que me toque cargar las cajas durante la mudanza.', 'shy')
  ]
};

const movementLines = {
  red: [mood('¿Qué territorio intentás conquistar conmigo?', 'stern'), mood('Con cuidado... mis cuernos son parte de mi esencia.', 'proud'), mood('Mi espíritu ha sido desplazado... y no suelo olvidar estas cosas.', 'fire')],
  green: [mood('Las cuatro colas han perdido el equilibrio. Un traslado inesperado.', 'wise'), mood('Este lugar tiene una energía espiritual interesante.', 'calm'), mood('Observo que has decidido cambiar mi posición estratégica.', 'wise')],
  pink: [mood('¡Mis cuatro colitas están haciendo una coreografía nueva!', 'playful'), mood('Nee~ ¡Qué paseo tan sugoi! ¿A dónde vamos?', 'sweet'), mood('¡Con cuidado con mis cuernitos, onichan!', 'sweet')],
  black: [mood('¿Podrías moverme despacito...? Mis colitas se asustan.', 'shy'), mood('Este lugar se siente distinto... ¿te quedás un momento?', 'soft'), mood('Gracias por llevarme. A veces cuesta cambiar de rincón.', 'soft')]
};

const releaseLines = {
  red: [mood('Bien. Desde aquí también puedo vigilar el reino.', 'proud'), mood('El territorio parece aceptable. Por ahora.', 'stern')],
  green: [mood('Nueva ubicación asegurada. Gracias por ayudarme a observar mejor.', 'calm'), mood('Un buen guardián conoce cada rincón de su reino.', 'wise')],
  pink: [mood('¡Arigatou! ¡Este rinconcito es kawaii!', 'sweet'), mood('¡Aterrizaje perfecto! Mis cuatro colitas aprueban.', 'playful')],
  black: [mood('Gracias por dejarme aquí. Creo que voy a estar bien.', 'soft'), mood('Me quedaré un ratito en este rincón contigo.', 'shy')]
};

const colorShiftLines = {
  red: mood('¡El sello espiritual ha despertado mi furia! Mi esencia vuelve a teñirse de rojo.', 'stern'),
  green: mood('El flujo de energía ancestral ha cambiado. Mi espíritu recupera el equilibrio.', 'wise'),
  pink: mood('¡Kyaa! Una energía dulce acaba de despertar mi espíritu. ¡Qué sensación tan kawaii!', 'sweet'),
  black: mood('Las sombras han alcanzado mi esencia... Mi energía espiritual se está debilitando.', 'shy')
};

const contactLines = [
  mood('¡Aparta, criatura! Este territorio también me pertenece.', 'stern'),
  mood('Cuatro colas, dos cuernos y muy poca paciencia.', 'proud'),
  mood('¡Vaya choque! Compartimos el reino, no el mismo espacio.', 'wise')
];

const readSavedState = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch (error) {
    console.warn('No se pudo leer el estado del Oni:', error);
    return {};
  }
};

export const initializeOni = () => {
  if (document.querySelector('#maledicta-oni')) return;

  const saved = readSavedState();
  const root = document.createElement('div');
  root.id = 'maledicta-oni';
  root.className = 'maledicta-oni';
  root.hidden = !requestedVisibility;
  root.dataset.spirit = spirits.includes(saved.spirit) ? saved.spirit : 'red';
  root.innerHTML = `
    <div class="oni-speech" hidden role="status" aria-live="polite"></div>
    <button class="oni-companion" type="button" aria-label="Hablar con el Oni de Maledicta" aria-expanded="false" aria-controls="oni-paypal-link">
      <span class="oni-mood-mark" aria-hidden="true"></span>
      <img src="./assets/maledicta/mascota/oni.svg" alt="" width="128" height="144" draggable="false" />
    </button>
    <a id="oni-paypal-link" class="oni-paypal-link" href="${PAYPAL_URL}" target="_blank" rel="noopener noreferrer" aria-label="Colaborar con Maledicta mediante PayPal">
      <span aria-hidden="true">♡</span> Apoyar <span aria-hidden="true">↗</span>
    </a>
  `;
  document.body.append(root);

  const companion = root.querySelector('.oni-companion');
  const supportLink = root.querySelector('.oni-paypal-link');
  const speech = root.querySelector('.oni-speech');
  let spirit = root.dataset.spirit;
  let speechTimer;
  let supportTimer;
  let pendingDialogueTimer;
  let impactTimer;
  let autonomousTimer;
  let impactUntil = 0;
  let dragStart = null;
  let moved = false;
  let discordEncounterThisDrag = false;
  let overlappingDiscord = false;
  let overlappingWarrior = false;
  let lastWarriorDialogueAt = 0;
  let lastPhrase = '';
  let lastInteractionAt = Date.now();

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
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        left: Number.parseFloat(root.style.left) || null,
        top: Number.parseFloat(root.style.top) || null,
        spirit
      }));
    } catch (error) {
      console.warn('No se pudo guardar el estado del Oni:', error);
    }
  };
  const positionSpeech = () => {
    positionSpeechBubble(
      speech,
      companion,
      [
        document.querySelector('.mascot-speech'),
        document.querySelector('.seth-speech')
      ],
      '--oni-tail-offset'
    );
  };
  const clearSpeech = () => {
    window.clearTimeout(speechTimer);
    window.clearTimeout(pendingDialogueTimer);
    speech.hidden = true;
    speech.textContent = '';
    delete speech.dataset.speechEndsAt;
    delete root.dataset.mood;
  };
  document.addEventListener('maledicta:dialogue-priority', (event) => {
    if (event.detail?.speaker === 'lunita') clearSpeech();
  });
  const say = (entry, priority = false) => {
    window.clearTimeout(pendingDialogueTimer);
    const delay = Math.max(0, impactUntil - Date.now());
    if (delay) {
      pendingDialogueTimer = window.setTimeout(() => say(entry, priority), delay);
      return false;
    }
    const mascotSpeech = document.querySelector('.mascot-speech');
    if (mascotSpeech && !mascotSpeech.hidden) {
      if (!priority) return false;
      document.dispatchEvent(new CustomEvent('maledicta:dialogue-priority', {
        detail: { speaker: 'oni' }
      }));
    }
    window.clearTimeout(speechTimer);
    speech.textContent = entry.text;
    speech.dataset.mood = entry.expression;
    speech.hidden = false;
    root.dataset.mood = entry.expression;
    positionSpeech();
    const duration = Math.min(8000, Math.max(4200, entry.text.length * 38)) + 2000;
    speech.dataset.speechEndsAt = String(Date.now() + duration);
    speechTimer = window.setTimeout(() => {
      speech.hidden = true;
      delete speech.dataset.speechEndsAt;
      delete root.dataset.mood;
    }, duration);
    return true;
  };
  const randomEntry = (entries) => {
    const choices = entries.filter(({ text }) => text !== lastPhrase);
    return choices[Math.floor(Math.random() * choices.length)] || entries[0];
  };
  const speakRandom = (entries, restartTimer = true) => {
    if (root.hidden) return;
    const entry = randomEntry(entries);
    if (!entry) return;
    if (!say(entry, restartTimer)) return;
    lastPhrase = entry.text;
    if (restartTimer) {
      lastInteractionAt = Date.now();
      startAutonomousTimer();
    }
  };
  const startAutonomousTimer = () => {
    window.clearInterval(autonomousTimer);
    autonomousTimer = null;
    if (document.hidden || root.hidden) return;
    autonomousTimer = window.setInterval(() => {
      if (document.hidden || root.hidden) {
        window.clearInterval(autonomousTimer);
        autonomousTimer = null;
        return;
      }
      if (Date.now() - lastInteractionAt < 15000) return;
      speakRandom(dialogueBanks[spirit], false);
    }, 15000);
  };
  const stopAutonomousTimer = () => {
    window.clearInterval(autonomousTimer);
    autonomousTimer = null;
  };
  applyVisibility = (visible) => {
    if (root.hidden === !visible) return;
    root.hidden = !visible;
    if (!visible) {
      stopAutonomousTimer();
      hideSupportLink();
      window.clearTimeout(speechTimer);
      window.clearTimeout(pendingDialogueTimer);
      speech.hidden = true;
      speech.textContent = '';
      delete speech.dataset.speechEndsAt;
      delete root.dataset.mood;
      return;
    }
    if (Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      setPosition(saved.left, saved.top, false);
    } else {
      const bottom = Number.parseFloat(window.getComputedStyle(root).bottom) || 0;
      setPosition(14, window.innerHeight - root.offsetHeight - bottom, false);
    }
    lastInteractionAt = Date.now();
    startAutonomousTimer();
    save();
  };
  const setSpirit = (nextSpirit) => {
    spirit = nextSpirit;
    root.dataset.spirit = spirit;
    save();
    root.classList.add('is-spirit-impact');
    impactUntil = Date.now() + 850;
    window.clearTimeout(impactTimer);
    impactTimer = window.setTimeout(() => root.classList.remove('is-spirit-impact'), 850);
    speakRandom([colorShiftLines[spirit]]);
  };
  const checkDiscordCollision = () => {
    const logo = document.querySelector('.discord-badge-logo');
    const logoBox = logo?.getBoundingClientRect();
    const oniBox = companion.getBoundingClientRect();
    const overlaps = Boolean(logoBox && logo.getClientRects().length
      && oniBox.left < logoBox.right && oniBox.right > logoBox.left
      && oniBox.top < logoBox.bottom && oniBox.bottom > logoBox.top);
    if (!overlaps) {
      overlappingDiscord = false;
      return false;
    }
    if (overlappingDiscord || discordEncounterThisDrag) return true;
    overlappingDiscord = true;
    if (dragStart) {
      discordEncounterThisDrag = true;
      root.classList.add('is-spirit-impact');
    }
    const travelX = dragStart
      ? root.offsetLeft - dragStart.left
      : oniBox.left + oniBox.width / 2 - (logoBox.left + logoBox.width / 2);
    const travelY = dragStart
      ? root.offsetTop - dragStart.top
      : oniBox.top + oniBox.height / 2 - (logoBox.top + logoBox.height / 2);
    const travelDistance = Math.hypot(travelX, travelY);
    const escapeX = travelDistance ? travelX / travelDistance : 0;
    const escapeY = travelDistance ? travelY / travelDistance : 1;
    setPosition(
      root.offsetLeft - escapeX * 58,
      root.offsetTop - escapeY * 58,
      false
    );
    if (dragStart) {
      const nextSpirit = spirits[(spirits.indexOf(spirit) + 1) % spirits.length];
      setSpirit(nextSpirit);
      const badge = logo.closest('.discord-badge');
      if (badge) {
        badge.classList.add('is-friendly-rivalry');
        window.setTimeout(() => badge.classList.remove('is-friendly-rivalry'), 1100);
      }
    }
    return true;
  };
  const notifyWarriorContact = () => {
    const warrior = document.querySelector('#maledicta-lunita');
    const collided = resolveCharacterCollision(root, warrior);
    if (collided) document.dispatchEvent(new Event('maledicta:characters-repositioned'));
    if (!collided) {
      overlappingWarrior = false;
      return;
    }
    if (overlappingWarrior) return;
    overlappingWarrior = true;
    root.classList.add('is-character-bump');
    window.setTimeout(() => root.classList.remove('is-character-bump'), 700);
    document.dispatchEvent(new CustomEvent('maledicta:character-contact', { detail: { source: 'oni' } }));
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
      notifyWarriorContact();
      if (checkDiscordCollision()) return;
      if (root.offsetLeft === currentLeft && root.offsetTop === currentTop) return;
    }
  };

  if (!root.hidden && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
    setPosition(saved.left, saved.top, false);
  }

  root.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.oni-companion')) return;
    dragStart = {
      x: event.clientX,
      y: event.clientY,
      left: root.offsetLeft,
      top: root.offsetTop,
      pointerId: event.pointerId,
      pointerType: event.pointerType
    };
    moved = false;
    discordEncounterThisDrag = false;
    if (event.pointerType !== 'mouse') companion.setPointerCapture(event.pointerId);
  });
  const moveDrag = (event) => {
    if (!dragStart) return;
    if (event.pointerId !== undefined
      && (dragStart.pointerType === 'mouse' || event.pointerId !== dragStart.pointerId)) return;
    if (event.pointerId === undefined && (dragStart.pointerType !== 'mouse' || event.buttons !== 1)) return;
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (!moved) return;
    event.preventDefault();
    showSupportLink();
    root.classList.add('is-dragging');
    if (root.dataset.dragAnnounced !== 'true') {
      root.dataset.dragAnnounced = 'true';
      speakRandom(movementLines[spirit]);
    }
    moveToward(dragStart.left + dx, dragStart.top + dy);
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
      root.classList.add('is-recovering');
      window.setTimeout(() => root.classList.remove('is-recovering'), 650);
      companion.dataset.dragged = 'true';
      save();
      window.setTimeout(() => { delete companion.dataset.dragged; }, 0);
      if (!discordEncounterThisDrag) speakRandom(releaseLines[spirit]);
    }
    delete root.dataset.dragAnnounced;
    dragStart = null;
  };
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('mouseup', finishDrag);
  companion.addEventListener('click', () => {
    if (companion.dataset.dragged === 'true') return;
    showSupportLink();
    speakRandom(dialogueBanks[spirit]);
  });

  document.addEventListener('maledicta:character-contact', () => {
    if (root.hidden) return;
    const now = Date.now();
    if (now - lastWarriorDialogueAt < 10000) return;
    lastWarriorDialogueAt = now;
    root.classList.add('is-character-bump');
    window.setTimeout(() => root.classList.remove('is-character-bump'), 700);
    speakRandom(contactLines);
  });
  window.addEventListener('resize', () => {
    if (root.hidden) return;
    setPosition(root.offsetLeft, root.offsetTop);
    notifyWarriorContact();
    checkDiscordCollision();
    positionSpeech();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutonomousTimer();
      return;
    }
    if (root.hidden) return;
    lastInteractionAt = Date.now();
    startAutonomousTimer();
  });
  if (!root.hidden && (!Number.isFinite(saved.left) || !Number.isFinite(saved.top))) {
    const bottom = Number.parseFloat(window.getComputedStyle(root).bottom) || 0;
    setPosition(14, window.innerHeight - root.offsetHeight - bottom, false);
  }
  if (!root.hidden) checkDiscordCollision();
  startAutonomousTimer();
  if (!root.hidden) save();
};
