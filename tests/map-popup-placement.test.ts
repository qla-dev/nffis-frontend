import { describe, expect, it } from 'vitest';
import { popupPosition, unobstructedPopupFrame } from '../lib/gis/popupPlacement';

describe('map popup placement', () => {
  const frame = { left: 56, top: 30, right: 756, bottom: 530 };
  const popup = { width: 280, height: 200 };

  it('opens below a marker near the top and above one near the bottom', () => {
    expect(popupPosition(frame, popup, { x: 406, y: 44 })).toEqual({ x: 266, y: 62 });
    expect(popupPosition(frame, popup, { x: 406, y: 510 })).toEqual({ x: 266, y: 292 });
  });

  it('places popups in the free area beside the FWI panel', () => {
    const available = unobstructedPopupFrame({ left: 56, top: 64, right: 1000, bottom: 500 }, [
      { left: 440, top: 180, right: 1000, bottom: 500 },
    ]);
    expect(available).toEqual({ left: 56, top: 64, right: 440, bottom: 500 });
    const position = popupPosition(available, popup, { x: 490, y: 110 });
    expect(position.x + popup.width).toBeLessThanOrEqual(440);
  });

  it('prefers free space near the marker instead of a larger distant region', () => {
    const available = unobstructedPopupFrame({ left: 0, top: 64, right: 1000, bottom: 900 }, [
      { left: 400, top: 300, right: 1000, bottom: 600 },
    ], { x: 700, y: 100 }, { width: 260, height: 180 });
    expect(available).toEqual({ left: 0, top: 64, right: 1000, bottom: 300 });
  });

  it('keeps the full card inside the visible map near an edge', () => {
    expect(popupPosition(frame, popup, { x: 720, y: 46 })).toEqual({ x: 466, y: 64 });
  });
});
