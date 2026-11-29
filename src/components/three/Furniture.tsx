"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { At, Box, Cyl, Sphere } from "./primitives";
import { rugTexture, subwayTexture } from "./textures";

/** true quando as paredes estão cortadas (modo maquete): esconde o que fica preso no alto das paredes */
export const CutContext = createContext<number>(2.6);

function Tall({ minH = 1.3, children }: { minH?: number; children: ReactNode }) {
  const h = useContext(CutContext);
  return h >= minH ? <>{children}</> : null;
}

/* ---------- paleta ---------- */
const OAK = "#c49a6c";
const OAK_DARK = "#8a5f3b";
const WALNUT = "#5e4130";
const WHITE = "#f4f2ee";
const BLACK = "#26282b";
const STEEL = "#a9adb1";
const LINEN = "#ece6dc";
const SAGE = "#9fae94";
const TERRACOTA = "#c4795a";
const MUSTARD = "#d0a24a";
const NAVY = "#34465e";
const SOFA = "#a7a198";

/* ---------- pintura / revestimento de parede ---------- */
function Paint({
  x0,
  x1,
  z0,
  z1,
  y0 = 0,
  y1 = 2.6,
  c,
}: {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0?: number;
  y1?: number;
  c: string;
}) {
  const h = Math.min(y1, useContext(CutContext)) - y0;
  if (h <= 0) return null;
  return (
    <Box
      p={[(x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2]}
      s={[Math.max(x1 - x0, 0.004), h, Math.max(z1 - z0, 0.004)]}
      c={c}
      r={0.95}
      shadow={false}
    />
  );
}

function TilePanel({
  x0,
  x1,
  z0,
  z1,
  y0 = 0,
  y1,
}: {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0?: number;
  y1: number;
}) {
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
      <meshStandardMaterial map={tex} roughness={0.25} />
    </mesh>
  );
}

/* ---------- peças ---------- */

