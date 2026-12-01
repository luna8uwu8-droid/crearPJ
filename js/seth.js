import { positionSpeechBubble } from './character-physics.js';

const STATE_PRIORITY = {
  idle: 1,
  escaping: 2,
  distracted: 3,
  caught: 4,
  discord: 5
};
const SENSING_RADIUS = 155;
const JOKE_INTERVAL = 180000;
const randomBetween = (min, max) => Math.round(min + Math.random() * (max - min));

const evasions = [
  '—¡Casi me atrapan! Digo… casi. Jajaja. Qué cerca estuvo de ser un momento incómodo para ustedes.',
  '—¿Me estaban persiguiendo? Jajaja… yo creí que estaban haciendo ejercicio.',
  '—¡Ja! ¡Intentaron atraparme! Muchachos, si quieren agarrar un enano, primero tienen que alcanzarlo.',
  '—¿Viste sus caras cuando me escapé? Jajaja… creo que les dolió más el orgullo que las piernas.',
  '—Me dijeron "¡alto!". Jajaja… qué gracioso. ¿Desde cuándo los enanos obedecemos órdenes?',
  '—¡Casi! ¡CASI! Jajaja… por un momento pensé que tendría que empezar a tomarme esto en serio.',
  '—¿Ese era su gran plan? Jajaja… he visto trampas para conejos más elaboradas.',
  '—Me persiguieron durante media hora. Jajaja… espero que al menos hayan quemado algunas calorías.',
  '—¿Querían atraparme? Jajaja… ¡qué ternura!',
  '—Yo corriendo, ustedes detrás… Jajaja… parecía una procesión religiosa, pero con menos dignidad.',
  '—¡Me escapé! ¡Jajaja! Y ni siquiera tuve que usar mi hacha. Qué desperdicio de oportunidad.',
  '—¿Sabés qué fue lo más difícil? No reírme mientras intentaban atraparme.',
  '—¡JAJAJA! ¡Me tenían rodeado! Bueno… eso creían.',
  '—La próxima vez pongan una trampa más grande. ¡Soy un enano, no una moneda!',
  '—Jajaja… me buscaron debajo de una mesa. ¿En serio? ¿Ese era el plan?',
  '—¡No pudieron atraparme! Y eso que les di ventaja. Soy demasiado generoso.',
  '—¿Escapar? No, no. Yo prefiero llamarlo "retirada estratégica con estilo".',
  '—Jajaja… corrieron tanto detrás mío que ahora deberían pagarme por el entrenamiento.',
  '—Me dijeron que no tenía escapatoria. Jajaja… eso también me lo dijeron antes de perderme de vista.',
  '—¡Qué decepción! Pensé que serían cazadores. Resultaron ser espectadores.',
  '—Jajaja… ¡me buscaron por todas partes! Y yo estaba literalmente detrás de ustedes.',
  '—¿Sabés cuál fue su error? Pensar que por ser bajito soy fácil de atrapar.',
  '—¡Jajaja! ¡El pequeño Seth vuelve a escapar! Empiezo a pensar que esto se me está convirtiendo en tradición.',
  '—Intentaron cerrarme el paso. Jajaja… olvidaron que los enanos conocemos muy bien los agujeros.',
  '—¡Me tenían acorralado! Jajaja… hasta que apareció una puerta. Qué tragedia para ustedes.',
  '—¿Querían atraparme vivo? Jajaja… deberían haber traído algo más rápido que sus piernas.',
  '—Jajaja… uno gritó "¡agárrenlo!". Todavía me estoy riendo de eso.',
  '—¡Miren quién sigue libre! Jajaja… y miren quién sigue buscando.',
  '—¿Ese era el famoso escuadrón de captura? Jajaja… pensé que venían a contarme un chiste.',
  '—Me siguieron hasta el callejón. Jajaja… gracias por llevarme directamente a mi salida.',
  '—¡JA! ¡Fallaron! No sé qué me gusta más: haber escapado o sus caras.',
  '—Jajaja… tengo que admitirlo: por un segundo pensé que me atrapaban. Después recordé que soy yo.',
  '—¿Cómo escapé? Con velocidad, inteligencia y una cantidad irresponsable de suerte. Jajaja.',
  '—¡Me perseguían como si les debiera dinero! Jajaja… aunque ahora que lo pienso, sí les debo dinero.',
  '—Intentaron agarrarme del brazo. Jajaja… ¡amigo, eso es exactamente lo que no tenés que hacer con un enano armado!',
  '—¡Casi me atrapan! Bueno… esa parte la vamos a omitir cuando cuente la historia.',
  '—Jajaja… corrí tan rápido que dejé atrás hasta mi dignidad.',
  '—¿Me perdieron? Jajaja… no. Yo decidí dejar de ser encontrado.',
  '—¡Qué emocionante! Una persecución, una trampa, un escape… y ustedes perdieron. Jajaja… excelente aventura.',
  '—Me buscaron durante horas. Jajaja… si me hubieran pedido ayuda, quizás los encontraba yo.',
  '—¡Intentaron atraparme por sorpresa! Jajaja… la sorpresa fue para ustedes.',
  '—No fue suerte. Fue habilidad. Jajaja… bueno, fue bastante suerte. Pero sonó mejor decir habilidad.',
  '—Jajaja… uno de ustedes todavía está mirando para el lado equivocado. ¡Estoy acá, campeón!',
  '—¡Me escapé de una docena de hombres! Jajaja… bueno, eran seis. Pero después de correr tanto parecían doce.',
  '—¿Querían encerrarme? Jajaja… muchachos, nací bajo tierra. Las paredes no me impresionan.',
  '—¡No pudieron atraparme! Jajaja… empiezo a sospechar que soy mucho más molesto de lo que pensaba.',
  '—La próxima vez traigan cadenas, redes, perros y un mago. Jajaja… así por lo menos me entretengo.',
  '—¡Seth: uno. Cazadores: cero! Jajaja… y eso que yo ni siquiera sabía que estábamos jugando.',
  '—¿Van a intentarlo otra vez? Jajaja… por favor, háganlo. Me estaba divirtiendo muchísimo.'
];

