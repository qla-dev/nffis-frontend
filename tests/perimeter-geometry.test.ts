import { afterEach, describe, expect, it } from 'vitest';
import { Language } from '../types';
import { setUiLanguage } from '../lib/i18n/uiText';
import { parsePerimeterGeometry } from '../lib/fire/perimeterGeometry';

const polygon = { type: 'Polygon', coordinates: [[[18.4, 43.8], [18.5, 43.8], [18.5, 43.9], [18.4, 43.8]]] };

afterEach(() => setUiLanguage(Language.EN));

describe('pasted fire perimeter', () => {
  it('accepts a polygon, a feature and a one-feature collection', () => {
    expect(parsePerimeterGeometry(JSON.stringify(polygon))).toEqual(polygon);
    expect(parsePerimeterGeometry(JSON.stringify({ type: 'Feature', properties: {}, geometry: polygon }))).toEqual(polygon);
    expect(parsePerimeterGeometry(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: polygon }] }))).toEqual(polygon);
  });

  it('explains broken input instead of showing the JSON parser error', () => {
    expect(() => parsePerimeterGeometry('{"type":"Polygon","coordinates":[[1,2]')).toThrow('The perimeter is not valid GeoJSON. Check that the pasted text is complete, including every closing bracket.');
    expect(() => parsePerimeterGeometry('{"type":"Point","coordinates":[18,43]}')).toThrow('The perimeter must be a GeoJSON Polygon or MultiPolygon.');
    expect(() => parsePerimeterGeometry(JSON.stringify({ type: 'FeatureCollection', features: [] }))).toThrow('exactly one polygon');
  });

  it('shows the messages in Bosnian and Japanese', () => {
    setUiLanguage(Language.BS);
    expect(() => parsePerimeterGeometry('{')).toThrow('Perimetar nije ispravan GeoJSON.');
    setUiLanguage(Language.JA);
    expect(() => parsePerimeterGeometry('{"type":"Point","coordinates":[1,2]}')).toThrow('境界線は GeoJSON の Polygon または MultiPolygon');
  });
});