function Rug({ w, d, seed, a, b }: { w: number; d: number; seed: number; a: string; b: string }) {
  const tex = useMemo(() => rugTexture(seed, a, b), [seed, a, b]);
  return (
    <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

function Bed({ w, l, duvet, accent }: { w: number; l: number; duvet: string; accent: string }) {
  return (
    <group>
      <Box p={[0, 0.15, 0]} s={[w, 0.22, l]} c={OAK_DARK} r={0.7} />
      <Box p={[0, 0.36, 0.02]} s={[w - 0.06, 0.22, l - 0.08]} c={WHITE} r={0.9} />
      {/* cabeceira estofada */}
      <Box p={[0, 0.6, -l / 2 + 0.04]} s={[w + 0.16, 1.0, 0.08]} c={accent} r={1} />
      {/* edredom */}
      <Box p={[0, 0.49, 0.22]} s={[w - 0.02, 0.06, l - 0.5]} c={duvet} r={1} />
      <Box p={[0, 0.5, l / 2 - 0.35]} s={[w + 0.01, 0.08, 0.45]} c={LINEN} r={1} />
      {/* travesseiros */}
      {[-1, 1].map((sgn) => (
        <Box key={sgn} p={[(sgn * w) / 4, 0.55, -l / 2 + 0.25]} s={[w / 2 - 0.1, 0.13, 0.32]} c={WHITE} r={1} />
      ))}
      <Box p={[0, 0.6, -l / 2 + 0.42]} s={[0.4, 0.16, 0.1]} c={MUSTARD} r={1} rot={[-0.3, 0, 0]} />
    </group>
  );
}

function Nightstand({ lamp = true }: { lamp?: boolean }) {
  return (
    <group>
      <Box p={[0, 0.27, 0]} s={[0.42, 0.42, 0.38]} c={OAK} r={0.6} />
      <Box p={[0, 0.03, 0]} s={[0.36, 0.06, 0.32]} c={BLACK} />
      <Box p={[0, 0.32, 0.191]} s={[0.3, 0.012, 0.004]} c={OAK_DARK} shadow={false} />
      {lamp && (
        <>
          <Cyl p={[0.05, 0.56, -0.04]} rt={0.05} rb={0.07} h={0.12} c={TERRACOTA} />
          <Cyl p={[0.05, 0.71, -0.04]} rt={0.09} rb={0.12} h={0.17} c="#f6eedc" emissive="#ffd9a0" emissiveIntensity={0.25} />
        </>
      )}
      <Box p={[-0.1, 0.5, 0.05]} s={[0.14, 0.03, 0.2]} c={NAVY} />
    </group>
  );
}

function Wardrobe({ w, h: fullH = 2.3, d = 0.6, c = WHITE, doors = 3 }: { w: number; h?: number; d?: number; c?: string; doors?: number }) {
  const h = Math.min(fullH, useContext(CutContext) + 0.1);
  const dw = w / doors;
  return (
    <group>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} c={c} r={0.55} />
      {Array.from({ length: doors - 1 }).map((_, i) => (
        <Box key={i} p={[-w / 2 + dw * (i + 1), h / 2, d / 2 + 0.002]} s={[0.006, h - 0.04, 0.004]} c="#c9c4bc" shadow={false} />
      ))}
      {Array.from({ length: doors }).map((_, i) => (
        <Box key={`p${i}`} p={[-w / 2 + dw * i + dw / 2 + (i % 2 ? -1 : 1) * (dw / 2 - 0.06), h * 0.48, d / 2 + 0.015]} s={[0.02, 0.5, 0.02]} c={OAK_DARK} />
      ))}
    </group>
  );
}

function Sofa({ w }: { w: number }) {
  const d = 0.88;
  return (
    <group>
      <Box p={[0, 0.12, 0]} s={[w, 0.16, d]} c="#7d776f" />
      <Box p={[0, 0.3, 0.06]} s={[w - 0.3, 0.2, d - 0.18]} c={SOFA} r={1} />
      {[-1, 1].map((s) => (
        <Box key={s} p={[(s * (w - 0.15)) / 2, 0.36, 0]} s={[0.15, 0.44, d]} c={SOFA} r={1} />
      ))}
      <Box p={[0, 0.55, -d / 2 + 0.11]} s={[w - 0.3, 0.6, 0.22]} c={SOFA} r={1} />
      {/* almofadas */}
      <Box p={[-w / 2 + 0.42, 0.6, -d / 2 + 0.3]} s={[0.42, 0.38, 0.12]} c={MUSTARD} r={1} rot={[-0.25, 0.15, 0]} />
      <Box p={[w / 2 - 0.42, 0.6, -d / 2 + 0.3]} s={[0.42, 0.38, 0.12]} c={TERRACOTA} r={1} rot={[-0.25, -0.15, 0]} />
      <Box p={[0, 0.6, -d / 2 + 0.3]} s={[0.4, 0.36, 0.12]} c={SAGE} r={1} rot={[-0.25, 0, 0]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Cyl key={`${sx}${sz}`} p={[(sx * (w - 0.1)) / 2, 0.025, (sz * (d - 0.1)) / 2]} rt={0.02} h={0.05} c={WALNUT} />
        )),
      )}
    </group>
  );
}

function Armchair() {
  return (
    <group>
      <Box p={[0, 0.28, 0.03]} s={[0.62, 0.16, 0.6]} c={TERRACOTA} r={1} />
      <Box p={[0, 0.55, -0.26]} s={[0.66, 0.55, 0.1]} c={TERRACOTA} r={1} rot={[-0.15, 0, 0]} />
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 0.33, 0.42, 0]} s={[0.06, 0.06, 0.62]} c={OAK} />
      ))}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Cyl key={`${sx}${sz}`} p={[sx * 0.3, 0.13, sz * 0.27]} rt={0.018} h={0.26} c={OAK} />
        )),
      )}
    </group>
  );
}