const jokes = [
  '—¿Por qué mataste al jefe final?\n—Por la recompensa.\n—¿Y la experiencia?\n—Jajaja… también me llevé una buena cantidad. De vergüenza.',
  'Entré al campo de batalla y pregunté:\n—¿Dónde está el jefe?\nMe señalaron una fortaleza enorme.\n—Ah… pensé que hablaban del jefe de mi trabajo. Jajaja.',
  '—¿Cuánto pagan por matar al dragón?\n—500 monedas.\n—¿Y por no matarlo?\n—Nada.\n—Jajaja… entonces entiendo por qué todos quieren ser héroes.',
  'Mi espada tiene nombre.\nSe llama "Último Recurso".\nJajaja… porque normalmente mi primer recurso es salir corriendo.',
  '—¿Por qué llevás tres pociones?\n—Una para curarme, otra por si me equivoco y otra para cuando vuelva a equivocarme.\nJajaja… soy muy estratégico.',
  'Me dijeron que el jefe final tenía una debilidad.\nResultó ser yo.\nJajaja… aparentemente soy bastante fácil de matar.',
  '—¿Cuántos soldados hacen falta para derrotar a un ogro?\n—Depende.\n—¿De qué?\n—De cuántos quieran volver vivos.\nJajaja… yo voto por todos.',
  'Encontré una espada mágica que hacía +10 de daño.\nLa vendí.\nJajaja… +10 de daño, pero +0 de inteligencia.',
  '—¿Qué tiraste contra el enemigo?\n—Una bola de fuego.\n—¿Y funcionó?\n—Sí.\n—¿Mucho daño?\n—A mi reputación, porque fallé la primera. Jajaja.',
  'El general dijo: "¡A la carga!"\nYo entendí "a la taberna".\nJajaja… todavía estoy esperando que alguien me corrija.',
  '—¿Por qué llevás armadura pesada?\n—Porque me dijeron que protegía mucho.\n—¿Y podés moverte?\n—Jajaja… eso ya es un detalle técnico.',
  'El jefe final tenía 800 puntos de vida.\nNosotros teníamos 800 puntos de optimismo.\nJajaja… duró menos el optimismo.',
  '—¿Qué hacés si el enemigo tiene resistencia al fuego?\n—Uso hielo.\n—¿Y si tiene resistencia al hielo?\n—Corro.\nJajaja… mi verdadera especialidad.',
  'Me dieron una misión para salvar el reino.\nPregunté si había recompensa.\nMe miraron mal.\n—¿Qué? Jajaja… el heroísmo no paga las reparaciones de la armadura.',
  '—¿Por qué atacaste al jefe sin esperar al grupo?\n—Porque tenía iniciativa.\nJajaja… demasiada iniciativa.',
  'El hechicero dijo que podía invocar un demonio.\nYo dije:\n—Yo también.\n—¿Cómo?\n—Me miro al espejo después de una batalla.\nJajaja.',
  '—¿Cuántas flechas llevás?\n—Veinte.\n—¿Y si necesitás más?\n—Jajaja… entonces empiezo a inventar que soy bueno con la espada.',
  'El jefe final me dijo:\n—¡Nunca podrás derrotarme!\nY yo respondí:\n—No sé… pero la recompensa me parece bastante convincente.\nJajaja.',
  '—¿Por qué peleás contra monstruos?\n—Por honor.\n—¿Y por qué aceptaste la recompensa?\n—Por honor… financiero.\nJajaja.',
  'Había un cofre protegido por siete trampas.\nAbrí el cofre.\nNo había nada.\nJajaja… finalmente encontré mi recompensa habitual.',
  '—¿Cuál es tu clase?\n—Guerrero.\n—¿Nivel?\n—Suficiente para saber cuándo correr.\nJajaja… todavía estoy perfeccionando la parte de pelear.',
  'Entramos a una mazmorra y vimos un cartel:\n"Peligro: muerte segura".\n—¿Qué hacemos?\n—Seguimos.\nJajaja… porque claramente sabemos leer, pero no tomar decisiones.',
  '—¿Por qué llevás un dado de veinte caras?\n—Para tomar decisiones importantes.\n—¿Y si sale mal?\n—Culpo al dado.\nJajaja… funciona perfectamente.',
  'Mi compañero sacó un resultado perfecto en una tirada.\nYo saqué el peor resultado posible.\nJajaja… por fin encontré algo en lo que soy constante.',
  '—¿Podés lanzar un hechizo?\n—Sí.\n—¿Cuál?\n—El de "por favor, que esto funcione".\nJajaja… todavía no me lo aprobaron.',
  'El jefe final tenía tres fases.\nNosotros también.\nPrimera: confianza.\nSegunda: miedo.\nTercera: correr.\nJajaja… progresión de personaje.',
  '—¿Qué pasa si fallás la tirada?\n—Nada.\n—¿Seguro?\n—No. Jajaja.',
  'Me dijeron que el enemigo tenía una CA altísima.\nYo pregunté si aceptaba débito.\nJajaja… aparentemente la armadura no era ese tipo de CA.',
  '—¿Cuánto daño hiciste?\n—Dos.\n—¿Y el enemigo?\n—Doscientos.\n—¿Cómo seguimos?\n—Con una historia muy corta. Jajaja.',
  'Mi espada +1 se rompió.\nAhora tengo una espada +0.\nJajaja… mi personaje tuvo desarrollo inverso.',
  '—¿Por qué atacaste al guardia?\n—Tenía cara de enemigo.\n—Era un comerciante.\n—Jajaja… por eso tenía tanto oro.',
  'Nos enfrentamos a un ejército de esqueletos.\nMi compañero dijo:\n—No tienen carne.\nYo respondí:\n—Perfecto, entonces no pueden comerse la cena que traje.\nJajaja… prioridades.',
  'El dragón preguntó:\n—¿Qué buscás en mi tesoro?\n—Una recompensa.\n—¿Por qué debería dártela?\n—Porque si no, tendré que matarte.\n—¿Eso es una amenaza?\n—No, es una oferta laboral.\nJajaja.',
  '—¿Qué clase de héroe sos?\n—Del tipo que revisa si el jefe tiene loot antes de empezar la pelea.\nJajaja… planificación estratégica.',
  'Me dijeron que el castillo estaba infestado de orcos.\nEntré igual.\nJajaja… porque aparentemente también estaba infestado de malas decisiones.',
  '—¿Por qué llevás una capa tan grande?\n—Para verme épico.\n—¿Funciona?\n—No sé. Jajaja… pero me tropiezo con ella con muchísimo estilo.',
  'El sacerdote me preguntó si quería una bendición.\nLe dije que sí.\n—¿Para qué?\n—Para que el jefe falle sus ataques.\nJajaja… la fe también necesita estrategia.',
  '—¿Tenés alguna habilidad especial?\n—Sí.\n—¿Cuál?\n—Sobrevivir con un punto de vida.\nJajaja… aunque no sé si es habilidad o negligencia.',
  'El jefe final gritó:\n—¡Yo soy la muerte!\nLe respondí:\n—¿Y pagás bien?\nJajaja… porque estoy considerando cambiar de profesión.',
  '—¿Por qué estás cubierto de sangre?\n—Maté al jefe final.\n—¿La sangre es tuya?\n—Jajaja… todavía estoy calculándolo.',
  'Encontré una armadura legendaria.\nMe quedaba chica.\nJajaja… derroté al jefe final pero fui derrotado por una tabla de talles.',
  '—¿Qué hacés cuando te rodean diez enemigos?\n—Grito.\n—¿Un grito de guerra?\n—No.\n—¿Entonces?\n—Jajaja… uno de auxilio.',
  'Mi personaje tiene una gran espada de dos manos.\nEl problema es que también necesita dos manos para abrir la puerta.\nJajaja… la vida del guerrero tiene sus limitaciones.',
  '—¿Cuánto tardaste en matar al jefe?\n—Tres horas.\n—¿Y cuánto tardaste en encontrar la salida?\n—Jajaja… todavía estoy en la mazmorra.',
  'Nos dijeron que el jefe era inmune a los ataques físicos.\nYo pregunté:\n—¿Y si lo insultamos?\nJajaja… había que probar todas las posibilidades.',
  '—¿Por qué llevás un mapa de la mazmorra?\n—Para no perderme.\n—¿Y por qué está en blanco?\n—Jajaja… es un mapa de confianza.',
  'El enemigo sacó un arma legendaria.\nYo saqué la mía.\nÉl tenía +5.\nYo tenía +1.\nJajaja… pero la mía tenía personalidad.',
  '—¿Cuál es tu estrategia contra el jefe final?\n—Primero le pego.\n—¿Y después?\n—Jajaja… improviso.\n—¿Y si no funciona?\n—Improviso con más miedo.',
  'Me preguntaron si estaba preparado para la guerra.\nDije que sí.\nMe preguntaron si tenía armadura, armas y provisiones.\n—No.\n—Entonces, ¿qué tenés?\n—Jajaja… una confianza completamente injustificada.',
  'El jefe final cayó derrotado frente a mí.\nMiré sus tesoros y dije:\n—Todo esto por una misión de 50 monedas…\nJajaja… la próxima vez voy a pedir aumento antes de salvar el mundo.',
  '¿Qué hace un vampiro con una azada?\n¡Sembrar el pánico!',
  '¿Por qué los enanos siempre están de mal humor?\nPorque hasta la hierba les toca los huevos.',
  'Un elfo va a comprar preservativos y el matasanos le dice:\n—¿Control?',
  'El elfo, alarmado, dice:\n—¡No, no! ¡Sin trol, sin trol!',
  '¿Cuál es el colmo de un serpentino?\nLos serpentinos no tienen colmos, tienen colmillos.'
];

