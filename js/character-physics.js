const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const resolveCharacterCollision = (first, second) => {
  if (!first || !second || !first.isConnected || !second.isConnected) return false;

  const firstBox = first.getBoundingClientRect();
  const secondBox = second.getBoundingClientRect();
  const overlapX = Math.min(firstBox.right, secondBox.right) - Math.max(firstBox.left, secondBox.left);
  const overlapY = Math.min(firstBox.bottom, secondBox.bottom) - Math.max(firstBox.top, secondBox.top);
  if (overlapX <= 0 || overlapY <= 0) return false;

  const horizontal = overlapX <= overlapY;

  const place = (element, left, top) => {
    const maxLeft = Math.max(8, window.innerWidth - element.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - element.offsetHeight - 8);
    element.style.left = `${clamp(left, 8, maxLeft)}px`;
    element.style.top = `${clamp(top, 8, maxTop)}px`;
    element.style.right = 'auto';
    element.style.bottom = 'auto';
  };

  const separate = (useHorizontal) => {
    const firstStart = useHorizontal ? firstBox.left : firstBox.top;
    const secondStart = useHorizontal ? secondBox.left : secondBox.top;
    const firstExtent = useHorizontal ? first.offsetWidth : first.offsetHeight;
    const secondExtent = useHorizontal ? second.offsetWidth : second.offsetHeight;
    const viewportExtent = useHorizontal ? window.innerWidth : window.innerHeight;
    const firstAxisCenter = useHorizontal
      ? firstBox.left + firstBox.width / 2
      : firstBox.top + firstBox.height / 2;
    const secondAxisCenter = useHorizontal
      ? secondBox.left + secondBox.width / 2
      : secondBox.top + secondBox.height / 2;
    const firstDirection = firstAxisCenter <= secondAxisCenter ? -1 : 1;
    const secondDirection = -firstDirection;
    const overlap = useHorizontal ? overlapX : overlapY;
    const firstCapacity = firstDirection < 0
      ? firstStart - 8
      : viewportExtent - firstExtent - 8 - firstStart;
    const secondCapacity = secondDirection < 0
      ? secondStart - 8
      : viewportExtent - secondExtent - 8 - secondStart;
    const required = overlap + 6;
    let firstMove = Math.min(required / 2, Math.max(0, firstCapacity));
    let secondMove = Math.min(required / 2, Math.max(0, secondCapacity));
    let remaining = required - firstMove - secondMove;
    const extraFirst = Math.min(remaining, Math.max(0, firstCapacity - firstMove));
    firstMove += extraFirst;
    remaining -= extraFirst;
    secondMove += Math.min(remaining, Math.max(0, secondCapacity - secondMove));
    if (firstMove + secondMove < required) return false;

    const firstNext = firstStart + firstDirection * firstMove;
    const secondNext = secondStart + secondDirection * secondMove;
    place(first, useHorizontal ? firstNext : firstBox.left, useHorizontal ? firstBox.top : firstNext);
    place(second, useHorizontal ? secondNext : secondBox.left, useHorizontal ? secondBox.top : secondNext);
    return true;
  };

  if (!separate(horizontal)) separate(!horizontal);
  return true;
};

export const positionCharacterActionLink = (link, characterImage) => {
  const imageBox = characterImage.getBoundingClientRect();
  const linkWidth = link.offsetWidth;
  const linkHeight = link.offsetHeight;
  const viewportWidth = document.documentElement.clientWidth;
  const maxLeft = Math.max(8, viewportWidth - linkWidth - 8);
  const maxTop = Math.max(0, window.innerHeight - linkHeight);
  let top = imageBox.bottom - 7;
  if (top + linkHeight > window.innerHeight) {
    top = imageBox.top - linkHeight - 4;
  }
  link.style.left = `${Math.max(8, Math.min(maxLeft, imageBox.left + imageBox.width / 2 - linkWidth / 2))}px`;
  link.style.top = `${Math.max(0, Math.min(maxTop, top))}px`;
};

