type Frame = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;
type Size = { width: number; height: number };
type Point = { x: number; y: number };

export function popupPosition(frame: Frame, popup: Size, anchor: Point): Point {
  const pad = 10;
  const gap = 18;
  const minX = frame.left + pad;
  const maxX = Math.max(minX, frame.right - pad - popup.width);
  const minY = frame.top + pad;
  const maxY = Math.max(minY, frame.bottom - pad - popup.height);
  const centerX = anchor.x - popup.width / 2;
  const centerY = anchor.y - popup.height / 2;
  const above = anchor.y - gap - popup.height;
  const below = anchor.y + gap;
  const right = anchor.x + gap;
  const left = anchor.x - gap - popup.width;
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

  if (above >= minY) return { x: clamp(centerX, minX, maxX), y: clamp(above, minY, maxY) };
  if (below <= maxY) return { x: clamp(centerX, minX, maxX), y: clamp(below, minY, maxY) };
  if (right <= maxX) return { x: clamp(right, minX, maxX), y: clamp(centerY, minY, maxY) };
  if (left >= minX) return { x: clamp(left, minX, maxX), y: clamp(centerY, minY, maxY) };
  return { x: clamp(centerX, minX, maxX), y: clamp(centerY, minY, maxY) };
}

export function unobstructedPopupFrame(frame: Frame, obstacles: Frame[], anchor?: Point, popup?: Size): Frame {
  let area = frame;
  for (const obstacle of obstacles) {
    if (obstacle.left >= area.right || obstacle.right <= area.left || obstacle.top >= area.bottom || obstacle.bottom <= area.top) continue;
    const candidates = [
      { ...area, right: Math.min(area.right, obstacle.left) },
      { ...area, left: Math.max(area.left, obstacle.right) },
      { ...area, bottom: Math.min(area.bottom, obstacle.top) },
      { ...area, top: Math.max(area.top, obstacle.bottom) },
    ].filter(rect => rect.right - rect.left >= 280 && rect.bottom - rect.top >= 160);
    const size = (rect: Frame) => (rect.right - rect.left) * (rect.bottom - rect.top);
    const fitting = popup ? candidates.filter(rect => rect.right - rect.left >= popup.width + 20 && rect.bottom - rect.top >= popup.height + 20) : [];
    const choices = fitting.length ? fitting : candidates;
    const distance = (rect: Frame) => {
      if (!anchor) return 0;
      return Math.hypot(Math.max(rect.left - anchor.x, 0, anchor.x - rect.right), Math.max(rect.top - anchor.y, 0, anchor.y - rect.bottom));
    };
    if (choices.length) area = choices.reduce((best, rect) =>
      distance(rect) < distance(best) || (distance(rect) === distance(best) && size(rect) > size(best)) ? rect : best);

  }
  return area;
}

/** Keep popups inside the map's visible application area as their content changes. */
export function observeMapPopup(container: HTMLElement, element: HTMLElement, getAnchor: () => Point | undefined, subscribe: (place: () => void) => () => void) {
  const usesGlPosition = element.classList.contains('mapboxgl-popup') || element.classList.contains('maplibregl-popup');
  if (usesGlPosition) element.classList.add('nffis-popup-controlled');
  const place = () => {
    if (!element.isConnected || !container.isConnected) return;
    const anchor = getAnchor();
    if (!anchor) return;
    const bounds = container.getBoundingClientRect();
    const viewport = window.visualViewport;
    const frame = {
      left: Math.max(bounds.left, viewport?.offsetLeft ?? 0),
      top: Math.max(bounds.top, viewport?.offsetTop ?? 0),
      right: Math.min(bounds.right, (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth)),
      bottom: Math.min(bounds.bottom, (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight)),
    };
    // Reserve the upper map controls and whichever navigation bar is visible.
    frame.top += Math.min(64, Math.max(0, (frame.bottom - frame.top) / 4));
    for (const nav of document.querySelectorAll('nav')) {
      const rect = nav.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      if (rect.width >= frame.right - frame.left - 1 && rect.top > frame.top && rect.top < frame.bottom) frame.bottom = rect.top;
      else if (rect.left <= frame.left && rect.right > frame.left && rect.height >= frame.bottom - frame.top) frame.left = rect.right;
    }
    const obstacles = Array.from(document.querySelectorAll('[data-map-popup-obstacle]'), node => node.getBoundingClientRect())
      .filter(rect => rect.width > 0 && rect.height > 0);
    const screenAnchor = { x: bounds.left + anchor.x, y: bounds.top + anchor.y };
    const naturalSize = { width: element.offsetWidth, height: element.offsetHeight };
    const available = unobstructedPopupFrame(frame, obstacles, screenAnchor, naturalSize);
    element.style.setProperty('--nffis-popup-max-height', `${Math.max(48, available.bottom - available.top - 36)}px`);
    element.style.setProperty('--nffis-popup-max-width', `${Math.max(80, available.right - available.left - 24)}px`);
    if (usesGlPosition) {
      // GL recomputes its inline transform after content and camera updates.
      // Own the final transform so a delayed native update cannot add a second offset.
      const position = popupPosition(available, { width: element.offsetWidth, height: element.offsetHeight }, screenAnchor);
      element.style.setProperty('--nffis-popup-x', `${position.x - bounds.left}px`);
      element.style.setProperty('--nffis-popup-y', `${position.y - bounds.top}px`);
      element.classList.add('nffis-popup-repositioned');
    } else {
      element.style.translate = '';
      const natural = element.getBoundingClientRect();
      const position = popupPosition(available, natural, screenAnchor);
      const x = position.x - natural.left;
      const y = position.y - natural.top;
      element.style.translate = `${x}px ${y}px`;
      element.classList.toggle('nffis-popup-repositioned', Math.abs(x) > 8 || Math.abs(y) > 30);
    }
  };
  const observer = new ResizeObserver(place);
  observer.observe(container);
  observer.observe(element);
  document.querySelectorAll('[data-map-popup-obstacle]').forEach(node => observer.observe(node));
  const unsubscribe = subscribe(place);
  window.addEventListener('resize', place);
  window.visualViewport?.addEventListener('resize', place);
  window.visualViewport?.addEventListener('scroll', place);
  place();
  return () => {
    observer.disconnect();
    unsubscribe();
    window.removeEventListener('resize', place);
    window.visualViewport?.removeEventListener('resize', place);
    window.visualViewport?.removeEventListener('scroll', place);
    element.style.translate = '';
    element.style.removeProperty('--nffis-popup-max-height');
    element.style.removeProperty('--nffis-popup-max-width');
    element.style.removeProperty('--nffis-popup-x');
    element.style.removeProperty('--nffis-popup-y');
    element.classList.remove('nffis-popup-repositioned', 'nffis-popup-controlled');
  };
}