function CoffeeTable() {
  return (
    <group>
      <Cyl p={[0, 0.38, 0]} rt={0.42} h={0.03} c={OAK} r={0.5} seg={40} />
      <Cyl p={[0, 0.19, 0]} rt={0.05} rb={0.18} h={0.36} c={BLACK} r={0.6} />
      <Box p={[-0.1, 0.42, 0.05]} s={[0.24, 0.04, 0.18]} c={NAVY} />
      <Box p={[-0.1, 0.455, 0.05]} s={[0.2, 0.03, 0.15]} c={LINEN} />
      <Cyl p={[0.15, 0.45, -0.1]} rt={0.06} rb={0.05} h={0.11} c={WHITE} r={0.2} />
    </group>
  );
}

function TvUnit() {
  const ph = Math.min(2.4, useContext(CutContext));
  return (
    <group>
      {/* painel ripado */}
      <Box p={[0, ph / 2, -0.27]} s={[1.3, ph, 0.03]} c={WALNUT} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={i} p={[-0.6 + i * 0.109, ph / 2, -0.245]} s={[0.05, ph, 0.02]} c={OAK_DARK} r={0.6} />
      ))}
      {/* rack */}
      <Box p={[0, 0.3, -0.05]} s={[1.25, 0.36, 0.4]} c={WHITE} r={0.5} />
      <Box p={[0, 0.06, -0.05]} s={[1.15, 0.12, 0.36]} c={BLACK} />
      {/* TV 50" */}
      <Box p={[0, Math.min(1.25, ph - 0.36), -0.22]} s={[1.12, 0.65, 0.04]} c="#111214" r={0.2} m={0.3} />
      <Box p={[0, Math.min(1.25, ph - 0.36), -0.199]} s={[1.08, 0.61, 0.002]} c="#1c2430" r={0.1} emissive="#24344a" emissiveIntensity={0.3} shadow={false} />
      <Box p={[0.4, 0.52, -0.05]} s={[0.1, 0.08, 0.2]} c={TERRACOTA} />
      <Sphere p={[-0.4, 0.55, -0.05]} rad={0.08} c={SAGE} />
    </group>
  );
}

function DiningTable({ w, l }: { w: number; l: number }) {
  return (
    <group>
      <Box p={[0, 0.74, 0]} s={[w, 0.04, l]} c={OAK} r={0.45} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Box key={`${sx}${sz}`} p={[(sx * (w - 0.12)) / 2, 0.36, (sz * (l - 0.12)) / 2]} s={[0.05, 0.72, 0.05]} c={WALNUT} />
        )),
      )}
      <Box p={[0, 0.765, 0]} s={[0.3, 0.01, l - 0.3]} c={LINEN} shadow={false} />
      <Cyl p={[0, 0.83, 0]} rt={0.07} rb={0.05} h={0.14} c={MUSTARD} r={0.3} />
      <Sphere p={[0, 0.94, 0]} rad={0.09} c={SAGE} />
    </group>
  );
}

function Chair({ c = BLACK }: { c?: string }) {
  return (
    <group>
      <Box p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} c={c} r={0.8} />
      <Box p={[0, 0.72, -0.19]} s={[0.42, 0.3, 0.03]} c={c} r={0.8} rot={[-0.08, 0, 0]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <Cyl key={`${sx}${sz}`} p={[sx * 0.18, 0.22, sz * 0.18]} rt={0.015} h={0.44} c={OAK} />
        )),
      )}
    </group>
  );
}

function Stool() {
  return (
    <group>
      <Cyl p={[0, 0.46, 0]} rt={0.16} h={0.04} c={OAK} />
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return <Cyl key={i} p={[Math.cos(a) * 0.11, 0.22, Math.sin(a) * 0.11]} rt={0.014} h={0.46} c={BLACK} />;
      })}
    </group>
  );
}

