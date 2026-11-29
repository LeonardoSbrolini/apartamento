import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function make(key: string, draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Piso vinílico/madeira: réguas de 20 cm. Uma textura cobre 2 m x 2 m. */
export function woodTexture() {
  return make("wood", (ctx, size) => {
    const rand = rng(7);
    const rows = 10;
    const h = size / rows;
    for (let i = 0; i < rows; i++) {
      let x = -rand() * size * 0.5;
      while (x < size) {
        const len = size * (0.35 + rand() * 0.4);
        const l = 52 + rand() * 12;
        ctx.fillStyle = `hsl(30, ${38 + rand() * 10}%, ${l}%)`;
        ctx.fillRect(x, i * h, len, h);
        // veios
        ctx.strokeStyle = "rgba(90,55,25,0.12)";
        ctx.lineWidth = 1;
        for (let k = 0; k < 5; k++) {
          const y = i * h + rand() * h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + len * 0.3, y + 3, x + len * 0.6, y - 3, x + len, y);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(60,35,15,0.35)";
        ctx.fillRect(x, i * h, 1.5, h);
        x += len;
      }
      ctx.fillStyle = "rgba(60,35,15,0.35)";
      ctx.fillRect(0, i * h, size, 1.5);
    }
  });
}

/** Porcelanato 60 x 60. Uma textura cobre 1,2 m x 1,2 m (2 x 2 peças). */
export function porcelainTexture() {
  return make("porcelain", (ctx, size) => {
    const rand = rng(3);
    const n = 2;
    const t = size / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = `hsl(40, 8%, ${84 + rand() * 4}%)`;
        ctx.fillRect(i * t, j * t, t, t);
        for (let k = 0; k < 60; k++) {
          ctx.fillStyle = `rgba(120,110,100,${rand() * 0.06})`;
          ctx.fillRect(i * t + rand() * t, j * t + rand() * t, 6 + rand() * 30, 2 + rand() * 6);
        }
      }
    ctx.strokeStyle = "rgba(140,130,120,0.6)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * t, 0);
      ctx.lineTo(i * t, size);
      ctx.moveTo(0, i * t);
      ctx.lineTo(size, i * t);
      ctx.stroke();
    }
  });
}

/** Piso do banheiro: peças 30 x 30. Uma textura cobre 1,2 m. */
export function tileTexture() {
  return make("tile", (ctx, size) => {
    const rand = rng(11);
    const n = 4;
    const t = size / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = `hsl(200, 6%, ${70 + rand() * 6}%)`;
        ctx.fillRect(i * t, j * t, t, t);
      }
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * t, 0);
      ctx.lineTo(i * t, size);
      ctx.moveTo(0, i * t);
      ctx.lineTo(size, i * t);
      ctx.stroke();
    }
  });
}

/** Revestimento de parede tipo metrô (cozinha / banho). Cobre 0,6 m. */
export function subwayTexture() {
  return make("subway", (ctx, size) => {
    ctx.fillStyle = "#cfd8d6";
    ctx.fillRect(0, 0, size, size);
    const rows = 8;
    const h = size / rows;
    const w = size / 2;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? w / 2 : 0;
      for (let x = -w; x < size + w; x += w) {
        ctx.fillStyle = r % 3 === 0 ? "#f4f7f6" : "#eef3f2";
        ctx.fillRect(x + off + 2, r * h + 2, w - 4, h - 4);
      }
    }
  });
}

export function rugTexture(seed: number, a: string, b: string) {
  return make(`rug-${seed}-${a}-${b}`, (ctx, size) => {
    const rand = rng(seed);
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = b;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, size - 48, size - 48);
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, size - 88, size - 88);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand() * 0.05})`;
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }
  });
}
