import { useEffect } from 'react';
import type { PopupEvent } from 'leaflet';
import { useMap } from 'react-leaflet';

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

export function LeafletPopupPlacement() {
  const map = useMap();
  useEffect(() => {
    let cleanup = () => {};
    const open = ({ popup }: PopupEvent) => {
      cleanup();
      const element = popup.getElement();
      const container = map.getContainer();
      if (!element) return;
      const place = () => {
        const coordinate = popup.getLatLng();
        if (!coordinate) return;
        const frame = container.getBoundingClientRect();
        const point = map.latLngToContainerPoint(coordinate);
        element.style.translate = '';
        const natural = element.getBoundingClientRect();
        const position = popupPosition(frame, natural, { x: frame.left + point.x, y: frame.top + point.y });
        const x = position.x - natural.left;
        const y = position.y - natural.top;
        element.style.translate = `${x}px ${y}px`;
        element.classList.toggle('nffis-popup-repositioned', Math.abs(x) > 8 || Math.abs(y) > 30);
      };
      const observer = new ResizeObserver(place);
      observer.observe(container);
      observer.observe(element);
      map.on('move', place);
      place();
      cleanup = () => {
        observer.disconnect();
        map.off('move', place);
        element.style.translate = '';
        element.classList.remove('nffis-popup-repositioned');
      };
    };
    const close = () => cleanup();
    map.on('popupopen', open);
    map.on('popupclose', close);
    return () => {
      map.off('popupopen', open);
      map.off('popupclose', close);
      cleanup();
    };
  }, [map]);
  return null;
}
