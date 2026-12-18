import { describe, expect, it } from 'vitest';
import { popupPosition } from '../components/Map/LeafletPopupPlacement';

describe('map popup placement', () => {
  const frame = { left: 56, top: 30, right: 756, bottom: 530 };
  const popup = { width: 280, height: 200 };

  it('opens below a marker near the top and above one near the bottom', () => {
    expect(popupPosition(frame, popup, { x: 406, y: 44 })).toEqual({ x: 266, y: 62 });
    expect(popupPosition(frame, popup, { x: 406, y: 510 })).toEqual({ x: 266, y: 292 });
  });

  it('keeps the full card inside the visible map near an edge', () => {
    expect(popupPosition(frame, popup, { x: 720, y: 46 })).toEqual({ x: 466, y: 64 });
  });
});
