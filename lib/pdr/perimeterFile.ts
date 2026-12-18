/**
 * Client-side checks for an uploaded PDR perimeter. Only GeoJSON is accepted here;
 * the server still validates the geometry (validity, topology, BiH boundary).
 */
export const MAX_PERIMETER_BYTES = 5 * 1024 * 1024;

/** Rough envelope of Bosnia and Herzegovina, WGS 84. The server checks the real boundary. */
export const BIH_BOUNDS = { west: 15.72, south: 42.55, east: 19.63, north: 45.28 };

export type PerimeterFileProblem =
  | 'extension' | 'size' | 'empty' | 'json' | 'type' | 'no_polygon' | 'ring' | 'coordinates' | 'outside_bih';

export class PerimeterFileError extends Error {
  constructor(public readonly problem: PerimeterFileProblem) { super(problem); }
}

type Position = number[];

function polygonsOf(value: unknown): Position[][][] {
  if (!value || typeof value !== 'object') return [];
  const node = value as { type?: unknown; features?: unknown; geometry?: unknown; geometries?: unknown; coordinates?: unknown };
  switch (node.type) {
    case 'FeatureCollection': return Array.isArray(node.features) ? node.features.flatMap(polygonsOf) : [];
    case 'Feature': return polygonsOf(node.geometry);
    case 'GeometryCollection': return Array.isArray(node.geometries) ? node.geometries.flatMap(polygonsOf) : [];
    case 'Polygon': return [node.coordinates as Position[][]];
    case 'MultiPolygon': return node.coordinates as Position[][][];
    default: return [];
  }
}

const GEOJSON_TYPES = new Set(['FeatureCollection', 'Feature', 'GeometryCollection', 'Polygon', 'MultiPolygon']);

/** Every position of the given polygons, after checking ring shape and number ranges. */
export function validatePolygons(polygons: Position[][][]): Position[] {
  if (!Array.isArray(polygons) || polygons.length === 0) throw new PerimeterFileError('no_polygon');
  const positions: Position[] = [];
  for (const polygon of polygons) {
    if (!Array.isArray(polygon) || polygon.length === 0) throw new PerimeterFileError('ring');
    for (const ring of polygon) {
      if (!Array.isArray(ring) || ring.length < 4) throw new PerimeterFileError('ring');
      for (const position of ring) {
        if (!Array.isArray(position) || position.length < 2 || !position.slice(0, 2).every(n => typeof n === 'number' && Number.isFinite(n))) {
          throw new PerimeterFileError('coordinates');
        }
        if (Math.abs(position[0]) > 180 || Math.abs(position[1]) > 90) throw new PerimeterFileError('coordinates');
        positions.push(position);
      }
      const [first, last] = [ring[0], ring[ring.length - 1]];
      if (first[0] !== last[0] || first[1] !== last[1]) throw new PerimeterFileError('ring');
    }
  }
  return positions;
}

/** True when every position lies inside the rough BiH envelope. */
export function insideBih(positions: Position[]): boolean {
  return positions.every(([lon, lat]) => lon >= BIH_BOUNDS.west && lon <= BIH_BOUNDS.east && lat >= BIH_BOUNDS.south && lat <= BIH_BOUNDS.north);
}

/**
 * Checks a GeoJSON perimeter file. `assumeWgs84` is false when the operator gave
 * a source SRID: projected coordinates cannot be range- or BiH-checked here.
 */
export async function checkPerimeterFile(file: File, assumeWgs84 = true): Promise<void> {
  if (!/\.(geo)?json$/i.test(file.name)) throw new PerimeterFileError('extension');
  if (file.size === 0) throw new PerimeterFileError('empty');
  if (file.size > MAX_PERIMETER_BYTES) throw new PerimeterFileError('size');
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); } catch { throw new PerimeterFileError('json'); }
  if (!parsed || typeof parsed !== 'object' || !GEOJSON_TYPES.has(String((parsed as { type?: unknown }).type))) throw new PerimeterFileError('type');
  const polygons = polygonsOf(parsed);
  if (!assumeWgs84) { if (polygons.length === 0) throw new PerimeterFileError('no_polygon'); return; }
  const positions = validatePolygons(polygons);
  if (!insideBih(positions)) throw new PerimeterFileError('outside_bih');
}
