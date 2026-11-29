"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { At, Box, Cyl, Lathe, RBox, Sphere, Torus } from "./primitives";
import {
  ceramic,
  fabric,
  glass,
  glow,
  lacquer,
  lampShade,
  leaf,
  matte,
  metal,
  mirror,
  screen,
  stone,
  wood,
} from "./materials";
import { rugTexture, subwayTexture } from "./textures";

/** Altura visível das paredes (no modo maquete elas são cortadas). */
export const CutContext = createContext<number>(2.6);
/** true quando é noite: luminárias acesas. */
export const NightContext = createContext(false);

function Tall({ minH = 1.3, children }: { minH?: number; children: ReactNode }) {
  const h = useContext(CutContext);
  return h >= minH ? <>{children}</> : null;
}

/* ---------- paleta ---------- */
const C = {
  oak: "#c79b6d",
  oakLight: "#dcbc94",
  walnut: "#6b4630",
  white: "#f3f1ec",
  offWhite: "#e9e4da",
  black: "#202225",
  linen: "#e8e1d4",
  sage: "#9aab8e",
  sageDark: "#7c8f72",
  terracota: "#bf7356",
  mustard: "#c99a3f",
  navy: "#34465e",
  sofa: "#b2aca2",
  brass: "#b8954f",
  steel: "#c3c7ca",
};

/* ====================================================================== */
/* revestimentos                                                          */
/* ====================================================================== */

function Paint({ x0, x1, z0, z1, y0 = 0, y1 = 2.6, c }: { x0: number; x1: number; z0: number; z1: number; y0?: number; y1?: number; c: string }) {
  const h = Math.min(y1, useContext(CutContext)) - y0;
  if (h <= 0) return null;
  return (
    <Box
      p={[(x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2]}
      s={[Math.max(x1 - x0, 0.004), h, Math.max(z1 - z0, 0.004)]}
      mat={matte(c)}
      shadow={false}
    />
  );
}

function TilePanel({ x0, x1, z0, z1, y0 = 0, y1 }: { x0: number; x1: number; z0: number; z1: number; y0?: number; y1: number }) {
  const cut = useContext(CutContext);
  const top = Math.min(y1, cut);
  const h = top - y0;
  const len = Math.max(x1 - x0, z1 - z0);
  const tex = useMemo(() => {
    const t = subwayTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(len / 0.6, Math.max(h, 0.01) / 0.6);
    return t;
  }, [len, h]);
  if (h <= 0) return null;
  return (
    <mesh position={[(x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2]} receiveShadow>
      <boxGeometry args={[Math.max(x1 - x0, 0.006), h, Math.max(z1 - z0, 0.006)]} />
      <meshPhysicalMaterial map={tex} roughness={0.2} clearcoat={0.6} />
    </mesh>
  );
}

/* ====================================================================== */
/* têxteis                                                                */
/* ====================================================================== */

function Rug({ w, d, seed, a, b }: { w: number; d: number; seed: number; a: string; b: string }) {
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      map: rugTexture(seed, a, b),
      roughness: 1,
      sheen: 1,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color("#ffffff"),
    });
    return m;
  }, [seed, a, b]);
  return <RBox p={[0, 0.019, 0]} s={[w, 0.014, d]} r={0.006} mat={mat} shadow={false} />;
}

/** Cortina com pregas (onda senoidal). Frente = +Z. */
function Curtain({ w, h, color = C.linen, gather = 0.35 }: { w: number; h: number; color?: string; gather?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, Math.round(w * 40), 6);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const amp = 0.025 + 0.01 * (1 - (y + h / 2) / h);
      pos.setZ(i, Math.sin((x / w) * Math.PI * w * 9) * amp);
    }
    g.computeVertexNormals();
    return g;
  }, [w, h]);
  const mat = useMemo(() => {
    const m = fabric(color).clone() as THREE.MeshPhysicalMaterial;
    m.side = THREE.DoubleSide;
    m.transparent = true;
    m.opacity = 0.92;
    return m;
  }, [color]);
  const panel = w * gather;
  return (
    <Tall minH={2.5}>
      <group>
        <Cyl p={[0, 2.42, 0.03]} rt={0.012} h={w + 0.1} rot={[0, 0, Math.PI / 2]} mat={metal(C.black, 0.4)} />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={geo} material={mat} position={[(s * (w - panel)) / 2, 2.4 - h / 2, 0.03]} scale={[panel / w, 1, 1]} castShadow />
        ))}
      </group>
    </Tall>
  );
}

/** Persiana rolô dentro do vão da janela, meio abaixada. Frente = +Z. */
function Blind({ w, drop }: { w: number; drop: number }) {
  return (
    <Tall minH={2.3}>
      <group>
        <Cyl p={[0, 2.16, 0]} rt={0.03} h={w} rot={[0, 0, Math.PI / 2]} mat={matte(C.white)} />
        <Box p={[0, 2.16 - drop / 2, 0.01]} s={[w - 0.02, drop, 0.004]} mat={fabric("#e6e0d4")} />
        <Box p={[0, 2.16 - drop, 0.012]} s={[w - 0.02, 0.025, 0.012]} mat={metal(C.steel)} />
      </group>
    </Tall>
  );
}

/* ====================================================================== */
/* dormitório                                                             */
/* ====================================================================== */

function TaperLeg({ p, h, mat, r = 0.022, splay = 0 }: { p: [number, number, number]; h: number; mat: THREE.Material; r?: number; splay?: [number, number] | 0 }) {
  const rot: [number, number, number] = splay ? [splay[1], 0, -splay[0]] : [0, 0, 0];
  return <Cyl p={[p[0], p[1] + h / 2, p[2]]} rt={r} rb={r * 0.6} h={h} mat={mat} seg={14} rot={rot} />;
}