function Plant({ h = 1.1, pot = TERRACOTA }: { h?: number; pot?: string }) {
  return (
    <group>
      <Cyl p={[0, 0.17, 0]} rt={0.17} rb={0.13} h={0.34} c={pot} r={0.9} />
      <Cyl p={[0, 0.2 + h * 0.3, 0]} rt={0.015} h={h * 0.6} c={OAK_DARK} />
      <Sphere p={[0, 0.3 + h * 0.55, 0]} rad={h * 0.28} c="#4f7a4a" r={1} scale={[1, 1.15, 1]} />
      <Sphere p={[0.12, 0.3 + h * 0.4, 0.05]} rad={h * 0.2} c="#5f8d55" r={1} />
      <Sphere p={[-0.1, 0.3 + h * 0.75, -0.05]} rad={h * 0.17} c="#3f6a3d" r={1} />
    </group>
  );
}

function FloorLamp() {
  return (
    <group>
      <Cyl p={[0, 0.015, 0]} rt={0.14} h={0.03} c={BLACK} />
      <Cyl p={[0, 0.75, 0]} rt={0.012} h={1.5} c={BLACK} m={0.6} r={0.3} />
      <Cyl p={[0, 1.55, 0]} rt={0.14} rb={0.2} h={0.25} c="#f3ead8" emissive="#ffd9a0" emissiveIntensity={0.25} />
    </group>
  );
}

function Pendant({ y = 2.6, drop = 0.8, c = BLACK, on }: { y?: number; drop?: number; c?: string; on: boolean }) {
  return (
    <Tall minH={2.55}>
      <group>
        <Cyl p={[0, y - drop / 2, 0]} rt={0.004} h={drop} c={BLACK} />
        <Cyl p={[0, y - drop - 0.08, 0]} rt={0.05} rb={0.2} h={0.18} c={c} r={0.4} m={0.2} />
        <Sphere p={[0, y - drop - 0.17, 0]} rad={0.05} c={on ? "#fff3d6" : "#eeeeee"} />
      </group>
    </Tall>
  );
}

function Frame({ w, h, c, mat = "#f7f4ee" }: { w: number; h: number; c: string; mat?: string }) {
  return (
    <group>
      <Box p={[0, 0, 0]} s={[w, h, 0.03]} c={BLACK} shadow={false} />
      <Box p={[0, 0, 0.016]} s={[w - 0.05, h - 0.05, 0.002]} c={mat} shadow={false} />
      <Box p={[0, 0, 0.018]} s={[w * 0.6, h * 0.6, 0.002]} c={c} shadow={false} />
    </group>
  );
}

/* ---------- cozinha ---------- */

function Counter({ len, d = 0.6 }: { len: number; d?: number }) {
  return (
    <group>
      <Box p={[0, 0.05, 0.03]} s={[len, 0.1, d - 0.06]} c={BLACK} />
      <Box p={[0, 0.47, 0]} s={[len, 0.74, d - 0.02]} c={SAGE} r={0.5} />
      {Array.from({ length: Math.round(len / 0.5) - 1 }).map((_, i) => (
        <Box key={i} p={[-len / 2 + (i + 1) * (len / Math.round(len / 0.5)), 0.47, d / 2 - 0.008]} s={[0.005, 0.72, 0.004]} c="#7f8d75" shadow={false} />
      ))}
      <Box p={[0, 0.86, 0.01]} s={[len, 0.03, d]} c="#e8e4dc" r={0.25} />
    </group>
  );
}

function Cooktop() {
  return (
    <group>
      <Box p={[0, 0.879, 0]} s={[0.58, 0.008, 0.5]} c="#15171a" r={0.15} m={0.2} />
      {[
        [-0.14, -0.12],
        [0.14, -0.12],
        [-0.14, 0.12],
        [0.14, 0.12],
      ].map(([x, z], i) => (
        <Cyl key={i} p={[x, 0.886, z]} rt={0.07} h={0.01} c="#2e3135" />
      ))}
    </group>
  );
}