const discordLines = [
  '—¡Tranquilos! ¡Estoy bien! Solo… no sabía que Discord tenía daño de retroceso. Jajaja.',
  '—¡MIERDA! Jajaja… creo que calculé mal la resistencia del enemigo.',
  '—¿Vieron eso? ¡Lo mandé a volar! …Jajaja… espera… ¿por qué el que está volando soy yo?',
  '—¡Fue totalmente intencional! Jajaja… bueno, no. Fue una pésima decisión.',
  '—¡¿QUIÉN LE PUSO ARMADURA AL LOGO?! Jajaja… esto no estaba en mis cálculos.',
  '—Jajaja… aprendí algo importante hoy: algunos logos se miran, no se golpean.',
  '—¡Mi martillo! ¡Mi orgullo! ¡Mis costillas! Jajaja… por suerte el orgullo se puede reconstruir.',
  '—¡Le di con toda mi fuerza! …Y aparentemente él tenía más. Jajaja.',
  '—¿Eso cuenta como golpe crítico? Porque técnicamente… yo recibí el crítico.',
  '—¡JAJAJA! ¡Funcionó! …Bueno, funcionó al revés. Jajaja.',
  '—Creo que acabo de descubrir una nueva mecánica: martillo contra logo, gana el logo.',
  '—¡No se preocupen! ¡Estoy perfectamente—!\n[Sale volando]\n\n—…¡ESTOY MENOS PERFECTAMENTE DE LO QUE PENSABA!',
  '—Jajaja… me dijeron que Discord era para comunicarse. Yo decidí pegarle. Creo que el problema fui yo.',
  '—¡¿Por qué pesa tanto ese logo?! ¡Es un dibujito! Jajaja… ¡UN DIBUJITO QUE CASI ME MATA!',
  '—Bueno… al menos ahora sabemos que funciona.\n\n—¿Qué funciona?\n\n—El logo. Jajaja… mi martillo claramente no.',
  '—¡Seth, qué hiciste!\n\n—Nada grave.\n\n—¡Saliste disparado diez metros!\n\n—Jajaja… dije nada grave, no nada humillante.',
  '—Jajaja… creo que mi personaje acaba de descubrir qué pasa cuando no se hace una tirada de inteligencia.',
  '—¡Fue un experimento científico!\n\n—¿Y qué descubriste?\n\n—Que no debo volver a hacerlo. Jajaja.',
  '—Bueno… oficialmente declaro que el logo es un jefe final. Jajaja… y yo acabo de perder la primera fase.'
];