/** Cama box com cabeceira estofada em gomos. Cabeceira em -Z. */
function Bed({ w, l, duvet, accent, throwColor }: { w: number; l: number; duvet: string; accent: string; throwColor: string }) {
  const n = Math.max(4, Math.round((w + 0.2) / 0.24));
  const hw = w + 0.2;
  return (
    <group>
      {/* base box */}
      <RBox p={[0, 0.2, 0]} s={[w, 0.3, l]} r={0.02} mat={fabric("#cfc8bb")} />
      <Box p={[0, 0.03, 0]} s={[w - 0.1, 0.06, l - 0.1]} mat={matte("#1d1d1d")} />
      {/* colchão */}
      <RBox p={[0, 0.45, 0.01]} s={[w - 0.02, 0.2, l - 0.04]} r={0.06} mat={fabric("#f6f4ef")} />
      {/* edredom caindo nas laterais */}
      <RBox p={[0, 0.565, 0.16]} s={[w + 0.06, 0.07, l - 0.34]} r={0.035} mat={fabric(duvet)} />
      {[-1, 1].map((s) => (
        <RBox key={s} p={[(s * (w + 0.06)) / 2, 0.42, 0.16]} s={[0.025, 0.3, l - 0.34]} r={0.01} mat={fabric(duvet)} />
      ))}
      <RBox p={[0, 0.42, l / 2 + 0.005]} s={[w + 0.06, 0.3, 0.025]} r={0.01} mat={fabric(duvet)} />
      {/* dobra do lençol */}
      <RBox p={[0, 0.585, -l / 2 + 0.55]} s={[w + 0.07, 0.05, 0.2]} r={0.024} mat={fabric(C.white)} />
      {/* manta nos pés */}
      <RBox p={[0, 0.61, l / 2 - 0.3]} s={[w + 0.1, 0.035, 0.42]} r={0.017} mat={fabric(throwColor)} />
      {[-1, 1].map((s) => (
        <RBox key={`t${s}`} p={[(s * (w + 0.1)) / 2, 0.47, l / 2 - 0.3]} s={[0.03, 0.3, 0.42]} r={0.012} mat={fabric(throwColor)} />
      ))}
      {/* travesseiros */}
      {(w > 1.2 ? [-1, 1] : [0]).map((s) => (
        <RBox key={`p${s}`} p={[w > 1.2 ? (s * w) / 4 : 0, 0.63, -l / 2 + 0.24]} s={[w > 1.2 ? w / 2 - 0.08 : w - 0.2, 0.15, 0.4]} r={0.07} rot={[-0.35, 0, 0]} mat={fabric(C.white)} />
      ))}
      {(w > 1.2 ? [-1, 1] : [0]).map((s) => (
        <RBox key={`d${s}`} p={[w > 1.2 ? s * w * 0.2 : 0, 0.72, -l / 2 + 0.4]} s={[0.45, 0.42, 0.12]} r={0.06} rot={[-0.3, s * 0.08, 0]} mat={fabric(accent)} />
      ))}
      <RBox p={[0, 0.66, -l / 2 + 0.5]} s={[0.4, 0.22, 0.1]} r={0.05} rot={[-0.25, 0, 0]} mat={fabric(C.mustard)} />
      {/* cabeceira */}
      <RBox p={[0, 0.6, -l / 2 - 0.035]} s={[hw, 1.2, 0.05]} r={0.015} mat={wood(C.walnut)} />
      {Array.from({ length: n }).map((_, i) => (
        <RBox key={`h${i}`} p={[-hw / 2 + (hw / n) * (i + 0.5), 0.68, -l / 2 + 0.01]} s={[hw / n - 0.01, 1.0, 0.07]} r={0.03} mat={fabric(accent)} />
      ))}
    </group>
  );
}

function TableLamp() {
  const night = useContext(NightContext);
  return (
    <group>
      <Lathe p={[0, 0, 0]} pts={[[0, 0], [0.06, 0], [0.075, 0.04], [0.08, 0.1], [0.06, 0.17], [0.02, 0.2], [0.015, 0.24], [0, 0.24]]} mat={ceramic(C.terracota)} />
      <Cyl p={[0, 0.33, 0]} rt={0.1} rb={0.13} h={0.18} mat={lampShade("#f3ead9")} open />
      <Sphere p={[0, 0.29, 0]} rad={0.03} mat={night ? glow("#ffd59a", 4) : matte("#f5f2ea")} />
    </group>
  );
}

function Nightstand({ lamp = true }: { lamp?: boolean }) {
  return (
    <group>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} p={[sx * 0.17, 0.08, sz * 0.14]} rt={0.008} h={0.16} mat={metal(C.black, 0.4)} />),
      )}
      <RBox p={[0, 0.34, 0]} s={[0.44, 0.36, 0.36]} r={0.012} mat={wood(C.oak)} />
      <Box p={[0, 0.34, 0.181]} s={[0.4, 0.004, 0.004]} mat={matte("#4b3424")} shadow={false} />
      <Sphere p={[0, 0.42, 0.19]} rad={0.012} mat={metal(C.brass, 0.25)} />
      <RBox p={[-0.1, 0.535, 0.04]} s={[0.15, 0.03, 0.21]} r={0.004} mat={matte(C.navy)} />
      <RBox p={[-0.1, 0.56, 0.04]} s={[0.13, 0.02, 0.19]} r={0.004} mat={matte(C.offWhite)} />
      {lamp && (
        <At x={0.07} z={-0.04} y={0.52}>
          <TableLamp />
        </At>
      )}
    </group>
  );
}

/** Guarda-roupa com portas de abrir. Frente = +Z. */
function Wardrobe({ w, h: fullH = 2.3, d = 0.6, color = C.white, doors = 3, woodDoors = false }: { w: number; h?: number; d?: number; color?: string; doors?: number; woodDoors?: boolean }) {
  const h = Math.min(fullH, useContext(CutContext) + 0.1);
  const dw = (w - 0.01) / doors;
  const doorMat = woodDoors ? wood(C.oakLight) : lacquer(color);
  return (
    <group>
      <Box p={[0, 0.04, -0.02]} s={[w - 0.04, 0.08, d - 0.06]} mat={matte("#2a2a2a")} />
      <RBox p={[0, 0.08 + (h - 0.08) / 2, -0.01]} s={[w, h - 0.08, d - 0.02]} r={0.008} mat={lacquer(color)} />
      {Array.from({ length: doors }).map((_, i) => {
        const cx = -w / 2 + 0.005 + dw * (i + 0.5);
        const handleX = cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.05);
        return (
          <group key={i}>
            <RBox p={[cx, 0.08 + (h - 0.08) / 2, d / 2 - 0.01]} s={[dw - 0.004, h - 0.1, 0.02]} r={0.004} mat={doorMat} />
            {h > 1.4 && <RBox p={[handleX, 1.05, d / 2 + 0.012]} s={[0.014, 0.6, 0.02]} r={0.006} mat={metal(C.black, 0.35)} />}
          </group>
        );
      })}
    </group>
  );
}