function Sink() {
  return (
    <group>
      <Box p={[0, 0.877, 0]} s={[0.55, 0.006, 0.42]} c={STEEL} m={0.85} r={0.25} />
      <Box p={[0, 0.85, 0]} s={[0.48, 0.05, 0.36]} c="#8b9096" m={0.8} r={0.3} />
      <Cyl p={[0, 1.0, -0.22]} rt={0.015} h={0.26} c={STEEL} m={0.9} r={0.2} />
      <Box p={[0, 1.12, -0.13]} s={[0.025, 0.025, 0.2]} c={STEEL} m={0.9} r={0.2} />
    </group>
  );
}

function UpperCabinet({ len }: { len: number }) {
  return (
    <group>
      <Box p={[0, 1.85, -0.12]} s={[len, 0.7, 0.35]} c={WHITE} r={0.5} />
      {Array.from({ length: Math.round(len / 0.5) - 1 }).map((_, i) => (
        <Box key={i} p={[-len / 2 + (i + 1) * (len / Math.round(len / 0.5)), 1.85, 0.056]} s={[0.005, 0.68, 0.004]} c="#c9c4bc" shadow={false} />
      ))}
      <Box p={[0, 1.49, -0.12]} s={[len - 0.05, 0.015, 0.3]} c="#fff3d6" emissive="#ffe2b0" emissiveIntensity={0.6} shadow={false} />
    </group>
  );
}

function Fridge() {
  return (
    <group>
      <Box p={[0, 0.9, 0]} s={[0.62, 1.8, 0.62]} c="#d5d8db" m={0.5} r={0.3} />
      <Box p={[0, 1.27, 0.312]} s={[0.6, 0.006, 0.004]} c="#9da2a7" shadow={false} />
      <Box p={[-0.25, 1.0, 0.33]} s={[0.02, 0.4, 0.02]} c="#7d8287" m={0.8} />
      <Box p={[-0.25, 1.5, 0.33]} s={[0.02, 0.2, 0.02]} c="#7d8287" m={0.8} />
    </group>
  );
}

/* ---------- banho / A.S. ---------- */

function Toilet() {
  return (
    <group>
      <Box p={[0, 0.6, -0.27]} s={[0.38, 0.36, 0.16]} c={WHITE} r={0.15} />
      <Cyl p={[0, 0.2, -0.02]} rt={0.14} rb={0.12} h={0.4} c={WHITE} r={0.15} />
      <Sphere p={[0, 0.38, 0.05]} rad={0.18} c={WHITE} r={0.15} scale={[1, 0.25, 1.3]} />
    </group>
  );
}

function Vanity() {
  return (
    <group>
      <Box p={[0, 0.62, 0]} s={[0.6, 0.36, 0.46]} c={OAK} r={0.55} />
      <Box p={[0, 0.82, 0]} s={[0.62, 0.04, 0.48]} c="#efece6" r={0.2} />
      <Cyl p={[0, 0.87, 0.02]} rt={0.17} rb={0.14} h={0.08} c={WHITE} r={0.15} />
      <Cyl p={[0, 0.96, -0.17]} rt={0.012} h={0.2} c={STEEL} m={0.9} r={0.2} />
      <Tall>
        <Box p={[0, 1.45, -0.22]} s={[0.55, 0.75, 0.02]} c="#cfe1ea" m={0.9} r={0.05} />
        <Box p={[0, 1.88, -0.19]} s={[0.4, 0.04, 0.06]} c={BLACK} emissive="#ffe2b0" emissiveIntensity={0.4} />
      </Tall>
    </group>
  );
}

