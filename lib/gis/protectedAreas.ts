import { PROTECTED_AREAS_DATA } from '../../constants';
import { formatUiNumber, tr } from '../i18n/uiText';

export const PROTECTED_AREA_COLOR = '#facc15';

type ProtectedArea = typeof PROTECTED_AREAS_DATA[number];

const EARTH_RADIUS_KM = 6371.0088;

/**
 * A circle of the area's size around its centre. The records hold a centre and
 * an area, not a boundary, so the circle marks where and how large each area is.
 */
function circle(area: ProtectedArea, steps = 48): GeoJSON.Polygon {
  const radiusKm = Math.sqrt(Math.max(area.areaSqKm, 0) / Math.PI);
  const lat = (area.lat * Math.PI) / 180;
  const lng = (area.lng * Math.PI) / 180;
  const angular = radiusKm / EARTH_RADIUS_KM;
  const ring: GeoJSON.Position[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const bearing = (2 * Math.PI * step) / steps;
    const pointLat = Math.asin(Math.sin(lat) * Math.cos(angular) + Math.cos(lat) * Math.sin(angular) * Math.cos(bearing));
    const pointLng = lng + Math.atan2(Math.sin(bearing) * Math.sin(angular) * Math.cos(lat), Math.cos(angular) - Math.sin(lat) * Math.sin(pointLat));
    ring.push([Number(((pointLng * 180) / Math.PI).toFixed(6)), Number(((pointLat * 180) / Math.PI).toFixed(6))]);
  }
  ring[ring.length - 1] = ring[0];
  return { type: 'Polygon', coordinates: [ring] };
}

export function protectedAreaCollection(): GeoJSON.FeatureCollection<GeoJSON.Polygon, ProtectedArea> {
  return {
    type: 'FeatureCollection',
    features: PROTECTED_AREAS_DATA.map((area) => ({ type: 'Feature', properties: area, geometry: circle(area) })),
  };
}

/** The tooltip line: name, translated designation and area. */
export function protectedAreaLabel(area: Pick<ProtectedArea, 'name' | 'type' | 'areaSqKm'>): string {
  return `${area.name} · ${tr(area.type)} · ${formatUiNumber(area.areaSqKm, 0)} km²`;
}