function Desk() {
  return (
    <group>
      <RBox p={[0, 0.74, 0]} s={[0.9, 0.03, 0.5]} r={0.01} mat={wood(C.oak)} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <TaperLeg key={`${sx}${sz}`} p={[sx * 0.4, 0, sz * 0.2]} h={0.725} r={0.018} mat={metal(C.black, 0.4)} />),
      )}
      {/* notebook */}
      <RBox p={[-0.05, 0.765, 0.04]} s={[0.33, 0.012, 0.23]} r={0.004} mat={metal("#9ea3a8", 0.35)} />
      <RBox p={[-0.05, 0.87, -0.075]} s={[0.33, 0.22, 0.008]} r={0.003} rot={[-0.2, 0, 0]} mat={metal("#9ea3a8", 0.35)} />
      <Box p={[-0.05, 0.87, -0.07]} s={[0.3, 0.19, 0.002]} rot={[-0.2, 0, 0]} mat={screen()} shadow={false} />
      <At x={0.33} z={-0.12} y={0.755}>
        <TableLamp />
      </At>
      <Lathe p={[0.22, 0.755, 0.12]} pts={[[0, 0], [0.04, 0], [0.04, 0.1], [0, 0.1]]} mat={ceramic(C.white)} />
    </group>
  );
}

function OfficeChair() {
  return (
    <group>
      <RBox p={[0, 0.47, 0]} s={[0.46, 0.08, 0.44]} r={0.035} mat={fabric(C.navy)} />
      <RBox p={[0, 0.78, -0.2]} s={[0.44, 0.42, 0.06]} r={0.03} rot={[0.08, 0, 0]} mat={fabric(C.navy)} />
      <Cyl p={[0, 0.27, 0]} rt={0.025} h={0.36} mat={metal(C.steel)} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i}>
            <Box p={[Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15]} s={[0.04, 0.03, 0.3]} rot={[0, a, 0]} mat={metal(C.black, 0.4)} />
            <Sphere p={[Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29]} rad={0.03} mat={matte(C.black)} />
          </group>
        );
      })}
    </group>
  );
}

/* ====================================================================== */
/* sala                                                                   */
/* ====================================================================== */

/** Sofá de 3 lugares. Encosto em -Z. */
function Sofa({ w }: { w: number }) {
  const d = 0.9;
  const fab = fabric(C.sofa);
  const inner = w - 0.36;
  const nSeat = w > 1.9 ? 3 : 2;
  const cw = inner / nSeat;
  return (
    <group>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <TaperLeg key={`${sx}${sz}`} p={[sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.1)]} h={0.12} r={0.022} mat={wood(C.walnut)} />),
      )}
      <RBox p={[0, 0.22, 0]} s={[w, 0.2, d]} r={0.04} mat={fab} />
      {[-1, 1].map((s) => (
        <RBox key={s} p={[s * (w / 2 - 0.09), 0.4, 0]} s={[0.18, 0.4, d]} r={0.07} mat={fab} />
      ))}
      <RBox p={[0, 0.56, -d / 2 + 0.09]} s={[w - 0.2, 0.52, 0.18]} r={0.06} mat={fab} />
      {Array.from({ length: nSeat }).map((_, i) => (
        <group key={i}>
          <RBox p={[-inner / 2 + cw * (i + 0.5), 0.395, 0.06]} s={[cw - 0.01, 0.15, d - 0.2]} r={0.06} mat={fab} />
          <RBox p={[-inner / 2 + cw * (i + 0.5), 0.66, -d / 2 + 0.25]} s={[cw - 0.02, 0.44, 0.17]} r={0.08} rot={[-0.12, 0, 0]} mat={fab} />
        </group>
      ))}
      {/* almofadas */}
      <RBox p={[-inner / 2 + 0.25, 0.64, -d / 2 + 0.4]} s={[0.44, 0.44, 0.13]} r={0.065} rot={[-0.28, 0.25, 0.05]} mat={fabric(C.mustard)} />
      <RBox p={[-inner / 2 + 0.55, 0.62, -d / 2 + 0.42]} s={[0.4, 0.4, 0.12]} r={0.06} rot={[-0.28, 0.1, -0.06]} mat={fabric(C.sage)} />
      <RBox p={[inner / 2 - 0.25, 0.64, -d / 2 + 0.4]} s={[0.44, 0.44, 0.13]} r={0.065} rot={[-0.28, -0.25, -0.05]} mat={fabric(C.terracota)} />
      {/* manta sobre o braço */}
      <RBox p={[w / 2 - 0.09, 0.605, 0.05]} s={[0.24, 0.02, 0.5]} r={0.009} mat={fabric(C.offWhite)} />
      <RBox p={[w / 2 + 0.005, 0.45, 0.05]} s={[0.02, 0.32, 0.5]} r={0.009} mat={fabric(C.offWhite)} />
    </group>
  );
}

function Armchair() {
  const fab = fabric(C.terracota);
  return (
    <group>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <TaperLeg key={`${sx}${sz}`} p={[sx * 0.27, 0, sz * 0.25]} h={0.22} r={0.02} mat={wood(C.oak)} splay={[sx * 0.08, sz * 0.08]} />),
      )}
      <RBox p={[0, 0.3, 0.02]} s={[0.66, 0.16, 0.64]} r={0.06} mat={fab} />
      <RBox p={[0, 0.62, -0.27]} s={[0.66, 0.55, 0.14]} r={0.07} rot={[-0.18, 0, 0]} mat={fab} />
      {[-1, 1].map((s) => (
        <RBox key={s} p={[s * 0.31, 0.47, -0.02]} s={[0.1, 0.2, 0.58]} r={0.045} mat={fab} />
      ))}
      <RBox p={[0, 0.42, 0.06]} s={[0.5, 0.1, 0.5]} r={0.045} mat={fabric(C.offWhite)} />
    </group>
  );
}

