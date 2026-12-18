import { fetchWindGrid, createWindSampler, WIND_PARTICLE_STYLE, WIND_REFRESH_MS } from '../../../../services/windService';
import { prepareMaskPolygons } from '../../../../lib/gis/geoMask';

type Location = { lng: number; lat: number };
type Pixel = { x: number; y: number };
type Particle = { trail: Location[]; age: number };

interface WindViewport {
  container: HTMLElement;
  size: () => { width: number; height: number };
  project: (location: Location) => Pixel;
  unproject: (x: number, y: number) => Location;
}

const RADIANS = Math.PI / 180;
const TRAIL_LENGTH = 8;
const { colorScale, frameRate, lineWidth, particleAge, particleMultiplier, velocityScale, maxVelocity } = WIND_PARTICLE_STYLE;

export function mountWindParticles(viewport: WindViewport, getBoundary: (signal: AbortSignal) => Promise<GeoJSON.FeatureCollection | undefined>, zIndex?: number) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return undefined;
  canvas.className = 'nffis-wind-particles';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  if (zIndex !== undefined) canvas.style.zIndex = String(zIndex);
  viewport.container.append(canvas);

  const controller = new AbortController();
  let polygons: ReturnType<typeof prepareMaskPolygons> = [];
  let clip: Path2D | undefined;
  let projectionKey = '';
  let sample: ReturnType<typeof createWindSampler> | undefined;
  let particles: Particle[] = [];
  let frame = 0;
  let last = -Infinity;
  const frameLength = 1000 / frameRate;

  void getBoundary(controller.signal).then(boundary => {
    if (!controller.signal.aborted) {
      polygons = prepareMaskPolygons(boundary);
      projectionKey = '';
    }
  }).catch(() => undefined);

  const refresh = async () => {
    try {
      const grid = await fetchWindGrid(controller.signal);
      if (!controller.signal.aborted) sample = createWindSampler(grid);
    } catch (error) {
      if (!controller.signal.aborted) console.warn('Live wind vector: unable to load wind grid', error);
    }
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    // Never draw unmasked while the boundary and weather requests race.
    if (!sample || !polygons.length || now - last < frameLength) return;
    last = now;
    const { width, height } = viewport.size();
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const topLeft = viewport.unproject(0, 0);
    const bottomRight = viewport.unproject(width, height);
    const topRight = viewport.unproject(width, 0);
    const key = JSON.stringify([width, height, topLeft, topRight, bottomRight]);
    if (key !== projectionKey) {
      projectionKey = key;
      clip = new Path2D();
      for (const polygon of polygons) {
        for (const ring of polygon.rings) {
          ring.forEach(([lng, lat], index) => {
            const { x, y } = viewport.project({ lng, lat });
            if (index === 0) clip?.moveTo(x, y);
            else clip?.lineTo(x, y);
          });
          clip.closePath();
        }
      }
    }
    // The camera can return an invalid horizon coordinate in pitched views.
    const horizontal = { lng: topRight.lng - topLeft.lng, lat: topRight.lat - topLeft.lat };
    const vertical = { lng: bottomRight.lng - topRight.lng, lat: bottomRight.lat - topRight.lat };
    const area = Math.abs(horizontal.lng * vertical.lat - horizontal.lat * vertical.lng) * RADIANS ** 2;
    const scale = velocityScale * Math.cbrt(window.devicePixelRatio || 1) * (Number.isFinite(area) ? Math.min(area, 1) ** .4 : 0);
    const target = Math.min(3200, Math.round(width * height * particleMultiplier * 1.35));
    particles.length = Math.min(particles.length, target);
    const inside = ({ x, y }: Pixel) => x >= 0 && y >= 0 && x < width && y < height;
    const buckets = colorScale.map(() => new Path2D());
    // Keep trails in geographic coordinates so the current camera reprojects
    // existing particles on every frame, including during map gestures.
    let alive = 0;
    for (const particle of particles) {
      const point = particle.trail[particle.trail.length - 1];
      const wind = sample(point.lng, point.lat);
      if (!wind || particle.age >= particleAge || !inside(viewport.project(point))) continue;
      const [u, v] = wind;
      const next = { lng: point.lng + u * scale / Math.cos(point.lat * RADIANS), lat: point.lat + v * scale };
      if (!sample(next.lng, next.lat)) continue;
      particle.trail.push(next);
      if (particle.trail.length > TRAIL_LENGTH) particle.trail.shift();
      particle.age++;
      const speed = Math.hypot(u, v);
      const color = Math.round(Math.min(1, speed / maxVelocity) * (colorScale.length - 1));
      particles[alive++] = particle;
      const path = buckets[color];
      particle.trail.forEach((location, index) => {
        const { x, y } = viewport.project(location);
        if (index === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      });
    }
    particles.length = alive;
    // Seed only overlapping areas. Bounded attempts keep empty views cheap.
    const attempts = Math.min(target * 2, (target - alive) * 4);
    for (let i = 0; i < attempts && particles.length < target; i++) {
      const point = viewport.unproject(Math.random() * width, Math.random() * height);
      const wind = sample(point.lng, point.lat);
      if (wind && (wind[0] || wind[1])) particles.push({ trail: [point], age: Math.floor(Math.random() * particleAge / 2) });
    }
    context.clearRect(0, 0, width, height);
    context.save();
    if (clip) context.clip(clip, 'evenodd');
    context.lineWidth = lineWidth;
    context.lineCap = 'round';
    context.globalAlpha = .9;
    context.globalCompositeOperation = 'lighter';
    colorScale.forEach((color, index) => {
      context.strokeStyle = color;
      context.stroke(buckets[index]);
    });
    context.restore();
  };

  void refresh();
  const timer = window.setInterval(refresh, WIND_REFRESH_MS);
  frame = requestAnimationFrame(draw);
  return () => {
    controller.abort();
    window.clearInterval(timer);
    cancelAnimationFrame(frame);
    canvas.remove();
    particles = [];
  };
}
