import { tr } from '../i18n/uiText';

type PerimeterGeometry = GeoJSON.Polygon | GeoJSON.MultiPolygon;

const isPolygonal = (value: unknown): value is PerimeterGeometry => {
  const geometry = value as { type?: unknown; coordinates?: unknown } | null;
  return !!geometry && (geometry.type === 'Polygon' || geometry.type === 'MultiPolygon') && Array.isArray(geometry.coordinates) && geometry.coordinates.length > 0;
};

/**
 * Reads a pasted perimeter. A Feature or a FeatureCollection with one polygon
 * is accepted as well, since that is what most GIS tools export. Errors are
 * translated sentences instead of the browser's JSON parser message.
 */
export function parsePerimeterGeometry(text: string): PerimeterGeometry {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error(tr('The perimeter is not valid GeoJSON. Check that the pasted text is complete, including every closing bracket.'));
  }
  const candidate = value as { type?: string; geometry?: unknown; features?: Array<{ geometry?: unknown }> } | null;
  const geometry = candidate?.type === 'Feature'
    ? candidate.geometry
    : candidate?.type === 'FeatureCollection'
      ? (candidate.features?.length === 1 ? candidate.features[0]?.geometry : undefined)
      : value;
  if (candidate?.type === 'FeatureCollection' && candidate.features?.length !== 1) {
    throw new Error(tr('Paste one perimeter at a time: the FeatureCollection must contain exactly one polygon.'));
  }
  if (!isPolygonal(geometry)) {
    throw new Error(tr('The perimeter must be a GeoJSON Polygon or MultiPolygon.'));
  }
  return geometry;
}