function CoffeeTable() {
  const top = wood(C.oak, 0.6);
  return (
    <group>
      <RBox p={[0, 0.38, 0]} s={[0.5, 0.035, 0.95]} r={0.014} mat={top} />
      <RBox p={[0, 0.12, 0]} s={[0.44, 0.02, 0.89]} r={0.008} mat={top} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} p={[sx * 0.21, 0.19, sz * 0.43]} rt={0.016} h={0.38} mat={metal(C.black, 0.4)} />),
      )}
      {/* livros e decoração */}
      <RBox p={[0, 0.415, -0.2]} s={[0.24, 0.03, 0.3]} r={0.004} rot={[0, 0.1, 0]} mat={matte(C.navy)} />
      <RBox p={[0, 0.44, -0.2]} s={[0.2, 0.025, 0.26]} r={0.004} rot={[0, -0.05, 0]} mat={matte(C.offWhite)} />
      <Lathe p={[0.05, 0.398, 0.2]} pts={[[0, 0], [0.04, 0], [0.06, 0.05], [0.055, 0.12], [0.025, 0.18], [0.02, 0.2], [0, 0.2]]} mat={ceramic(C.white)} />
      {[[-0.02, 0.15], [0.03, -0.12], [0.06, 0.2]].map(([a, b], i) => (
        <Cyl key={i} p={[0.05 + a * 0.6, 0.72, 0.2 + b * 0.2]} rt={0.003} h={0.4} rot={[b, 0, a]} mat={matte("#8a6d4c")} />
      ))}
      <RBox p={[0, 0.135, 0.15]} s={[0.3, 0.02, 0.3]} r={0.008} mat={fabric(C.sage)} />
    </group>
  );
}

/** Painel ripado + rack + TV. Frente = +Z. */
function TvUnit() {
  const ph = Math.min(2.45, useContext(CutContext));
  const night = useContext(NightContext);
  const slat = wood(C.walnut, 0.4);
  const tvY = Math.min(1.25, ph - 0.36);
  return (
    <group>
      <Box p={[0, ph / 2, -0.16]} s={[1.32, ph, 0.02]} mat={matte("#2c2018")} />
      {Array.from({ length: 13 }).map((_, i) => (
        <RBox key={i} p={[-0.6 + i * 0.1, ph / 2, -0.135]} s={[0.055, ph, 0.03]} r={0.008} mat={slat} />
      ))}
      {/* rack suspenso com portas ripadas */}
      <RBox p={[0, 0.42, 0.02]} s={[1.3, 0.32, 0.32]} r={0.01} mat={lacquer(C.offWhite)} />
      {Array.from({ length: 24 }).map((_, i) => (
        <Cyl key={i} p={[-0.6 + i * 0.052, 0.42, 0.18]} rt={0.012} h={0.28} seg={8} mat={wood(C.oakLight)} />
      ))}
      {/* TV 50" */}
      <RBox p={[0, tvY, -0.1]} s={[1.12, 0.65, 0.03]} r={0.006} mat={matte("#111214")} />
      <Box p={[0, tvY + 0.01, -0.084]} s={[1.1, 0.61, 0.002]} mat={night ? glow("#29425e", 0.7) : screen()} shadow={false} />
      {/* soundbar e objetos */}
      <RBox p={[0, 0.61, 0.0]} s={[0.7, 0.06, 0.09]} r={0.025} mat={fabric("#2b2d30")} />
      <Lathe p={[0.48, 0.58, 0.04]} pts={[[0, 0], [0.05, 0], [0.07, 0.08], [0.04, 0.2], [0.03, 0.24], [0, 0.24]]} mat={ceramic(C.sage)} />
      <RBox p={[-0.48, 0.6, 0.04]} s={[0.18, 0.04, 0.22]} r={0.004} mat={matte(C.terracota)} />
      <Sphere p={[-0.48, 0.66, 0.04]} rad={0.05} mat={ceramic(C.white)} />
    </group>
  );
}

function DiningTable({ w, l }: { w: number; l: number }) {
  const top = wood(C.oak, 0.8);
  return (
    <group>
      <RBox p={[0, 0.745, 0]} s={[w, 0.035, l]} r={0.012} mat={top} />
      <Box p={[0, 0.705, 0]} s={[w - 0.14, 0.06, l - 0.14]} mat={top} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <TaperLeg key={`${sx}${sz}`} p={[sx * (w / 2 - 0.07), 0, sz * (l / 2 - 0.07)]} h={0.72} r={0.028} mat={wood(C.walnut)} />),
      )}
      <RBox p={[0, 0.766, 0]} s={[0.3, 0.004, l - 0.25]} r={0.002} mat={fabric(C.linen)} shadow={false} />
      {/* fruteira */}
      <Lathe p={[0, 0.765, 0]} pts={[[0, 0], [0.06, 0], [0.13, 0.05], [0.15, 0.08], [0.14, 0.08], [0.12, 0.055], [0, 0.03]]} mat={ceramic("#efe9df")} />
      {[[0.04, 0.02, "#e0782f"], [-0.05, 0.03, "#d4a53a"], [0.0, -0.06, "#b33b2e"], [-0.02, 0.0, "#e0782f"]].map(([x, z, c], i) => (
        <Sphere key={i} p={[x as number, 0.83 + (i === 3 ? 0.05 : 0), z as number]} rad={0.04} mat={ceramic(c as string)} />
      ))}
    </group>
  );
}

/** Cadeira estofada com pés palito. Encosto em -Z. */
function Chair({ color = C.offWhite }: { color?: string }) {
  const leg = wood(C.walnut);
  return (
    <group>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <TaperLeg key={`${sx}${sz}`} p={[sx * 0.18, 0, sz * 0.17]} h={0.44} r={0.017} mat={leg} splay={[sx * 0.05, sz * 0.05]} />),
      )}
      <RBox p={[0, 0.47, 0.01]} s={[0.45, 0.06, 0.44]} r={0.025} mat={fabric(color)} />
      <RBox p={[0, 0.78, -0.21]} s={[0.43, 0.28, 0.045]} r={0.02} rot={[0.12, 0, 0]} mat={fabric(color)} />
      {[-1, 1].map((s) => (
        <Cyl key={s} p={[s * 0.17, 0.6, -0.2]} rt={0.012} h={0.3} rot={[0.12, 0, 0]} mat={leg} />
      ))}
    </group>
  );
}

