import { useEffect } from 'react';
import type { Map as GLMap } from 'maplibre-gl';
import { fetchDatasetLayerFeatures } from '../../../../services/datasetService';
import { createWindSampler, fetchWindGrid, WIND_PARTICLE_STYLE, WIND_REFRESH_MS, type VelocityRecord } from '../../../../services/windService';

const FIELD_STEP = 6;
const PROJECT_STEP = 0.01;
const RADIANS = Math.PI / 180;
const TRAIL_OPACITY = .97;
const PARTICLE_OPACITY = TRAIL_OPACITY * .9;

type ScreenWind = { x: number; y: number; dx: number; dy: number; color: number };

function buildScreenField(map: GLMap, grid: VelocityRecord[], width: number, height: number) {
  const sample = createWindSampler(grid);
  const columns = Math.ceil(width / FIELD_STEP);
  const rows = Math.ceil(height / FIELD_STEP);
  const samples: Array<ScreenWind | undefined> = new Array(columns * rows);
  const seeds: ScreenWind[] = [];
  const bounds = map.getBounds();
  const scale = WIND_PARTICLE_STYLE.velocityScale * Math.cbrt(window.devicePixelRatio || 1) * Math.pow(
    Math.abs((bounds.getEast() - bounds.getWest()) * (bounds.getNorth() - bounds.getSouth())) * RADIANS ** 2, .4,
  );

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = Math.min(width - 1, (column + .5) * FIELD_STEP);
      const y = Math.min(height - 1, (row + .5) * FIELD_STEP);
      const { lng, lat } = map.unproject([x, y]);
      const wind = sample(lng, lat);
      if (!wind) continue;
      const [u, v] = wind;
      const speed = Math.hypot(u, v);
      if (speed === 0) continue;
      const east = map.project([lng + PROJECT_STEP, lat]);
      const north = map.project([lng, lat + PROJECT_STEP]);
      const eastward = u / Math.cos(lat * RADIANS);
      const dx = ((east.x - x) * eastward + (north.x - x) * v) * scale / PROJECT_STEP;
      const dy = ((east.y - y) * eastward + (north.y - y) * v) * scale / PROJECT_STEP;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) continue;
      const { colorScale, maxVelocity } = WIND_PARTICLE_STYLE;
      const color = Math.round(Math.min(1, speed / maxVelocity) * (colorScale.length - 1));
      const entry = { x, y, dx, dy, color };
      samples[row * columns + column] = entry;
      seeds.push(entry);
    }
  }

  return {
    seeds,
    at: (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height
      ? samples[Math.floor(y / FIELD_STEP) * columns + Math.floor(x / FIELD_STEP)] : undefined,
  };
}

export function GLWindVectorLayer({ map, boundaryLayerId }: { map: GLMap; boundaryLayerId?: number }) {
  useEffect(() => {
    // The renderer positions its canvas absolutely, so its wrapper can have zero height.
    const container = map.getContainer();
    const mapCanvas = map.getCanvas();
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    canvas.className = 'nffis-wind-particles';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    container.append(canvas);

    const controller = new AbortController();
    let grid: VelocityRecord[] | undefined;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };

    const start = () => {
      stop();
      if (!grid || map.isMoving() || controller.signal.aborted) return;
      const { clientWidth: width, clientHeight: height } = mapCanvas;
      if (!width || !height) return;
      canvas.width = width;
      canvas.height = height;
      const field = buildScreenField(map, grid, width, height);
      if (!field.seeds.length) return;
      const { colorScale, frameRate, lineWidth, particleAge, particleMultiplier } = WIND_PARTICLE_STYLE;
      const seed = () => field.seeds[Math.floor(Math.random() * field.seeds.length)];
      const particles = Array.from({ length: Math.min(8000, Math.round(width * height * particleMultiplier)) }, () => ({
        ...seed(), age: Math.floor(Math.random() * particleAge),
      }));
      const buckets: Path2D[] = [];
      const frameLength = 1000 / frameRate;
      let last = performance.now();
      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (now - last < frameLength) return;
        last = now - (now - last) % frameLength;
        context.globalCompositeOperation = 'destination-in';
        context.globalAlpha = TRAIL_OPACITY * PARTICLE_OPACITY;
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = 'lighter';
        context.globalAlpha = PARTICLE_OPACITY;
        context.lineWidth = lineWidth;
        colorScale.forEach((_, index) => { buckets[index] = new Path2D(); });

        for (const particle of particles) {
          const wind = field.at(particle.x, particle.y);
          if (!wind || particle.age >= particleAge) {
            Object.assign(particle, seed(), { age: 0 });
            continue;
          }
          const x = particle.x + wind.dx;
          const y = particle.y + wind.dy;
          if (field.at(x, y)) {
            const path = buckets[wind.color];
            path.moveTo(particle.x, particle.y);
            path.lineTo(x, y);
          }
          particle.x = x;
          particle.y = y;
          particle.age++;
        }
        colorScale.forEach((color, index) => {
          context.strokeStyle = color;
          context.stroke(buckets[index]);
        });
      };
      frame = requestAnimationFrame(draw);
    };

    const boundary = boundaryLayerId === undefined ? Promise.resolve(undefined)
      : fetchDatasetLayerFeatures(boundaryLayerId, { limit: 500, signal: controller.signal }).catch(() => undefined);
    const refresh = async () => {
      try {
        const mask = await boundary;
        if (controller.signal.aborted) return;
        const next = await fetchWindGrid(mask, controller.signal);
        if (controller.signal.aborted) return;
        grid = next;
        start();
      } catch (error) {
        if (!controller.signal.aborted) console.warn('Live wind vector: unable to load wind grid', error);
      }
    };

    map.on('movestart', stop);
    map.on('moveend', start);
    map.on('resize', start);
    void refresh();
    const timer = window.setInterval(refresh, WIND_REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      stop();
      map.off('movestart', stop);
      map.off('moveend', start);
      map.off('resize', start);
      canvas.remove();
    };
  }, [map, boundaryLayerId]);

  return null;
}
