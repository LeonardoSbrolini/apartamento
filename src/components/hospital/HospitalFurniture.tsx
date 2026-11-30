"use client";

import { Box, type V3 } from "@/components/three/primitives";

/**
 * Mobília da sala do vídeo (a única sala mobiliada do hospital): a sala
 * marcada como "Copa" na planta, ao lado da Lanchonete, com a entrada pelo
 * corredor ao lado do Depósito. Montada a partir do vídeo enviado: bancada
 * longa sob a janela de vidro jateado com prateleira de monitores, mesa em L
 * com TV de painel na parede, mesa de apoio, impressora, armário de aço e
 * ar-condicionado.
 *
 * Sala (interna): x 14,86 → 17,76 m, z 11,30 → 14,30 m.
 */

export const FURNISHED = { x0: 14.86, x1: 17.76, z0: 11.3, z1: 14.3 };

const WOOD = "#dccbb0";
const WOOD_EDGE = "#cdbb9d";
const LEG = "#4a4c50";
const BLACK = "#1d1f22";
const SCREEN = "#1c2b3d";
const GRAY_STEEL = "#8b8f92";

function Monitor({ p, facing, w = 0.55 }: { p: V3; facing: 1 | -1 | "x+" | "x-"; w?: number }) {
  // p = base no tampo; tela ~0.33 de altura
  const alongX = facing === 1 || facing === -1;
  const dir = facing === 1 || facing === "x+" ? 1 : -1;
  const [x, y, z] = p;
  const off = (d: number): V3 => (alongX ? [x, y, z + d * dir] : [x + d * dir, y, z]);
  const scr = (sx: number, sy: number, sz: number): V3 => (alongX ? [sx, sy, sz] : [sz, sy, sx]);
  return (
    <group>
      <Box p={[...off(0)].map((v, i) => (i === 1 ? y + 0.01 : v)) as V3} s={scr(0.2, 0.02, 0.16)} c={BLACK} r={0.5} />
      <Box p={[off(-0.03)[0], y + 0.13, off(-0.03)[2]]} s={scr(0.04, 0.24, 0.03)} c={BLACK} r={0.5} />
      <Box p={[off(-0.01)[0], y + 0.37, off(-0.01)[2]]} s={scr(w, 0.33, 0.03)} c={BLACK} r={0.4} />
      <Box
        p={[off(0.006)[0], y + 0.37, off(0.006)[2]]}
        s={scr(w - 0.03, 0.3, 0.005)}
        c={SCREEN}
        r={0.2}
        emissive="#3d6fa8"
        emissiveIntensity={0.35}
        shadow={false}
      />
    </group>
  );
}

function Chair({ p, rot = 0 }: { p: [number, number]; rot?: number }) {
  const [x, z] = p;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      {/* base estrela */}
      <Box p={[0, 0.04, 0]} s={[0.6, 0.04, 0.06]} c={BLACK} r={0.5} />
      <Box p={[0, 0.04, 0]} s={[0.06, 0.04, 0.6]} c={BLACK} r={0.5} />
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.38, 12]} />
        <meshStandardMaterial color="#6d7074" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* assento */}
      <Box p={[0, 0.47, 0]} s={[0.48, 0.08, 0.46]} c="#2a2c2f" r={0.85} />
      {/* encosto (atrás = +z local) */}
      <Box p={[0, 0.8, 0.22]} s={[0.44, 0.5, 0.07]} c="#2a2c2f" r={0.85} />
      <Box p={[0, 0.58, 0.24]} s={[0.05, 0.22, 0.04]} c={BLACK} r={0.5} />
      {/* braços */}
      <Box p={[-0.25, 0.62, 0.02]} s={[0.04, 0.03, 0.26]} c={BLACK} r={0.5} />
      <Box p={[0.25, 0.62, 0.02]} s={[0.04, 0.03, 0.26]} c={BLACK} r={0.5} />
    </group>
  );
}

function Tower({ p }: { p: [number, number] }) {
  return <Box p={[p[0], 0.22, p[1]]} s={[0.2, 0.44, 0.42]} c={BLACK} r={0.5} />;
}

function Keyboard({ p, alongX = true }: { p: V3; alongX?: boolean }) {
  return (
    <group>
      <Box p={p} s={alongX ? [0.8, 0.004, 0.32] : [0.32, 0.004, 0.8]} c="#26282b" r={0.95} shadow={false} />
      <Box p={[p[0], p[1] + 0.012, p[2]]} s={alongX ? [0.42, 0.02, 0.13] : [0.13, 0.02, 0.42]} c={BLACK} r={0.6} />
    </group>
  );
}

/** Tampo de mesa com painel frontal e pés (estilo escritório) */
function Desk({ x0, x1, z0, z1, h = 0.74 }: { x0: number; x1: number; z0: number; z1: number; h?: number }) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const w = x1 - x0;
  const d = z1 - z0;
  const legs: [number, number][] =
    w >= d
      ? [
          [x0 + 0.03, cz],
          [x1 - 0.03, cz],
        ]
      : [
          [cx, z0 + 0.03],
          [cx, z1 - 0.03],
        ];
  return (
    <group>
      <Box p={[cx, h - 0.0125, cz]} s={[w, 0.025, d]} c={WOOD} r={0.6} />
      {legs.map(([lx, lz], i) => (
        <Box key={i} p={[lx, (h - 0.025) / 2, lz]} s={w >= d ? [0.03, h - 0.025, d - 0.06] : [w - 0.06, h - 0.025, 0.03]} c={LEG} r={0.5} />
      ))}
    </group>
  );
}