function Plant({ h = 1.1, pot = C.terracota, seed = 1, leafColor = "#4c7a45" }: { h?: number; pot?: string; seed?: number; leafColor?: string }) {
  const leaves = useMemo(() => {
    let s = seed * 9301 + 49297;
    const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const n = Math.round(14 + h * 12);
    return Array.from({ length: n }).map((_, i) => {
      const t = i / n;
      return {
        y: 0.32 + h * (0.25 + t * 0.62),
        yaw: i * 2.399 + rand() * 0.4,
        tilt: 0.5 + (1 - t) * 0.7 + rand() * 0.2,
        size: (0.13 + rand() * 0.07) * (0.7 + h * 0.4) * (1 - t * 0.35),
        shade: rand(),
      };
    });
  }, [h, seed]);
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(0.45, 0.25, 0.4, 0.75, 0, 1);
    sh.bezierCurveTo(-0.4, 0.75, -0.45, 0.25, 0, 0);
    return new THREE.ShapeGeometry(sh, 6);
  }, []);
  const potH = 0.3 + h * 0.06;
  return (
    <group>
      <Lathe p={[0, 0, 0]} pts={[[0, 0], [0.12, 0], [0.15, 0.03], [0.17, potH], [0.155, potH], [0, potH - 0.02]]} mat={ceramic(pot)} />
      <Cyl p={[0, potH - 0.025, 0]} rt={0.15} h={0.01} mat={matte("#3b2a1f")} />
      <Cyl p={[0, potH + (h * 0.75) / 2, 0]} rt={0.012} rb={0.018} h={h * 0.75} mat={matte("#5d4630")} />
      {leaves.map((lf, i) => (
        <group key={i} position={[0, lf.y, 0]} rotation={[0, lf.yaw, 0]}>
          <mesh
            geometry={geo}
            material={leaf(lf.shade > 0.6 ? "#5e8f52" : lf.shade > 0.3 ? leafColor : "#3d663a")}
            rotation={[lf.tilt, 0, 0]}
            scale={[lf.size * 1.4, lf.size * 2, 1]}
            castShadow
          />
        </group>
      ))}
    </group>
  );
}

function FloorLamp() {
  const night = useContext(NightContext);
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return <Cyl key={i} p={[Math.sin(a) * 0.1, 0.62, Math.cos(a) * 0.1]} rt={0.012} h={1.3} rot={[Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15]} mat={wood(C.walnut)} />;
      })}
      <Cyl p={[0, 1.45, 0]} rt={0.16} rb={0.2} h={0.28} mat={lampShade("#efe6d3")} open />
      <Sphere p={[0, 1.4, 0]} rad={0.035} mat={night ? glow("#ffd59a", 4) : matte("#f5f2ea")} />
    </group>
  );
}

function Pendant({ y = 2.6, drop = 0.8, color = C.black, kind = "cone" }: { y?: number; drop?: number; color?: string; kind?: "cone" | "dome" | "globe" }) {
  const night = useContext(NightContext);
  const by = y - drop;
  return (
    <Tall minH={2.55}>
      <group>
        <Cyl p={[0, y - 0.01, 0]} rt={0.05} h={0.02} mat={matte(color)} />
        <Cyl p={[0, y - drop / 2, 0]} rt={0.003} h={drop} mat={matte(C.black)} />
        {kind === "cone" && <Lathe p={[0, by - 0.18, 0]} pts={[[0.2, 0], [0.19, 0.01], [0.04, 0.18], [0.02, 0.2], [0, 0.2]]} mat={lacquer(color)} />}
        {kind === "dome" && <Lathe p={[0, by - 0.15, 0]} pts={[[0.23, 0], [0.22, 0.005], [0.2, 0.08], [0.12, 0.14], [0.03, 0.16], [0, 0.16]]} mat={metal(color, 0.3)} />}
        {kind === "globe" && <Sphere p={[0, by - 0.12, 0]} rad={0.13} mat={night ? glow("#fff1d6", 1.2) : glass("#f4f1ea", 0.55)} />}
        <Sphere p={[0, by - 0.13, 0]} rad={0.04} mat={night ? glow("#ffd59a", 5) : matte("#f5f2ea")} />
      </group>
    </Tall>
  );
}