export const positionSpeechBubble = (speech, character, otherSpeech, tailOffsetProperty) => {
  if (speech.hidden) return;

  const margin = 10;
  const gap = 12;
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  const characterBox = character.getBoundingClientRect();
  const bubbleBox = speech.getBoundingClientRect();
  const otherBoxes = (Array.isArray(otherSpeech) ? otherSpeech : [otherSpeech])
    .filter((item) => item && !item.hidden)
    .map((item) => item.getBoundingClientRect());
  const bubbleWidth = bubbleBox.width;
  const bubbleHeight = bubbleBox.height;
  const centerX = characterBox.left + characterBox.width / 2;
  const centerY = characterBox.top + characterBox.height / 2;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const centeredLeft = clamp(centerX - bubbleWidth / 2, margin, viewportWidth - bubbleWidth - margin);
  const centeredTop = clamp(centerY - bubbleHeight / 2, margin, viewportHeight - bubbleHeight - margin);
  const candidates = [
    { anchor: 'top', left: centeredLeft, top: characterBox.top - bubbleHeight - gap },
    { anchor: 'bottom', left: centeredLeft, top: characterBox.bottom + gap },
    { anchor: 'left', left: characterBox.left - bubbleWidth - gap, top: centeredTop },
    { anchor: 'right', left: characterBox.right + gap, top: centeredTop }
  ];
  const rect = ({ left, top }) => ({ left, top, right: left + bubbleWidth, bottom: top + bubbleHeight });
  const overlapArea = (first, second) => {
    if (!second) return 0;
    const width = Math.max(0, Math.min(first.right, second.right) - Math.max(first.left, second.left));
    const height = Math.max(0, Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top));
    return width * height;
  };
  const overlapAreaWithOthers = (box) => otherBoxes.reduce(
    (total, otherBox) => total + overlapArea(box, otherBox),
    0
  );
  const fits = (candidate) => {
    const box = rect(candidate);
    return candidate.left >= margin
      && candidate.top >= margin
      && box.right <= viewportWidth - margin
      && box.bottom <= viewportHeight - margin
      && overlapArea(box, characterBox) === 0
      && overlapAreaWithOthers(box) === 0;
  };
  let placement = candidates.find(fits);

  if (!placement) {
    const maxLeft = Math.max(margin, viewportWidth - bubbleWidth - margin);
    const maxTop = Math.max(margin, viewportHeight - bubbleHeight - margin);
    const fallback = [];
    const addFallback = (left, top) => {
      const position = {
        left: clamp(left, margin, maxLeft),
        top: clamp(top, margin, maxTop)
      };
      if (!fallback.some((item) => item.left === position.left && item.top === position.top)) {
        fallback.push(position);
      }
    };

    candidates.forEach(({ left, top }) => addFallback(left, top));
    [margin, centeredLeft, maxLeft].forEach((left) => {
      [margin, centeredTop, maxTop].forEach((top) => addFallback(left, top));
    });
    otherBoxes.forEach((otherBox) => {
      addFallback(otherBox.left, otherBox.top - bubbleHeight - gap);
      addFallback(otherBox.left, otherBox.bottom + gap);
      addFallback(otherBox.left - bubbleWidth - gap, otherBox.top);
      addFallback(otherBox.right + gap, otherBox.top);
    });

    placement = fallback.reduce((best, candidate) => {
      const box = rect(candidate);
      const score = overlapAreaWithOthers(box) * 1000000
        + overlapArea(box, characterBox) * 1000
        + Math.hypot(candidate.left + bubbleWidth / 2 - centerX, candidate.top + bubbleHeight / 2 - centerY);
      return !best || score < best.score ? { ...candidate, score } : best;
    }, null);
  }

  let anchor = placement.anchor;
  if (!anchor) {
    const box = rect(placement);
    if (box.bottom <= characterBox.top) anchor = 'top';
    else if (box.top >= characterBox.bottom) anchor = 'bottom';
    else if (box.right <= characterBox.left) anchor = 'left';
    else if (box.left >= characterBox.right) anchor = 'right';
    else anchor = box.top + bubbleHeight / 2 <= centerY ? 'top' : 'bottom';
  }

  speech.style.left = `${placement.left}px`;
  speech.style.top = `${placement.top}px`;
  speech.dataset.anchor = anchor;
  const tailOffset = anchor === 'top' || anchor === 'bottom'
    ? clamp(centerX - placement.left, 14, bubbleWidth - 14)
    : clamp(centerY - placement.top, 14, bubbleHeight - 14);
  speech.style.setProperty(tailOffsetProperty, `${tailOffset}px`);
};