function Shower({ w, d }: { w: number; d: number }) {
  return (
    <group>
      <Box p={[0, 0.02, 0]} s={[w, 0.02, d]} c="#d9dcdc" r={0.3} />
      <Box p={[0, 0.032, 0.05]} s={[0.12, 0.004, 0.12]} c={STEEL} m={0.9} shadow={false} />
      {/* box de vidro */}
      <Box p={[-w / 4, 1.0, d / 2]} s={[w / 2, 1.95, 0.01]} c="#cfe8f0" opacity={0.25} r={0.05} shadow={false} />
      <Box p={[w / 4, 1.0, d / 2 - 0.02]} s={[w / 2, 1.95, 0.01]} c="#cfe8f0" opacity={0.25} r={0.05} shadow={false} />
      <Box p={[0, 1.99, d / 2]} s={[w, 0.02, 0.03]} c={BLACK} m={0.6} />
      <Tall minH={2.1}>
        <Cyl p={[0, 2.05, -d / 2 + 0.2]} rt={0.1} h={0.015} c={BLACK} m={0.6} />
        <Box p={[0, 2.08, -d / 2 + 0.1]} s={[0.02, 0.02, 0.2]} c={BLACK} m={0.6} />
      </Tall>
      <Box p={[-0.3, 1.1, -d / 2 + 0.03]} s={[0.35, 0.3, 0.06]} c="#ded7cb" />
    </group>
  );
}

function Washer() {
  return (
    <group>
      <Box p={[0, 0.43, 0]} s={[0.6, 0.86, 0.6]} c={WHITE} r={0.35} />
      <Cyl p={[0, 0.45, 0.301]} rt={0.19} h={0.01} c="#3b4148" rot={[Math.PI / 2, 0, 0]} r={0.2} />
      <Cyl p={[0, 0.45, 0.304]} rt={0.15} h={0.01} c="#8fb7c9" rot={[Math.PI / 2, 0, 0]} r={0.05} />
      <Box p={[0, 0.8, 0.3]} s={[0.56, 0.08, 0.01]} c="#d9dcdf" shadow={false} />
    </group>
  );
}

function Tank() {
  return (
    <group>
      <Box p={[0, 0.82, 0]} s={[0.5, 0.3, 0.45]} c="#e8e8e6" r={0.2} />
      <Box p={[0, 0.83, 0.03]} s={[0.42, 0.26, 0.34]} c="#cfd2d2" r={0.2} />
      <Cyl p={[0, 0.34, -0.1]} rt={0.05} h={0.66} c="#e8e8e6" r={0.2} />
      <Cyl p={[0, 1.1, -0.18]} rt={0.012} h={0.2} c={STEEL} m={0.9} />
    </group>
  );
}

function ClothesRack({ len }: { len: number }) {
  return (
    <Tall minH={2.55}>
      <group>
        {[-0.2, -0.07, 0.07, 0.2].map((z) => (
          <Cyl key={z} p={[0, 2.35, z]} rt={0.01} h={len} c={STEEL} rot={[0, 0, Math.PI / 2]} m={0.7} />
        ))}
        <Box p={[-0.15, 2.05, -0.07]} s={[0.35, 0.55, 0.01]} c={NAVY} />
        <Box p={[0.2, 2.1, 0.07]} s={[0.3, 0.45, 0.01]} c={MUSTARD} />
      </group>
    </Tall>
  );
}

/* ---------- composição dos ambientes ---------- */