let requestedVisibility = false;
let applyVisibility = () => {};

export const setSethVisibility = (visible) => {
  requestedVisibility = visible;
  applyVisibility(visible && !document.hidden);
};

export const initializeSeth = () => {
  if (document.querySelector('#maledicta-seth')) return;

  const root = document.createElement('div');
  root.id = 'maledicta-seth';
  root.className = 'seth-character';
  root.hidden = true;
  root.innerHTML = `
    <button class="seth-companion" type="button" aria-label="Seth, enano escurridizo. Solo se lo puede atrapar cuando se distrae." aria-describedby="seth-speech">
      <span class="seth-alert-mark" aria-hidden="true">!</span>
      <img src="./assets/maledicta/mascota/seth.svg" alt="" width="190" height="210" draggable="false" />
    </button>
  `;
  const speech = document.createElement('div');
  speech.id = 'seth-speech';
  speech.className = 'seth-speech';
  speech.hidden = true;
  speech.setAttribute('role', 'status');
  speech.setAttribute('aria-live', 'polite');
  document.body.append(root, speech);

  const companion = root.querySelector('.seth-companion');
  const badge = document.querySelector('.discord-badge');
  let state = 'idle';
  let active = false;
  let positioned = false;
  let movementFrame = null;
  let activePointerId = null;
  let dragOffset = { x: 0, y: 0 };
  let lastPointer = { x: -1000, y: -1000 };
  let nextEscapeAt = 0;
  let jokeInterval = null;
  let pendingJoke = false;
  let jokeActive = false;
  let jokeFinished = false;
  let currentJoke = '';
  let jokeEndsAt = 0;
  let lastEvasion = '';
  let lastJoke = '';
  let lastDiscordLine = '';
  let bubbleTimer = null;
  let jokeTimer = null;
  let roamTimer = null;
  let discordTimer = null;
  let timers = new Set();
  let impactBurst = null;

  const transition = (next, force = false) => {
    if (!force && STATE_PRIORITY[next] < STATE_PRIORITY[state]) return false;
    state = next;
    root.dataset.state = next;
    return true;
  };
  const schedule = (callback, delay) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      if (active) callback();
    }, delay);
    timers.add(timer);
    return timer;
  };
  const clearTimer = (timer) => {
    if (timer === null) return;
    window.clearTimeout(timer);
    timers.delete(timer);
  };
  const clearAllTimers = () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
    if (jokeInterval !== null) window.clearInterval(jokeInterval);
    jokeInterval = null;
    bubbleTimer = null;
    jokeTimer = null;
    roamTimer = null;
    discordTimer = null;
  };
  const clampPosition = (left, top) => {
    const maxLeft = Math.max(12, window.innerWidth - root.offsetWidth - 12);
    const maxTop = Math.max(12, window.innerHeight - root.offsetHeight - 12);
    const minTop = Math.min(78, maxTop);
    return {
      left: Math.max(12, Math.min(maxLeft, left)),
      top: Math.max(minTop, Math.min(maxTop, top))
    };
  };
  const positionSpeech = () => {
    positionSpeechBubble(
      speech,
      root,
      [
        document.querySelector('.mascot-speech'),
        document.querySelector('.oni-speech')
      ],
      '--seth-tail-offset'
    );
  };
  const setPosition = (left, top) => {
    const position = clampPosition(left, top);
    root.style.left = `${position.left}px`;
    root.style.top = `${position.top}px`;
    root.style.right = 'auto';
    root.style.bottom = 'auto';
    if (!speech.hidden) positionSpeech();
  };
  const cancelMovement = () => {
    if (movementFrame !== null) window.cancelAnimationFrame(movementFrame);
    movementFrame = null;
    root.classList.remove('is-running', 'is-roaming', 'is-alerted');
  };
  const animateTo = (left, top, duration, mode, onComplete) => {
    cancelMovement();
    const startLeft = root.offsetLeft;
    const startTop = root.offsetTop;
    const target = clampPosition(left, top);
    const distance = Math.hypot(target.left - startLeft, target.top - startTop);
    if (distance < 1) {
      setPosition(target.left, target.top);
      onComplete();
      return;
    }

    const startTime = performance.now();
    root.classList.add('is-running');
    if (mode === 'roam') root.classList.add('is-roaming');
    const tick = (now) => {
      if (!active || (mode === 'discord' && state !== 'discord')
        || (mode === 'escape' && state !== 'escaping')
        || (mode === 'roam' && state !== 'idle')) {
        movementFrame = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = mode === 'escape' || mode === 'discord'
        ? 1 - Math.pow(1 - progress, 3)
        : progress * progress * (3 - 2 * progress);
      setPosition(
        startLeft + (target.left - startLeft) * eased,
        startTop + (target.top - startTop) * eased
      );
      if (progress < 1) {
        movementFrame = window.requestAnimationFrame(tick);
        return;
      }
      movementFrame = null;
      root.classList.remove('is-running', 'is-roaming', 'is-approaching');
      setPosition(target.left, target.top);
      onComplete();
    };
    movementFrame = window.requestAnimationFrame(tick);
  };
  const chooseDifferent = (bank, previous) => {
    const choices = bank.filter((entry) => entry !== previous);
    return choices[Math.floor(Math.random() * choices.length)] || bank[0];
  };
  const say = (text, duration) => {
    clearTimer(bubbleTimer);
    speech.textContent = text;
    speech.hidden = false;
    positionSpeech();
    bubbleTimer = schedule(() => {
      speech.hidden = true;
      speech.textContent = '';
      bubbleTimer = null;
    }, duration);
  };
  const clearBubble = () => {
    clearTimer(bubbleTimer);
    bubbleTimer = null;
    speech.hidden = true;
    speech.textContent = '';
  };
  const intersectsCharacter = (left, top) => {
    const lunita = document.querySelector('#maledicta-lunita');
    if (!lunita || lunita.hidden) return false;
    const target = {
      left,
      right: left + root.offsetWidth,
      top,
      bottom: top + root.offsetHeight
    };
    const other = lunita.getBoundingClientRect();
    return target.left < other.right && target.right > other.left
      && target.top < other.bottom && target.bottom > other.top;
  };
  const chooseEscapeTarget = (pointerX, pointerY) => {
    const bounds = root.getBoundingClientRect();
    let dx = bounds.left + bounds.width / 2 - pointerX;
    let dy = bounds.top + bounds.height / 2 - pointerY;
    if (Math.hypot(dx, dy) < 1) {
      const angle = Math.random() * Math.PI * 2;
      dx = Math.cos(angle);
      dy = Math.sin(angle);
    }
    const baseAngle = Math.atan2(dy, dx);
    const turns = [-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95, 1.28, -1.28];
    const travel = randomBetween(205, 340);
    let best = null;
    turns.forEach((turn) => {
      const angle = baseAngle + turn;
      const position = clampPosition(
        bounds.left + Math.cos(angle) * travel,
        bounds.top + Math.sin(angle) * travel
      );
      const centerX = position.left + root.offsetWidth / 2;
      const centerY = position.top + root.offsetHeight / 2;
      const score = Math.hypot(centerX - pointerX, centerY - pointerY)
        - (intersectsCharacter(position.left, position.top) ? 250 : 0);
      if (!best || score > best.score) best = { ...position, score };
    });
    return best;
  };
  const chooseRoamTarget = () => {
    const margin = 24;
    const maxLeft = Math.max(margin, window.innerWidth - root.offsetWidth - margin);
    const maxTop = Math.max(78, window.innerHeight - root.offsetHeight - margin);
    let best = null;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const position = {
        left: randomBetween(margin, maxLeft),
        top: randomBetween(Math.min(78, maxTop), maxTop)
      };
      const centerX = position.left + root.offsetWidth / 2;
      const centerY = position.top + root.offsetHeight / 2;
      const score = Math.hypot(centerX - lastPointer.x, centerY - lastPointer.y)
        - (intersectsCharacter(position.left, position.top) ? 250 : 0);
      if (!best || score > best.score) best = { ...position, score };
    }
    return best;
  };
  const scheduleRoam = () => {
    clearTimer(roamTimer);
    roamTimer = null;
    if (!active || state !== 'idle') return;
    roamTimer = schedule(() => {
      roamTimer = null;
      if (state !== 'idle') return;
      const target = chooseRoamTarget();
      animateTo(target.left, target.top, randomBetween(1400, 2300), 'roam', scheduleRoam);
    }, randomBetween(5000, 9000));
  };
  const handlePendingEvents = () => {
    if (!active || state !== 'idle') return;
    if (pendingJoke) {
      pendingJoke = false;
      beginDistraction();
      return;
    }
    const bounds = root.getBoundingClientRect();
    if (Math.hypot(
      bounds.left + bounds.width / 2 - lastPointer.x,
      bounds.top + bounds.height / 2 - lastPointer.y
    ) < SENSING_RADIUS) {
      triggerEscape(lastPointer.x, lastPointer.y, true);
      return;
    }
    scheduleRoam();
  };
  const triggerEscape = (pointerX, pointerY, force = false) => {
    if (!active || (state !== 'idle' && state !== 'escaping')) return;
    if (!force && Date.now() < nextEscapeAt) return;
    const bounds = root.getBoundingClientRect();
    const distance = Math.hypot(
      bounds.left + bounds.width / 2 - pointerX,
      bounds.top + bounds.height / 2 - pointerY
    );
    if (!force && distance >= (window.innerWidth < 600 ? 128 : SENSING_RADIUS)) return;
    nextEscapeAt = Date.now() + 620;
    clearTimer(roamTimer);
    roamTimer = null;
    cancelMovement();
    if (!transition('escaping')) return;
    root.classList.add('is-alerted', 'is-running');
    const phrase = chooseDifferent(evasions, lastEvasion);
    lastEvasion = phrase;
    say(phrase, Math.max(4200, Math.min(6800, phrase.length * 28)));
    const target = chooseEscapeTarget(pointerX, pointerY);
    animateTo(target.left, target.top, randomBetween(520, 790), 'escape', () => {
      root.classList.remove('is-alerted');
      transition('idle', true);
      handlePendingEvents();
    });
  };
  const finishDistraction = () => {
    if (!jokeActive) return;
    jokeActive = false;
    jokeFinished = true;
    jokeTimer = null;
    jokeEndsAt = 0;
    root.classList.remove('is-distracted');
    if (state === 'distracted') {
      transition('idle', true);
      handlePendingEvents();
    }
  };
  const beginDistraction = () => {
    if (!active || jokeActive) return;
    if (state === 'discord' || state === 'caught') {
      pendingJoke = true;
      return;
    }
    clearTimer(roamTimer);
    roamTimer = null;
    cancelMovement();
    if (!transition('distracted')) return;
    jokeActive = true;
    jokeFinished = false;
    currentJoke = chooseDifferent(jokes, lastJoke);
    lastJoke = currentJoke;
    const duration = Math.max(8500, Math.min(24000, currentJoke.length * 43));
    jokeEndsAt = Date.now() + duration;
    root.classList.add('is-distracted');
    say(currentJoke, duration);
    jokeTimer = schedule(finishDistraction, duration);
  };
  const scheduleDiscordEncounter = () => {
    clearTimer(discordTimer);
    discordTimer = schedule(() => {
      discordTimer = null;
      const currentBadge = document.querySelector('.discord-badge');
      if (!currentBadge || getComputedStyle(currentBadge).display === 'none') {
        scheduleDiscordEncounter();
        return;
      }
      startDiscordEncounter();
    }, randomBetween(52000, 76000));
  };
  const startDiscordEncounter = () => {
    if (!active || state === 'discord') return;
    const currentBadge = document.querySelector('.discord-badge');
    if (!currentBadge || getComputedStyle(currentBadge).display === 'none') {
      scheduleDiscordEncounter();
      return;
    }
    clearTimer(roamTimer);
    roamTimer = null;
    cancelMovement();
    if (activePointerId !== null) {
      if (companion.hasPointerCapture(activePointerId)) {
        companion.releasePointerCapture(activePointerId);
      }
      activePointerId = null;
    }
    root.classList.remove('is-caught', 'is-distracted');
    if (!transition('discord')) return;
    const badgeBox = currentBadge.getBoundingClientRect();
    const approach = clampPosition(
      badgeBox.left + badgeBox.width / 2 - root.offsetWidth / 2,
      badgeBox.bottom + 10
    );
    root.classList.add('is-discord-event', 'is-approaching');
    animateTo(approach.left, approach.top, 920, 'discord', () => {
      root.classList.remove('is-approaching');
      root.classList.add('is-hammering');
      schedule(() => {
        root.classList.remove('is-hammering');
        root.classList.add('is-recoiling');
        currentBadge.classList.add('is-seth-struck');
        if (!impactBurst) {
          impactBurst = document.createElement('span');
          impactBurst.className = 'seth-impact-burst';
          impactBurst.setAttribute('aria-hidden', 'true');
          currentBadge.append(impactBurst);
        }
        schedule(() => currentBadge.classList.remove('is-seth-struck'), 1000);
        const phrase = chooseDifferent(discordLines, lastDiscordLine);
        lastDiscordLine = phrase;
        say(phrase, 7600);
        const characterBox = root.getBoundingClientRect();
        const targetDx = characterBox.left + characterBox.width / 2
          - (badgeBox.left + badgeBox.width / 2);
        const targetDy = characterBox.top + characterBox.height / 2
          - (badgeBox.top + badgeBox.height / 2);
        const magnitude = Math.hypot(targetDx, targetDy) || 1;
        const distance = Math.min(390, Math.max(260, Math.min(window.innerWidth, window.innerHeight) * 0.42));
        const landing = clampPosition(
          root.offsetLeft + targetDx / magnitude * distance,
          root.offsetTop + targetDy / magnitude * distance + 80
        );
        animateTo(landing.left, landing.top, 980, 'discord', () => {
          root.classList.remove('is-recoiling', 'is-discord-event');
          root.classList.add('is-recovering');
          schedule(() => {
            root.classList.remove('is-recovering');
            const remainingJokeTime = jokeEndsAt - Date.now();
            if (jokeActive && !jokeFinished && remainingJokeTime > 0) {
              transition('distracted', true);
              root.classList.add('is-distracted');
              say(currentJoke, remainingJokeTime);
            } else {
              if (jokeActive && !jokeFinished) finishDistraction();
              transition('idle', true);
              handlePendingEvents();
            }
            scheduleDiscordEncounter();
          }, 780);
        });
      }, 520);
    });
  };
  const onPointerMove = (event) => {
    if (!active) return;
    lastPointer = { x: event.clientX, y: event.clientY };
    triggerEscape(event.clientX, event.clientY);
  };
  const onPointerDown = (event) => {
    if (!active || state !== 'distracted' || !event.target.closest('.seth-companion')) return;
    event.preventDefault();
    clearTimer(roamTimer);
    roamTimer = null;
    cancelMovement();
    if (!transition('caught')) return;
    activePointerId = event.pointerId;
    const bounds = root.getBoundingClientRect();
    dragOffset = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    companion.setPointerCapture(event.pointerId);
    root.classList.add('is-caught');
  };
  const onDragMove = (event) => {
    if (!active || state !== 'caught' || event.pointerId !== activePointerId) return;
    event.preventDefault();
    setPosition(event.clientX - dragOffset.x, event.clientY - dragOffset.y);
  };
  const onPointerUp = (event) => {
    if (state !== 'caught' || event.pointerId !== activePointerId) return;
    if (companion.hasPointerCapture(event.pointerId)) companion.releasePointerCapture(event.pointerId);
    activePointerId = null;
    root.classList.remove('is-caught');
    if (jokeActive && !jokeFinished) {
      transition('distracted', true);
      root.classList.add('is-distracted');
      return;
    }
    transition('idle', true);
    handlePendingEvents();
  };
  const onResize = () => {
    if (!active) return;
    setPosition(root.offsetLeft, root.offsetTop);
  };
  const activate = () => {
    if (active) return;
    active = true;
    root.hidden = false;
    if (!positioned) {
      setPosition(
        window.innerWidth - root.offsetWidth - 24,
        window.innerHeight - root.offsetHeight - 88
      );
      positioned = true;
    } else {
      setPosition(root.offsetLeft, root.offsetTop);
    }
    transition('idle', true);
    jokeInterval = window.setInterval(() => {
      if (state === 'caught' || state === 'discord' || state === 'distracted') {
        pendingJoke = true;
        return;
      }
      beginDistraction();
    }, JOKE_INTERVAL);
    scheduleDiscordEncounter();
    scheduleRoam();
  };
  const deactivate = () => {
    if (!active && root.hidden) return;
    active = false;
    clearAllTimers();
    cancelMovement();
    if (activePointerId !== null && companion.hasPointerCapture(activePointerId)) {
      companion.releasePointerCapture(activePointerId);
    }
    activePointerId = null;
    state = 'idle';
    root.dataset.state = state;
    root.classList.remove(
      'is-alerted',
      'is-distracted',
      'is-caught',
      'is-discord-event',
      'is-approaching',
      'is-hammering',
      'is-recoiling',
      'is-recovering'
    );
    if (badge) badge.classList.remove('is-seth-struck');
    pendingJoke = false;
    jokeActive = false;
    jokeFinished = false;
    jokeEndsAt = 0;
    clearBubble();
    root.hidden = true;
  };
  applyVisibility = (visible) => {
    if (visible) activate();
    else deactivate();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    applyVisibility(requestedVisibility && !document.hidden);
  });
  applyVisibility(requestedVisibility && !document.hidden);
};
