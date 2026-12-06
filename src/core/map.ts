// Temel harita: arka plan, graticule, kara, günümüz sınırları (silik). Harici karo sunucusu yok.
import * as maplibregl from 'maplibre-gl';
import type { Map as MLMap, StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { feature, mesh } from 'topojson-client';
import type { Topology } from 'topojson-specification';

maplibregl.setWorkerUrl(workerUrl);

export const COLORS = {
  bg: '#070b12',
  land: '#121b29',
  coast: 'rgba(148,163,184,0.30)',
  modern: 'rgba(170,184,204,0.22)',
  grat: 'rgba(148,163,184,0.05)',
  equator: 'rgba(226,183,114,0.22)',
};

function graticule(): GeoJSON.FeatureCollection {
  const f: GeoJSON.Feature[] = [];
  for (let lon = -180; lon <= 180; lon += 30) f.push({ type: 'Feature', properties: { k: 'm' }, geometry: { type: 'LineString', coordinates: Array.from({ length: 33 }, (_, i) => [lon, -80 + i * 5]) } });
  for (let lat = -60; lat <= 60; lat += 30) {
    if (lat === 0) continue;
    f.push({ type: 'Feature', properties: { k: 'p' }, geometry: { type: 'LineString', coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]) } });
  }
  return { type: 'FeatureCollection', features: f };
}

const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] });

/** world-atlas halkaları 180. meridyeni kesmeden geçer (d3 için). Web haritasında yatay şerit oluşmasın diye
 *  boylamları süreklileştir; kutbu dolanan halkayı (Antarktika) kutup enleminden kapat. */
function unwrap(ring: number[][], closeAtPole: boolean): number[][] {
  const out: number[][] = [];
  let off = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x, y] = ring[i];
    if (i) { const d = x + off - out[i - 1][0]; if (d > 180) off -= 360; else if (d < -180) off += 360; }
    out.push([x + off, y]);
  }
  if (closeAtPole && out.length > 2) {
    const first = out[0], last = out[out.length - 1];
    if (Math.abs(last[0] - first[0]) > 180) {
      const pole = (first[1] + last[1]) / 2 < 0 ? -85 : 85;
      out.push([last[0], pole], [first[0], pole], first);
    }
  }
  return out;
}

function fixGeometry(g: GeoJSON.Geometry): GeoJSON.Geometry {
  if (g.type === 'Polygon') return { type: 'Polygon', coordinates: g.coordinates.map(r => unwrap(r, true)) };
  if (g.type === 'MultiPolygon') return { type: 'MultiPolygon', coordinates: g.coordinates.map(p => p.map(r => unwrap(r, true))) };
  if (g.type === 'LineString') return { type: 'LineString', coordinates: unwrap(g.coordinates, false) };
  if (g.type === 'MultiLineString') return { type: 'MultiLineString', coordinates: g.coordinates.map(l => unwrap(l, false)) };
  return g;
}

export async function createMap(container: HTMLElement): Promise<MLMap> {
  const style: StyleSpecification = {
    version: 8,
    glyphs: `${location.origin}${import.meta.env.BASE_URL}fonts/{fontstack}/{range}.pbf`,
    projection: { type: 'mercator' },
    sources: {
      grat: { type: 'geojson', data: graticule() },
      equator: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 73 }, (_, i) => [-180 + i * 5, 0]) } } },
      land: { type: 'geojson', data: empty() },
      modern: { type: 'geojson', data: empty() },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': COLORS.bg } },
      { id: 'grat', type: 'line', source: 'grat', paint: { 'line-color': COLORS.grat, 'line-width': 1 } },
      { id: 'equator', type: 'line', source: 'equator', paint: { 'line-color': COLORS.equator, 'line-width': 1, 'line-dasharray': [4, 4] } },
      { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': COLORS.land } },
      // Tarihi sınırlar bu noktaya eklenir (borders.ts → beforeId: 'coast')
      { id: 'coast', type: 'line', source: 'land', paint: { 'line-color': COLORS.coast, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 1.2] } },
      { id: 'modern', type: 'line', source: 'modern', paint: { 'line-color': COLORS.modern, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.4, 6, 1] } },
    ],
  };

  const map = new maplibregl.Map({
    container,
    style,
    center: [30, 35],
    zoom: 1.6,
    minZoom: 0.6,
    maxZoom: 9,
    attributionControl: false,
    renderWorldCopies: true,
    dragRotate: false,
    pitchWithRotate: false,
  });
  map.touchZoomRotate.disableRotation();

  await new Promise<void>(res => map.once('load', () => res()));

  // Kara ve günümüz sınırları (Natural Earth 50m, world-atlas)
  const base = import.meta.env.BASE_URL;
  const [landTopo, countriesTopo] = await Promise.all([
    fetch(`${base}data/base/land-50m.json`).then(r => r.json()) as Promise<Topology>,
    fetch(`${base}data/base/countries-50m.json`).then(r => r.json()) as Promise<Topology>,
  ]);
  const land = feature(landTopo, landTopo.objects.land as never) as unknown as GeoJSON.FeatureCollection;
  const borders = mesh(countriesTopo, countriesTopo.objects.countries as never, (a, b) => a !== b);
  land.features = land.features.map(f => ({ ...f, geometry: fixGeometry(f.geometry) }));
  (map.getSource('land') as maplibregl.GeoJSONSource).setData(land);
  (map.getSource('modern') as maplibregl.GeoJSONSource).setData({ type: 'Feature', properties: {}, geometry: fixGeometry(borders) });

  return map;
}