export function HospitalFurniture() {
  const { x0, x1, z0, z1 } = FURNISHED;
  const D = 0.7; // profundidade da bancada

  return (
    <group>
      {/* piso porcelanato claro da sala e do corredor de entrada */}
      <mesh position={[(x0 + x1) / 2, 0.008, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[x1 - x0, z1 - z0]} />
        <meshStandardMaterial color="#e9e5df" roughness={0.3} />
      </mesh>
      <mesh position={[17.24, 0.008, 15.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.0, 2.3]} />
        <meshStandardMaterial color="#e9e5df" roughness={0.3} />
      </mesh>

      {/* janela de vidro jateado na parede da bancada (lado do hall) */}
      <Box p={[x0 + 0.004, 1.8, 12.8]} s={[0.008, 1.05, 2.6]} c="#f4f7f8" r={0.15} emissive="#ffffff" emissiveIntensity={0.25} shadow={false} />
      <Box p={[x0 + 0.02, 2.34, 12.8]} s={[0.04, 0.04, 2.7]} c="#9a9da0" m={0.5} r={0.4} />
      <Box p={[x0 + 0.02, 1.26, 12.8]} s={[0.04, 0.04, 2.7]} c="#9a9da0" m={0.5} r={0.4} />

      {/* bancada longa + prateleira elevada de monitores */}
      <Desk x0={x0} x1={x0 + D} z0={z0} z1={z1} />
      <Box p={[x0 + 0.13, 1.04, (z0 + z1) / 2]} s={[0.26, 0.03, z1 - z0 - 0.05]} c={WOOD_EDGE} r={0.6} />
      {[11.4, 12.8, 14.2].map((z, i) => (
        <Box key={`sup${i}`} p={[x0 + 0.13, 0.89, z]} s={[0.2, 0.28, 0.03]} c={LEG} r={0.5} />
      ))}
      {[11.75, 12.4, 13.05, 13.7].map((z, i) => (
        <Monitor key={`top${i}`} p={[x0 + 0.13, 1.055, z]} facing="x+" w={0.6} />
      ))}
      {[11.95, 13.25].map((z, i) => (
        <group key={`st${i}`}>
          <Monitor p={[x0 + 0.36, 0.74, z - 0.3]} facing="x+" />
          <Monitor p={[x0 + 0.36, 0.74, z + 0.3]} facing="x+" />
          <Keyboard p={[x0 + 0.58, 0.745, z]} alongX={false} />
          <Tower p={[x0 + 0.3, z + 0.55]} />
          <Chair p={[x0 + 1.05, z]} rot={Math.PI / 2} />
        </group>
      ))}
      {/* impressora na ponta da bancada */}
      <Box p={[x0 + 0.33, 0.86, 13.98]} s={[0.45, 0.24, 0.42]} c="#e7e6e2" r={0.5} />
      <Box p={[x0 + 0.33, 0.995, 13.98]} s={[0.4, 0.03, 0.38]} c="#3a3c40" r={0.5} />

      {/* mesa em L na parede do fundo, com a TV de painel em cima */}
      <Desk x0={x0 + D} x1={x1} z0={z0} z1={z0 + 0.65} />
      <Monitor p={[16.6, 0.74, z0 + 0.25]} facing={1} />
      <Monitor p={[17.2, 0.74, z0 + 0.25]} facing={1} />
      <Keyboard p={[16.9, 0.745, z0 + 0.5]} />
      <Tower p={[17.55, z0 + 0.3]} />
      <Chair p={[16.9, z0 + 1.1]} />
      <Box p={[16.75, 1.75, z0 + 0.03]} s={[1.25, 0.72, 0.05]} c={BLACK} r={0.4} />
      <Box p={[16.75, 1.75, z0 + 0.06]} s={[1.19, 0.66, 0.005]} c="#1b2433" emissive="#2f5f9a" emissiveIntensity={0.55} shadow={false} />
      <Box p={[16.4, 1.99, z0 + 0.064]} s={[0.35, 0.08, 0.003]} c="#2bb39a" emissive="#2bb39a" emissiveIntensity={0.7} shadow={false} />
      <Box p={[16.77, 1.99, z0 + 0.064]} s={[0.35, 0.08, 0.003]} c="#e04563" emissive="#e04563" emissiveIntensity={0.7} shadow={false} />
      <Box p={[17.14, 1.99, z0 + 0.064]} s={[0.35, 0.08, 0.003]} c="#3b8fe0" emissive="#3b8fe0" emissiveIntensity={0.7} shadow={false} />

      {/* mesa de apoio na parede da lanchonete */}
      <Desk x0={x1 - 0.6} x1={x1} z0={12.7} z1={13.7} />
      <Monitor p={[x1 - 0.25, 0.74, 13.2]} facing="x-" />
      <Keyboard p={[x1 - 0.48, 0.745, 13.2]} alongX={false} />
      <Chair p={[x1 - 0.95, 13.25]} rot={-Math.PI / 2} />

      {/* armário de aço cinza ao lado da entrada */}
      <Box p={[16.2, 0.95, z1 - 0.25]} s={[0.85, 1.9, 0.5]} c={GRAY_STEEL} m={0.45} r={0.45} />
      <Box p={[16.2, 0.95, z1 - 0.502]} s={[0.006, 1.86, 0.004]} c="#5d6164" shadow={false} />

      {/* ar-condicionado split acima da janela */}
      <Box p={[x0 + 0.12, 2.6, 12.2]} s={[0.22, 0.28, 0.9]} c="#f5f5f3" r={0.4} />
      <Box p={[x0 + 0.23, 2.49, 12.2]} s={[0.01, 0.03, 0.84]} c="#cfd0cd" r={0.4} shadow={false} />
    </group>
  );
}