function Frame({ w, h, c, c2 = C.offWhite }: { w: number; h: number; c: string; c2?: string }) {
  return (
    <group>
      <RBox p={[0, 0, 0]} s={[w, h, 0.03]} r={0.004} mat={wood(C.walnut)} shadow={false} />
      <Box p={[0, 0, 0.016]} s={[w - 0.05, h - 0.05, 0.002]} mat={matte("#f7f4ee")} shadow={false} />
      <Box p={[-w * 0.06, h * 0.05, 0.018]} s={[w * 0.45, h * 0.55, 0.002]} mat={matte(c)} shadow={false} />
      <mesh position={[w * 0.12, -h * 0.1, 0.019]}>
        <circleGeometry args={[Math.min(w, h) * 0.18, 32]} />
        <meshStandardMaterial color={c2} roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ====================================================================== */
/* cozinha                                                                */
/* ====================================================================== */

function BaseCabinets({ len, d = 0.6, color = C.sage }: { len: number; d?: number; color?: string }) {
  const n = Math.max(1, Math.round(len / 0.5));
  const dw = len / n;
  return (
    <group>
      <Box p={[0, 0.05, -0.03]} s={[len, 0.1, d - 0.08]} mat={matte("#2a2a2a")} />
      <Box p={[0, 0.47, -0.01]} s={[len, 0.74, d - 0.04]} mat={lacquer(color)} />
      {Array.from({ length: n }).map((_, i) => (
        <group key={i}>
          <RBox p={[-len / 2 + dw * (i + 0.5), 0.47, d / 2 - 0.02]} s={[dw - 0.004, 0.72, 0.02]} r={0.004} mat={lacquer(color)} />
          <RBox p={[-len / 2 + dw * (i + 0.5), 0.8, d / 2 + 0.005]} s={[dw * 0.6, 0.012, 0.015]} r={0.005} mat={metal(C.brass, 0.3)} />
        </group>
      ))}
      <RBox p={[0, 0.865, 0.005]} s={[len, 0.03, d + 0.01]} r={0.004} mat={stone("#ece9e3")} />
    </group>
  );
}

function Cooktop() {
  return (
    <group>
      <RBox p={[0, 0.884, 0]} s={[0.58, 0.006, 0.5]} r={0.002} mat={screen()} shadow={false} />
      {[[-0.14, -0.11, 0.09], [0.14, -0.11, 0.07], [-0.14, 0.12, 0.07], [0.14, 0.12, 0.09]].map(([x, z, r], i) => (
        <Torus key={i} p={[x, 0.888, z]} R={r} t={0.002} rot={[Math.PI / 2, 0, 0]} mat={matte("#55585c")} />
      ))}
      {/* panela */}
      <Lathe p={[-0.14, 0.888, -0.11]} pts={[[0, 0], [0.09, 0], [0.1, 0.01], [0.1, 0.12], [0.095, 0.12], [0, 0.11]]} mat={metal("#bfc3c6", 0.25)} />
      <Box p={[-0.14, 0.99, -0.24]} s={[0.02, 0.02, 0.18]} mat={matte(C.black)} />
    </group>
  );
}

function Sink() {
  return (
    <group>
      <RBox p={[0, 0.882, 0]} s={[0.56, 0.004, 0.44]} r={0.002} mat={metal("#b9bdc1", 0.25)} shadow={false} />
      <Box p={[0, 0.885, 0]} s={[0.48, 0.002, 0.36]} mat={metal("#7e8388", 0.35)} shadow={false} />
      {/* misturador gourmet */}
      <Cyl p={[0, 0.98, -0.24]} rt={0.018} h={0.2} mat={metal(C.black, 0.35)} />
      <Torus p={[0, 1.08, -0.15]} R={0.09} t={0.013} arc={Math.PI} rot={[0, Math.PI / 2, 0]} mat={metal(C.black, 0.35)} />
      <Cyl p={[0, 1.04, -0.06]} rt={0.016} h={0.08} mat={metal(C.black, 0.35)} />
    </group>
  );
}

function UpperCabinet({ len }: { len: number }) {
  const n = Math.max(1, Math.round(len / 0.5));
  const dw = len / n;
  const night = useContext(NightContext);
  return (
    <group>
      <Box p={[0, 1.88, -0.13]} s={[len, 0.68, 0.33]} mat={lacquer(C.white)} />
      {Array.from({ length: n }).map((_, i) => (
        <RBox key={i} p={[-len / 2 + dw * (i + 0.5), 1.88, 0.04]} s={[dw - 0.004, 0.66, 0.02]} r={0.004} mat={lacquer(C.white)} />
      ))}
      <Box p={[0, 1.535, -0.15]} s={[len - 0.05, 0.01, 0.03]} mat={glow("#ffe2b0", night ? 3 : 0.8)} shadow={false} />
    </group>
  );
}

function Fridge() {
  const steel = lacquer("#d3d6d8");
  return (
    <group>
      <RBox p={[0, 0.9, 0]} s={[0.62, 1.8, 0.62]} r={0.03} mat={steel} />
      <Box p={[0, 1.28, 0.311]} s={[0.6, 0.006, 0.004]} mat={matte("#5e6266")} shadow={false} />
      <RBox p={[-0.26, 1.48, 0.33]} s={[0.02, 0.28, 0.03]} r={0.008} mat={metal("#8d9196", 0.25)} />
      <RBox p={[-0.26, 0.85, 0.33]} s={[0.02, 0.55, 0.03]} r={0.008} mat={metal("#8d9196", 0.25)} />
      <Box p={[0.15, 1.12, 0.312]} s={[0.12, 0.08, 0.004]} mat={screen()} shadow={false} />
    </group>
  );
}

/* ====================================================================== */
/* banho e área de serviço                                                */
/* ====================================================================== */

function Toilet() {
  const cer = ceramic(C.white);
  return (
    <group>
      <Lathe p={[0, 0, 0.04]} pts={[[0, 0], [0.12, 0], [0.11, 0.12], [0.13, 0.3], [0.18, 0.38], [0, 0.38]]} scale={[1, 1, 1.3]} mat={cer} />
      <RBox p={[0, 0.405, 0.06]} s={[0.36, 0.03, 0.46]} r={0.014} mat={cer} />
      <RBox p={[0, 0.48, -0.19]} s={[0.36, 0.42, 0.14]} r={0.03} mat={cer} />
      <RBox p={[0, 0.7, -0.19]} s={[0.37, 0.025, 0.15]} r={0.01} mat={cer} />
      <Cyl p={[0, 0.72, -0.19]} rt={0.02} h={0.01} mat={metal(C.steel)} />
    </group>
  );
}

function Vanity() {
  const night = useContext(NightContext);
  return (
    <group>
      <RBox p={[0, 0.62, 0.02]} s={[0.6, 0.34, 0.44]} r={0.008} mat={wood(C.oak)} />
      <Box p={[0, 0.6, 0.241]} s={[0.56, 0.004, 0.004]} mat={matte("#5a4130")} shadow={false} />
      <RBox p={[0, 0.81, 0.02]} s={[0.62, 0.03, 0.46]} r={0.004} mat={stone("#e6e2da")} />
      {/* cuba de apoio */}
      <Lathe p={[0, 0.825, 0.04]} pts={[[0, 0], [0.1, 0], [0.17, 0.04], [0.19, 0.12], [0.18, 0.12], [0.16, 0.05], [0, 0.03]]} mat={ceramic(C.white)} />
      <Cyl p={[0, 1.0, -0.18]} rt={0.014} h={0.35} mat={metal(C.black, 0.35)} />
      <Cyl p={[0, 1.16, -0.11]} rt={0.012} h={0.15} rot={[Math.PI / 2, 0, 0]} mat={metal(C.black, 0.35)} />
      {/* frascos */}
      <Lathe p={[0.22, 0.825, -0.12]} pts={[[0, 0], [0.03, 0], [0.03, 0.12], [0.01, 0.14], [0.01, 0.17], [0, 0.17]]} mat={ceramic(C.sage)} />
      <Tall>
        <Cyl p={[0, 1.55, -0.205]} rt={0.3} h={0.015} rot={[Math.PI / 2, 0, 0]} seg={48} mat={mirror()} />
        <Torus p={[0, 1.55, -0.21]} R={0.3} t={0.008} mat={night ? glow("#ffe2b0", 2) : metal(C.brass, 0.3)} />
      </Tall>
    </group>
  );
}

function Shower({ w, d }: { w: number; d: number }) {
  const frame = metal(C.black, 0.35);
  return (
    <group>
      <Box p={[0, 0.016, 0]} s={[w, 0.012, d]} mat={stone("#cfd3d3")} shadow={false} />
      <Box p={[0, 0.024, 0.1]} s={[0.6, 0.004, 0.05]} mat={metal(C.steel)} shadow={false} />
      {/* vidro fixo + porta de correr */}
      <Box p={[-w / 4, 1.0, d / 2]} s={[w / 2, 1.95, 0.008]} mat={glass("#d8ecf2", 0.16)} shadow={false} />
      <Box p={[w / 4, 1.0, d / 2 - 0.025]} s={[w / 2, 1.95, 0.008]} mat={glass("#d8ecf2", 0.16)} shadow={false} />
      <Box p={[0, 1.98, d / 2 - 0.012]} s={[w, 0.025, 0.05]} mat={frame} />
      <Box p={[0, 0.03, d / 2 - 0.012]} s={[w, 0.02, 0.05]} mat={frame} />
      <Box p={[w / 2 - 0.08, 1.05, d / 2 + 0.012]} s={[0.015, 0.3, 0.02]} mat={frame} />
      <Tall minH={2.1}>
        <Cyl p={[0, 2.08, -d / 2 + 0.25]} rt={0.12} h={0.01} mat={frame} />
        <Box p={[0, 2.1, -d / 2 + 0.12]} s={[0.02, 0.02, 0.25]} mat={frame} />
      </Tall>
      <Cyl p={[0, 1.1, -d / 2 + 0.01]} rt={0.05} h={0.02} rot={[Math.PI / 2, 0, 0]} mat={frame} />
      {/* nicho */}
      <Box p={[-0.32, 1.15, -d / 2 + 0.03]} s={[0.4, 0.3, 0.06]} mat={matte("#d9d2c4")} />
      <Lathe p={[-0.42, 1.0, -d / 2 + 0.04]} pts={[[0, 0], [0.025, 0], [0.025, 0.16], [0, 0.18]]} mat={ceramic(C.terracota)} />
      <Lathe p={[-0.33, 1.0, -d / 2 + 0.04]} pts={[[0, 0], [0.025, 0], [0.025, 0.14], [0, 0.16]]} mat={ceramic(C.white)} />
    </group>
  );
}

function Washer() {
  return (
    <group>
      <RBox p={[0, 0.43, 0]} s={[0.6, 0.86, 0.6]} r={0.025} mat={lacquer(C.white)} />
      <Torus p={[0, 0.42, 0.3]} R={0.17} t={0.025} mat={metal("#9aa0a6", 0.3)} />
      <Cyl p={[0, 0.42, 0.3]} rt={0.16} h={0.01} rot={[Math.PI / 2, 0, 0]} mat={glass("#5d7885", 0.6)} />
      <Box p={[0, 0.79, 0.301]} s={[0.56, 0.1, 0.004]} mat={matte("#e4e6e8")} shadow={false} />
      <Cyl p={[0.18, 0.79, 0.305]} rt={0.03} h={0.02} rot={[Math.PI / 2, 0, 0]} mat={metal(C.steel)} />
    </group>
  );
}

function Tank() {
  const cer = ceramic("#f1f1ef");
  return (
    <group>
      <RBox p={[0, 0.82, 0]} s={[0.5, 0.28, 0.45]} r={0.02} mat={cer} />
      <Box p={[0, 0.94, 0.04]} s={[0.42, 0.04, 0.32]} mat={matte("#c9cccc")} shadow={false} />
      <Lathe p={[0, 0, -0.1]} pts={[[0, 0], [0.09, 0], [0.06, 0.1], [0.06, 0.68], [0, 0.68]]} mat={cer} />
      <Cyl p={[0, 1.05, -0.19]} rt={0.012} h={0.2} mat={metal(C.steel)} />
      {/* cesto de roupa */}
      <At x={0} z={0.05}>
        <Lathe p={[0.75, 0, 0.2]} pts={[[0, 0], [0.16, 0], [0.19, 0.45], [0.18, 0.45], [0, 0.02]]} mat={fabric("#c9b48f")} />
      </At>
    </group>
  );
}

function ClothesRack({ len }: { len: number }) {
  return (
    <Tall minH={2.55}>
      <group>
        {[-0.2, -0.07, 0.07, 0.2].map((z) => (
          <Cyl key={z} p={[0, 2.35, z]} rt={0.008} h={len} rot={[0, 0, Math.PI / 2]} mat={metal(C.steel)} />
        ))}
        <RBox p={[-0.15, 2.07, -0.07]} s={[0.36, 0.55, 0.01]} r={0.004} mat={fabric(C.navy)} />
        <RBox p={[0.22, 2.12, 0.07]} s={[0.3, 0.45, 0.01]} r={0.004} mat={fabric(C.mustard)} />
      </group>
    </Tall>
  );
}

/* ====================================================================== */
/* composição dos ambientes (medidas conforme a planta)                   */
/* ====================================================================== */

export function Furniture() {
  return (
    <group>
      {/* ===== QUARTO 1 (3,75 x 2,55) ===== */}
      <Paint x0={0} x1={3.15} z0={6.64} z1={6.648} c={C.sage} />
      <At x={1.42} z={5.2}>
        <Rug w={2.05} d={1.45} seed={4} a="#d6d0c4" b="#a59c8c" />
      </At>
      <At x={1.42} z={5.66} rot={180}>
        <Bed w={1.42} l={1.95} duvet={C.terracota} accent={C.sage} throwColor={C.offWhite} />
      </At>
      <At x={0.44} z={6.42} rot={180}>
        <Nightstand />
      </At>
      <At x={2.4} z={6.42} rot={180}>
        <Nightstand />
      </At>
      <At x={3.44} z={5.84} rot={-90}>
        <Wardrobe w={1.55} d={0.6} doors={3} woodDoors />
      </At>
      <At x={0.9} z={4.12}>
        <Curtain w={1.4} h={2.35} color={C.linen} />
      </At>
      <Tall>
        <At x={1.42} y={1.7} z={6.62} rot={180}>
          <Frame w={0.9} h={0.5} c={C.mustard} c2={C.terracota} />
        </At>
      </Tall>
      <At x={1.42} z={5.3}>
        <Pendant color="#e8dccb" drop={0.4} kind="dome" />
      </At>

      {/* ===== QUARTO 2 (2,40 x 3,00) – cama de solteiro na parede da janela ===== */}
      <Paint x0={2.8} x1={2.808} z0={0} z1={3.0} c="#d8bba5" />
      <At x={4.17} z={0.56} rot={-90}>
        <Bed w={0.95} l={1.95} duvet={C.navy} accent="#cbb59b" throwColor={C.mustard} />
      </At>
      <At x={3.8} z={1.35}>
        <Rug w={1.5} d={0.75} seed={9} a="#e4ddd0" b={C.navy} />
      </At>
      <At x={4.95} z={1.55} rot={-90}>
        <Desk />
      </At>
      <At x={4.55} z={1.55} rot={90}>
        <OfficeChair />
      </At>
      <At x={4.53} z={2.7} rot={180}>
        <Wardrobe w={1.34} d={0.6} doors={2} color={C.white} />
      </At>
      <At x={4.0} z={0.04}>
        <Blind w={1.2} drop={0.55} />
      </At>
      <Tall>
        {[0.45, 0.95].map((z, i) => (
          <At key={z} x={2.83} y={1.5 + i * 0.12} z={z} rot={90}>
            <Frame w={0.35} h={0.45} c={[C.terracota, C.sage][i]} c2={[C.navy, C.mustard][i]} />
          </At>
        ))}
      </Tall>
      <At x={3.1} z={2.0}>
        <Plant h={0.7} pot={C.white} seed={3} />
      </At>
      <At x={4.0} z={1.5}>
        <Pendant color={C.mustard} drop={0.35} kind="globe" />
      </At>

      {/* ===== BANHO ===== */}
      <TilePanel x0={1.45} x1={1.456} z0={1.6} z1={4.0} y1={2.1} />
      <TilePanel x0={1.45} x1={2.7} z0={1.6} z1={1.606} y1={1.5} />
      <TilePanel x0={2.694} x1={2.7} z0={1.6} z1={3.2} y1={2.1} />
      <At x={2.075} z={2.05}>
        <Shower w={1.25} d={0.9} />
      </At>
      <At x={1.7} z={2.95} rot={90}>
        <Toilet />
      </At>
      <At x={1.69} z={3.62} rot={90}>
        <Vanity />
      </At>
      <At x={2.2} z={3.55}>
        <RBox p={[0, 0.012, 0]} s={[0.45, 0.012, 0.65]} r={0.006} mat={fabric("#e7e1d6")} shadow={false} />
      </At>
      <Tall>
        <At x={2.66} y={1.35} z={2.95} rot={-90}>
          <Cyl p={[0, 0.02, 0]} rt={0.008} h={0.5} rot={[0, 0, Math.PI / 2]} mat={metal(C.black, 0.35)} />
          <RBox p={[0, -0.22, 0.02]} s={[0.42, 0.48, 0.025]} r={0.01} mat={fabric(C.offWhite)} />
        </At>
      </Tall>

      {/* ===== CIRCULAÇÃO ===== */}
      <Tall>
        <At x={3.33} y={1.5} z={3.115}>
          <Frame w={0.6} h={0.4} c={C.terracota} c2={C.sage} />
        </At>
      </Tall>

      {/* ===== SALA (3,90 x 4,35) ===== */}
      <Paint x0={3.85} x1={3.858} z0={4.1} z1={6.65} c="#c99a7d" />
      <At x={6.7} z={3.3}>
        <Rug w={1.95} d={2.05} seed={2} a="#ddd5c6" b={C.terracota} />
      </At>
      <At x={5.55} z={2.92} rot={90}>
        <TvUnit />
      </At>
      <At x={7.31} z={3.42} rot={-90}>
        <Sofa w={2.0} />
      </At>
      <At x={6.4} z={3.3}>
        <CoffeeTable />
      </At>
      <At x={6.45} z={4.2} rot={180}>
        <Armchair />
      </At>
      <At x={5.8} z={3.95}>
        <FloorLamp />
      </At>
      <At x={6.75} z={2.36}>
        <Curtain w={1.7} h={2.35} color={C.offWhite} gather={0.28} />
      </At>
      <At x={5.0} z={5.4}>
        <Rug w={1.6} d={2.2} seed={5} a="#cfc6b6" b="#8c826f" />
        <DiningTable w={0.8} l={1.2} />
        {[-0.3, 0.3].map((z) => (
          <group key={z}>
            <At x={-0.56} z={z} rot={90}>
              <Chair />
            </At>
            <At x={0.56} z={z} rot={-90}>
              <Chair />
            </At>
          </group>
        ))}
        <At x={0} z={-0.8} rot={0}>
          <Chair color={C.mustard} />
        </At>
        <At x={0} z={0.8} rot={180}>
          <Chair color={C.mustard} />
        </At>
        <Pendant drop={0.85} color={C.black} kind="cone" />
      </At>
      <Tall>
        <At x={3.875} y={1.55} z={5.05} rot={90}>
          <Frame w={0.6} h={0.8} c={C.sage} c2={C.mustard} />
        </At>
        <At x={3.875} y={1.45} z={5.85} rot={90}>
          <Frame w={0.4} h={0.55} c={C.navy} c2={C.offWhite} />
        </At>
      </Tall>
      <At x={4.12} z={6.37}>
        <Plant h={1.35} seed={2} />
      </At>
      <At x={6.5} z={3.3}>
        <Pendant color={C.white} drop={0.5} kind="dome" />
      </At>

      {/* ===== COZINHA ===== */}
      <TilePanel x0={9.494} x1={9.5} z0={3.4} z1={6.1} y0={0.88} y1={1.5} />
      <At x={9.2} z={4.38} rot={-90}>
        <BaseCabinets len={1.96} />
        <At x={-0.55} z={0}>
          <Cooktop />
        </At>
        <At x={0.4} z={0}>
          <Sink />
        </At>
        <Tall minH={2.2}>
          <UpperCabinet len={1.96} />
        </Tall>
        {/* objetos na bancada */}
        <RBox p={[0.0, 0.9, -0.17]} s={[0.3, 0.015, 0.2]} r={0.005} mat={wood(C.oakLight)} />
        <Lathe p={[-0.1, 0.88, -0.2]} pts={[[0, 0], [0.07, 0], [0.075, 0.12], [0.05, 0.2], [0, 0.2]]} mat={lacquer(C.terracota)} />
        <Lathe p={[0.82, 0.88, -0.18]} pts={[[0, 0], [0.05, 0], [0.05, 0.14], [0, 0.14]]} mat={ceramic(C.white)} />
        <At x={0.82} z={-0.18} y={0.88}>
          {[0, 1, 2].map((i) => (
            <Cyl key={i} p={[(i - 1) * 0.015, 0.2, 0]} rt={0.006} h={0.16} rot={[0, 0, (i - 1) * 0.15]} mat={wood(C.walnut)} />
          ))}
        </At>
      </At>
      <At x={9.17} z={5.74} rot={-90}>
        <Fridge />
      </At>
      <At x={8.6} z={4.4}>
        <Pendant color={C.sage} drop={0.6} kind="cone" />
      </At>

      {/* ===== ÁREA DE SERVIÇO ===== */}
      <At x={8.25} z={2.55}>
        <Tank />
      </At>
      <At x={9.12} z={2.62}>
        <Washer />
      </At>
      <At x={8.7} z={2.8}>
        <ClothesRack len={1.2} />
      </At>
      <At x={8.55} z={2.3} rot={0}>
        <Blind w={0.85} drop={0.4} />
      </At>
    </group>
  );
}

export const roomLights: [number, number][] = [
  [6.5, 3.4],
  [5.0, 5.4],
  [1.5, 5.3],
  [4.0, 1.5],
  [2.1, 3.0],
  [8.6, 4.4],
  [3.3, 3.55],
];