export function Furniture({ night }: { night: boolean }) {
  return (
    <group>
      {/* ===== QUARTO 1 (casal) ===== */}
      <Paint x0={0} x1={3.75} z0={6.64} z1={6.648} c={SAGE} />
      <At x={1.5} z={5.5}>
        <Rug w={2.4} d={2.0} seed={4} a="#d8d2c6" b="#a49b8b" />
      </At>
      <At x={1.5} z={5.65} rot={180}>
        <Bed w={1.58} l={2.0} duvet={TERRACOTA} accent="#7f8f74" />
      </At>
      <At x={0.42} z={6.42} rot={180}>
        <Nightstand />
      </At>
      <At x={2.58} z={6.42} rot={180}>
        <Nightstand />
      </At>
      <At x={3.43} z={5.82} rot={-90}>
        <Wardrobe w={1.62} d={0.62} doors={3} c="#ebe6de" />
      </At>
      <At x={2.1} z={4.33}>
        <Box p={[0, 0.74, 0]} s={[0.9, 0.03, 0.42]} c={OAK} />
        {[-1, 1].map((s) => (
          <Box key={s} p={[s * 0.42, 0.37, 0]} s={[0.03, 0.72, 0.4]} c={BLACK} />
        ))}
        <Box p={[0.25, 0.8, -0.05]} s={[0.22, 0.08, 0.16]} c={NAVY} />
      </At>
      <At x={2.1} z={4.65}>
        <Stool />
      </At>
      <Tall>
        <At x={1.5} y={1.7} z={6.62} rot={180}>
          <Frame w={0.9} h={0.5} c={MUSTARD} />
        </At>
      </Tall>
      <At x={1.5} z={5.6}>
        <Pendant on={night} c="#e8dccb" drop={0.4} />
      </At>

      {/* ===== QUARTO 2 ===== */}
      <Paint x0={2.8} x1={2.808} z0={0} z1={3.0} c="#d8b9a2" />
      <At x={4.0} z={1.1}>
        <Rug w={2.0} d={1.6} seed={9} a="#e4ddd0" b={NAVY} />
      </At>
      <At x={4.0} z={0.95}>
        <Bed w={1.4} l={1.9} duvet={NAVY} accent="#cbb59b" />
      </At>
      <At x={3.05} z={0.25}>
        <Nightstand />
      </At>
      <At x={4.95} z={0.25}>
        <Nightstand lamp={false} />
      </At>
      <At x={4.0} z={2.1}>
        <Box p={[0, 0.42, 0]} s={[1.1, 0.06, 0.34]} c={OAK} />
        {[-1, 1].map((s) => (
          <Box key={s} p={[s * 0.5, 0.2, 0]} s={[0.04, 0.4, 0.3]} c={BLACK} />
        ))}
        <Box p={[-0.25, 0.5, 0]} s={[0.35, 0.1, 0.25]} c={MUSTARD} />
      </At>
      <At x={4.52} z={2.69} rot={180}>
        <Wardrobe w={1.36} d={0.6} doors={2} c={WHITE} />
      </At>
      <Tall>
        {[0.5, 1.0, 1.5].map((z, i) => (
          <At key={z} x={2.83} y={1.6 + (i % 2) * 0.15} z={z} rot={90}>
            <Frame w={0.35} h={0.45} c={[TERRACOTA, SAGE, NAVY][i]} />
          </At>
        ))}
      </Tall>
      <At x={3.15} z={1.95}>
        <Plant h={0.8} pot={WHITE} />
      </At>
      <At x={4.0} z={1.3}>
        <Pendant on={night} c={MUSTARD} drop={0.4} />
      </At>

      {/* ===== BANHO ===== */}
      <TilePanel x0={1.45} x1={1.456} z0={1.6} z1={4.0} y1={2.1} />
      <TilePanel x0={1.45} x1={2.7} z0={1.6} z1={1.606} y1={1.5} />
      <TilePanel x0={2.694} x1={2.7} z0={1.6} z1={3.2} y1={2.1} />
      <At x={2.075} z={2.05}>
        <Shower w={1.25} d={0.9} />
      </At>
      <At x={1.8} z={2.95} rot={90}>
        <Toilet />
      </At>
      <At x={1.69} z={3.65} rot={90}>
        <Vanity />
      </At>
      <Tall>
        <At x={2.66} y={1.4} z={2.95} rot={-90}>
          <Box p={[0, 0, 0]} s={[0.5, 0.02, 0.06]} c={STEEL} m={0.9} />
          <Box p={[0, -0.25, 0.02]} s={[0.45, 0.5, 0.02]} c={LINEN} />
        </At>
      </Tall>

      {/* ===== CIRCULAÇÃO ===== */}
      <Tall>
        <At x={3.33} y={1.5} z={3.115}>
          <Frame w={0.6} h={0.4} c={TERRACOTA} />
        </At>
      </Tall>

      {/* ===== SALA ===== */}
      <Paint x0={3.85} x1={3.858} z0={4.1} z1={6.65} c="#c99a7d" />
      <At x={6.55} z={3.45}>
        <Rug w={2.1} d={2.3} seed={2} a="#ddd5c6" b={TERRACOTA} />
      </At>
      <At x={5.62} z={2.95} rot={90}>
        <TvUnit />
      </At>
      <At x={7.31} z={3.45} rot={-90}>
        <Sofa w={2.0} />
      </At>
      <At x={6.35} z={3.4}>
        <CoffeeTable />
      </At>
      <At x={6.4} z={4.55} rot={180}>
        <Armchair />
      </At>
      <At x={5.75} z={4.25}>
        <FloorLamp />
      </At>
      <At x={4.95} z={5.4}>
        <Rug w={1.9} d={2.3} seed={5} a="#cfc6b6" b="#8c826f" />
        <DiningTable w={0.85} l={1.5} />
        {[4.92, 5.4, 5.88].map((z) => (
          <group key={z}>
            <At x={-0.62} z={z - 5.4} rot={90}>
              <Chair c={z === 5.4 ? MUSTARD : BLACK} />
            </At>
            <At x={0.62} z={z - 5.4} rot={-90}>
              <Chair c={z === 5.4 ? MUSTARD : BLACK} />
            </At>
          </group>
        ))}
        <Pendant on={night} drop={0.9} />
      </At>
      <Tall>
        <At x={3.875} y={1.55} z={5.0} rot={90}>
          <Frame w={0.6} h={0.8} c={SAGE} />
        </At>
        <At x={3.875} y={1.45} z={5.85} rot={90}>
          <Frame w={0.4} h={0.55} c={NAVY} />
        </At>
      </Tall>
      <At x={4.15} z={6.35}>
        <Plant h={1.3} />
      </At>
      <At x={5.45} z={6.4}>
        <Plant h={0.9} pot={BLACK} />
      </At>
      {/* aparador da entrada */}
      <At x={6.2} z={6.47} rot={180}>
        <Box p={[0, 0.4, 0]} s={[0.9, 0.04, 0.3]} c={OAK} />
        <Box p={[0, 0.2, 0]} s={[0.86, 0.36, 0.28]} c={WALNUT} />
        <Cyl p={[0.25, 0.5, 0]} rt={0.06} h={0.16} c={MUSTARD} />
      </At>
      <At x={6.5} z={3.4}>
        <Pendant on={night} c={WHITE} drop={0.5} />
      </At>

      {/* ===== COZINHA ===== */}
      <TilePanel x0={9.494} x1={9.5} z0={3.4} z1={6.1} y0={0.88} y1={1.5} />
      <At x={9.2} z={4.38} rot={-90}>
        <Counter len={1.96} />
        <At x={-0.55} z={0}>
          <Cooktop />
        </At>
        <At x={0.4} z={0}>
          <Sink />
        </At>
        <Tall minH={2.2}>
          <UpperCabinet len={1.96} />
        </Tall>
        <Box p={[0.85, 0.95, -0.15]} s={[0.12, 0.12, 0.12]} c={TERRACOTA} />
        <Cyl p={[0.0, 0.93, -0.18]} rt={0.05} h={0.1} c={WHITE} />
      </At>
      <At x={9.17} z={5.74} rot={-90}>
        <Fridge />
      </At>
      <At x={8.6} z={4.4}>
        <Pendant on={night} c={SAGE} drop={0.6} />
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
    </group>
  );
}

export const roomLights: [number, number][] = [
  [6.5, 3.4],
  [4.95, 5.4],
  [1.5, 5.6],
  [4.0, 1.3],
  [2.1, 3.0],
  [8.6, 4.4],
  [3.3, 3.55],
];

