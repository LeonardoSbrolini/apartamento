import * as THREE from "three";

/**
 * Materiais compartilhados (PBR) para os móveis. Criados uma vez e reutilizados,
 * o que mantém a cena leve mesmo com muitos objetos.
 */

const cache = new Map<string, THREE.Material>();
const texCache = new Map<string, THREE.CanvasTexture>();

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvasTex(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void, srgb = true) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** Veio de madeira para marcenaria (tons claros, multiplicado pela cor do material). */
function grainTexture() {
  return canvasTex("grain", 512, (ctx, s) => {
    const rand = rng(21);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) {
      const y = rand() * s;
      const a = 0.04 + rand() * 0.1;
      ctx.strokeStyle = `rgba(80,45,15,${a})`;
      ctx.lineWidth = 0.6 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      const amp = 2 + rand() * 6;
      for (let x = 0; x <= s; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * amp);
      ctx.stroke();
    }
    for (let k = 0; k < 6; k++) {
      const cx = rand() * s;
      const cy = rand() * s;
      for (let r = 2; r < 18; r += 3) {
        ctx.strokeStyle = "rgba(70,40,15,0.08)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 3, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  });
}

/** Trama de tecido (cinza claro, multiplicado pela cor). */
function weaveTexture() {
  return canvasTex("weave", 256, (ctx, s) => {
    const rand = rng(5);
    ctx.fillStyle = "#f2f2f2";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      ctx.fillStyle = `rgba(0,0,0,${0.03 + rand() * 0.05})`;
      ctx.fillRect(0, y, s, 1);
    }
    for (let x = 0; x < s; x += 2) {
      ctx.fillStyle = `rgba(0,0,0,${0.02 + rand() * 0.04})`;
      ctx.fillRect(x, 0, 1, s);
    }
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(255,255,255,${rand() * 0.15})`;
      ctx.fillRect(rand() * s, rand() * s, 1, 1);
    }
  });
}

/** Mapa de rugosidade com variação suave (pedras, quartzo, cerâmica). */
function speckleTexture() {
  return canvasTex("speckle", 256, (ctx, s) => {
    const rand = rng(17);
    ctx.fillStyle = "#f4f2ee";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2500; i++) {
      const g = 150 + rand() * 90;
      ctx.fillStyle = `rgba(${g},${g - 6},${g - 12},${rand() * 0.35})`;
      const r = rand() * 1.8;
      ctx.beginPath();
      ctx.arc(rand() * s, rand() * s, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function get<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key);
  if (!m) {
    m = make();
    cache.set(key, m);
  }
  return m as T;
}

export function wood(color: string, scale = 1) {
  return get(`wood-${color}-${scale}`, () => {
    const map = grainTexture().clone();
    map.needsUpdate = true;
    map.repeat.set(scale, scale);
    return new THREE.MeshPhysicalMaterial({
      color,
      map,
      roughness: 0.55,
      clearcoat: 0.15,
      clearcoatRoughness: 0.6,
    });
  });
}

export function fabric(color: string) {
  return get(`fabric-${color}`, () => {
    const c = new THREE.Color(color);
    const map = weaveTexture().clone();
    map.needsUpdate = true;
    map.repeat.set(3, 3);
    return new THREE.MeshPhysicalMaterial({
      color: c,
      map,
      roughness: 0.95,
      sheen: 1,
      sheenRoughness: 0.7,
      sheenColor: c.clone().lerp(new THREE.Color("#ffffff"), 0.35),
    });
  });
}

export function leather(color: string) {
  return get(`leather-${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.5 }));
}

export function matte(color: string) {
  return get(`matte-${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
}

export function lacquer(color: string) {
  return get(`lacquer-${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
}

export function metal(color: string, roughness = 0.3) {
  return get(`metal-${color}-${roughness}`, () => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }));
}

export function ceramic(color: string) {
  return get(`ceramic-${color}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }));
}

export function stone(color: string) {
  return get(`stone-${color}`, () => {
    const map = speckleTexture().clone();
    map.needsUpdate = true;
    map.repeat.set(2, 2);
    return new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  });
}

export function glass(tint = "#d6e8ef", opacity = 0.18) {
  return get(`glass-${tint}-${opacity}`, () =>
    new THREE.MeshPhysicalMaterial({
      color: tint,
      roughness: 0.03,
      metalness: 0,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
}

export function mirror() {
  return get("mirror", () => new THREE.MeshStandardMaterial({ color: "#dfe8ec", metalness: 1, roughness: 0.04 }));
}

export function glow(color: string, intensity: number) {
  return get(`glow-${color}-${intensity}`, () =>
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.6 }),
  );
}

export function lampShade(color: string) {
  return get(`shade-${color}`, () =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.9,
      side: THREE.DoubleSide,
      transmission: 0,
      emissive: "#ffcf8f",
      emissiveIntensity: 0.15,
      sheen: 0.6,
      sheenColor: new THREE.Color("#ffffff"),
    }),
  );
}

export function leaf(color: string) {
  return get(`leaf-${color}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, side: THREE.DoubleSide, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
  );
}

export function screen() {
  return get("screen", () => new THREE.MeshPhysicalMaterial({ color: "#07090c", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 }));
}
