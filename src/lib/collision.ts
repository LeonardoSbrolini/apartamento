import { BOUNDS, furnitureColliders, walls, type Rect } from "./plan";

/** Retângulos bloqueantes: paredes (exceto vãos de portas/passagens) + móveis grandes. */
export function buildColliders(): Rect[] {
  const out: Rect[] = [];
  for (const w of walls) {
    const axisX = w.x1 - w.x0 >= w.z1 - w.z0;
    const [a0, a1] = axisX ? [w.x0, w.x1] : [w.z0, w.z1];
    const gaps = (w.openings ?? [])
      .filter((o) => o.kind !== "window")
      .sort((p, q) => p.from - q.from);
    let cur = a0;
    const push = (s: number, e: number) => {
      if (e - s < 0.001) return;
      out.push(axisX ? { x0: s, x1: e, z0: w.z0, z1: w.z1 } : { x0: w.x0, x1: w.x1, z0: s, z1: e });
    };
    for (const g of gaps) {
      push(cur, g.from);
      cur = g.to;
    }
    push(cur, a1);
  }
  return [...out, ...furnitureColliders];
}

export function collides(x: number, z: number, r: number, rects: Rect[]) {
  if (x < BOUNDS.x0 + r || x > BOUNDS.x1 - r || z < BOUNDS.z0 + r || z > BOUNDS.z1 - r) return true;
  for (const b of rects) {
    const cx = Math.max(b.x0, Math.min(x, b.x1));
    const cz = Math.max(b.z0, Math.min(z, b.z1));
    const dx = x - cx;
    const dz = z - cz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}
