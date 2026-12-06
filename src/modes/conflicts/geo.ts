// Geometri yardımcıları: eğri ok, ok ucu yönü, jeodezik halka
type LL = [number, number];

const R = Math.PI / 180;
const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * R / 2)) / R;
const invMercY = (y: number) => (2 * Math.atan(Math.exp(y * R)) - Math.PI / 2) / R;

/** Mercator düzleminde ikinci derece Bezier eğrisi; ok hep "sola" kıvrılır, böylece karşılıklı oklar üst üste binmez */
export function arc(from: LL, to: LL, bend = 0.2, n = 40): LL[] {
  let [x1, y1] = [from[0], mercY(from[1])];
  let [x2, y2] = [to[0], mercY(to[1])];
  if (x2 - x1 > 180) x2 -= 360; else if (x1 - x2 > 180) x2 += 360;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return [from, to];
  const cx = (x1 + x2) / 2 - dy * bend, cy = (y1 + y2) / 2 + dx * bend;
  const out: LL[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * x1 + 2 * u * t * cx + t * t * x2;
    const y = u * u * y1 + 2 * u * t * cy + t * t * y2;
    out.push([x, invMercY(y)]);
  }
  void x1; void y1;
  return out;
}

/** Ekran düzleminde kuzeyden saat yönünde açı (ok ucu döndürme) */
export function bearing(a: LL, b: LL): number {
  const dx = b[0] - a[0], dy = mercY(b[1]) - mercY(a[1]);
  return Math.atan2(dx, dy) / R;
}

/** Ok gövdesini uca kadar değil, ok başının arkasına kadar kısalt (oran) */
export function trimEnd(line: LL[], frac = 0.04): LL[] {
  const k = Math.max(1, Math.round(line.length * frac));
  return line.slice(0, line.length - k + 1);
}

export function circle(center: LL, km: number, steps = 72): LL[] {
  const [lon, lat] = center;
  const d = km / 6371;
  const out: LL[] = [];
  for (let i = 0; i <= steps; i++) {
    const b = (i / steps) * 2 * Math.PI;
    const la = Math.asin(Math.sin(lat * R) * Math.cos(d) + Math.cos(lat * R) * Math.sin(d) * Math.cos(b));
    const lo = lon * R + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat * R), Math.cos(d) - Math.sin(lat * R) * Math.sin(la));
    out.push([lo / R, la / R]);
  }
  return out;
}

export function midpoint(line: LL[]): LL { return line[Math.floor(line.length / 2)]; }
