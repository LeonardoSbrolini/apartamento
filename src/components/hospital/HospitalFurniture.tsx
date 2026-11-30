"use client";

import * as THREE from "three";
import { Box, RBox, type V3 } from "@/components/three/primitives";

const UPHOLSTERY = new THREE.MeshStandardMaterial({ color: "#1f2124", roughness: 0.75 });
const PLASTIC = new THREE.MeshStandardMaterial({ color: "#141517", roughness: 0.55 });

/**
 * Mobília da sala do vídeo (a única sala mobiliada do hospital): a sala
 * marcada como "Copa" na planta, ao lado da Lanchonete, com a entrada pelo
 * corredor ao lado do Depósito. Disposição conforme o croqui do leo:
 *  - Bancada encostada na parede do hall, logo depois do Depósito;
 *  - Mesa 01 perpendicular à parede do hall, no fundo da sala;
 *  - Mesa 04 encostada na parede do Depósito (com a TV de painel em cima);
 *  - Mesas 02 e 03 em linha na parede da Lanchonete, sob a janela de vidro
 *    jateado e a prateleira de monitores;
 *  - Aparador (com a impressora) e armário de aço na mesma parede, perto da porta.
 *
 * Sala (interna): x 14,86 → 17,76 m, z 11,30 → 14,30 m, mais o corredor de
 * entrada x 16,72 → 17,76 m, z 14,30 → 16,65 m.
 */

export const FURNISHED = { x0: 14.86, x1: 17.76, z0: 11.3, z1: 14.3 };

const WOOD = "#d8d1c4";
const WOOD_EDGE = "#cdbb9d";
const LEG = "#4a4c50";
const BLACK = "#1d1f22";
const SCREEN = "#1c2b3d";
const GRAY_STEEL = "#8b8f92";

type Facing = 1 | -1 | "x+" | "x-";
/** rotação em Y que leva a frente local (+z) para a direção pedida */
const rotOf = (f: Facing) => (f === 1 ? 0 : f === -1 ? Math.PI : f === "x+" ? Math.PI / 2 : -Math.PI / 2);

/**
 * Monitor de ~21,5" como os da foto: base redonda, pescoço curto, moldura
 * preta fina com a borda de baixo mais larga e o logo, tampa traseira.
 * p = centro da base sobre o tampo.
 */
function Monitor({ p, facing, w = 0.5 }: { p: V3; facing: Facing; w?: number }) {
  const h = w * 0.6; // proporção 16:9 com moldura
  const y0 = 0.085; // altura da borda inferior acima do tampo
  return (
    <group position={p} rotation={[0, rotOf(facing), 0]}>
      <mesh position={[0, 0.006, 0.01]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.105, 0.012, 32]} />
        <meshStandardMaterial color={BLACK} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.055, -0.015]} castShadow>
        <cylinderGeometry args={[0.016, 0.02, 0.09, 12]} />
        <meshStandardMaterial color={BLACK} roughness={0.5} />
      </mesh>
      {/* tampa traseira */}
      <Box p={[0, y0 + h * 0.45, -0.03]} s={[w * 0.55, h * 0.5, 0.035]} c="#18191b" r={0.6} />
      {/* moldura */}
      <Box p={[0, y0 + h / 2, -0.005]} s={[w, h, 0.018]} c="#151618" r={0.35} />
      {/* tela */}
      <Box
        p={[0, y0 + h / 2 + 0.006, 0.0045]}
        s={[w - 0.016, h - 0.03, 0.002]}
        c={SCREEN}
        r={0.12}
        emissive="#3d6fa8"
        emissiveIntensity={0.3}
        shadow={false}
      />
      {/* logo na borda de baixo */}
      <Box p={[0, y0 + 0.008, 0.0045]} s={[0.05, 0.005, 0.002]} c="#9a9da2" r={0.4} shadow={false} />
    </group>
  );
}

/** Cadeira de escritório sem braços, como a da foto (frente = +z local). */
function Chair({ p, rot = 0 }: { p: [number, number]; rot?: number }) {
  const [x, z] = p;
  const legs = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2);
  return (
    <group position={[x, 0, z]} rotation={[0, rot + Math.PI, 0]}>
      {/* base estrela de 5 pés com rodízios */}
      {legs.map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <Box p={[0, 0.075, 0.15]} s={[0.04, 0.035, 0.3]} c={BLACK} r={0.45} />
          <mesh position={[0, 0.03, 0.29]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
            <meshStandardMaterial color="#111214" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.06, 16]} />
        <meshStandardMaterial color={BLACK} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.26, 12]} />
        <meshStandardMaterial color="#5f6266" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.33, 0]} castShadow>
        <cylinderGeometry args={[0.032, 0.032, 0.12, 12]} />
        <meshStandardMaterial color={BLACK} roughness={0.5} />
      </mesh>
      {/* mecanismo + assento estofado */}
      <Box p={[0, 0.405, 0]} s={[0.2, 0.04, 0.22]} c="#141517" r={0.5} />
      <RBox p={[0, 0.46, 0.01]} s={[0.47, 0.075, 0.46]} r={0.03} mat={UPHOLSTERY} />
      {/* haste do encosto */}
      <Box p={[0, 0.47, -0.21]} s={[0.06, 0.03, 0.12]} c="#141517" r={0.5} />
      <Box p={[0, 0.6, -0.27]} s={[0.06, 0.26, 0.025]} c="#141517" r={0.5} />
      {/* encosto anatômico */}
      <group position={[0, 0.84, -0.28]} rotation={[-0.12, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[0.42, 0.4, 0.06]} r={0.028} mat={UPHOLSTERY} />
        <RBox p={[0, -0.02, -0.032]} s={[0.4, 0.36, 0.02]} r={0.009} mat={PLASTIC} />
      </group>
    </group>
  );
}

/**
 * Gabinete (torre) no chão, com detalhes da frente como os da foto, e um
 * estabilizador/nobreak pequeno (tipo APC) em cima. p = centro no chão.
 */
function Tower({ p, facing }: { p: [number, number]; facing: Facing }) {
  const W = 0.2;
  const H = 0.44;
  const D = 0.42;
  return (
    <group position={[p[0], 0, p[1]]} rotation={[0, rotOf(facing), 0]}>
      {/* pés + corpo */}
      <Box p={[0, 0.012, 0]} s={[W - 0.02, 0.024, D - 0.04]} c="#0d0e0f" r={0.6} />
      <Box p={[0, 0.024 + H / 2, 0]} s={[W, H, D]} c="#141517" r={0.45} m={0.2} />
      {/* frente: painel, portas USB, botão, LED, faixa vermelha */}
      <Box p={[0, 0.024 + H / 2, D / 2 + 0.004]} s={[W - 0.02, H - 0.02, 0.008]} c="#0f1011" r={0.3} />
      {[-0.05, -0.03, 0.03, 0.05].map((x, i) => (
        <Box key={i} p={[x, 0.024 + H - 0.03, D / 2 + 0.009]} s={[0.012, 0.005, 0.002]} c="#2d6fd6" r={0.4} shadow={false} />
      ))}
      <mesh position={[0, 0.024 + H - 0.03, D / 2 + 0.009]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.003, 16]} />
        <meshStandardMaterial color="#3a3c40" metalness={0.5} roughness={0.3} />
      </mesh>
      <Box p={[0.075, 0.024 + H - 0.03, D / 2 + 0.009]} s={[0.006, 0.006, 0.002]} c="#4aa3ff" emissive="#4aa3ff" emissiveIntensity={1.2} shadow={false} />
      <Box p={[-0.06, 0.024 + H * 0.45, D / 2 + 0.009]} s={[0.006, H * 0.55, 0.002]} c="#d62424" emissive="#ff2a2a" emissiveIntensity={0.9} shadow={false} />
      {/* etiqueta de patrimônio */}
      <Box p={[0.02, 0.024 + H - 0.075, D / 2 + 0.009]} s={[0.07, 0.018, 0.002]} c="#f1f1ee" r={0.8} shadow={false} />
      {/* grade lateral */}
      {[0.12, 0.2, 0.28].map((y, i) => (
        <Box key={`g${i}`} p={[W / 2 + 0.002, y, -0.05]} s={[0.002, 0.04, 0.22]} c="#25272a" r={0.6} shadow={false} />
      ))}

      {/* estabilizador / nobreak em cima do gabinete */}
      <group position={[0, 0.024 + H, D / 2 - 0.15]}>
        <Box p={[0, 0.072, 0]} s={[0.1, 0.144, 0.26]} c="#1a1b1d" r={0.5} />
        <Box p={[0, 0.072, 0.131]} s={[0.092, 0.135, 0.003]} c="#101113" r={0.3} />
        <mesh position={[0, 0.1, 0.134]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.004, 16]} />
          <meshStandardMaterial color="#3b3d41" roughness={0.4} />
        </mesh>
        <Box p={[0.025, 0.1, 0.134]} s={[0.006, 0.006, 0.002]} c="#38d64f" emissive="#38d64f" emissiveIntensity={1.4} shadow={false} />
        <Box p={[0, 0.03, 0.134]} s={[0.04, 0.012, 0.002]} c="#e8e8e4" r={0.6} shadow={false} />
      </group>
    </group>
  );
}

function Keyboard({ p, alongX = true }: { p: V3; alongX?: boolean }) {
  const [x, y, z] = p;
  return (
    <group position={[x, y, z]} rotation={[0, alongX ? 0 : Math.PI / 2, 0]}>
      <Box p={[0, 0.011, 0]} s={[0.44, 0.022, 0.14]} c={BLACK} r={0.6} />
      <Box p={[0, 0.023, 0.005]} s={[0.41, 0.003, 0.11]} c="#2b2d31" r={0.7} shadow={false} />
      <Box p={[0.32, 0.016, 0.01]} s={[0.065, 0.032, 0.11]} c={BLACK} r={0.4} />
    </group>
  );
}

/** Tampo de mesa com painel frontal e pés (estilo escritório) */
function Desk({ x0, x1, z0, z1, h = 0.75 }: { x0: number; x1: number; z0: number; z1: number; h?: number }) {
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
      <Box p={[cx, h - 0.0175, cz]} s={[w, 0.035, d]} c={WOOD} r={0.6} />
      {legs.map(([lx, lz], i) => (
        <Box key={i} p={[lx, (h - 0.035) / 2, lz]} s={w >= d ? [0.025, h - 0.035, d - 0.04] : [w - 0.04, h - 0.035, 0.025]} c={BLACK} r={0.5} />
      ))}
    </group>
  );
}

const STEEL = "#b9bdc1";

/** Estante de aço de 5 níveis com colunas perfuradas (como nas fotos do estoque). */
function SteelShelf({ x0, x1, z0, z1, h = 1.85 }: { x0: number; x1: number; z0: number; z1: number; h?: number }) {
  const levels = [0.1, 0.52, 0.94, 1.36, h - 0.02];
  const posts: [number, number][] = [
    [x0 + 0.018, z0 + 0.018],
    [x1 - 0.018, z0 + 0.018],
    [x0 + 0.018, z1 - 0.018],
    [x1 - 0.018, z1 - 0.018],
  ];
  return (
    <group>
      {posts.map(([px, pz], i) => (
        <Box key={i} p={[px, h / 2, pz]} s={[0.035, h, 0.035]} c={STEEL} m={0.7} r={0.35} />
      ))}
      {levels.map((y, i) => (
        <group key={`l${i}`}>
          <Box p={[(x0 + x1) / 2, y, (z0 + z1) / 2]} s={[x1 - x0 - 0.01, 0.02, z1 - z0 - 0.01]} c="#c9cdd1" m={0.65} r={0.3} />
          {/* aba dobrada na frente e atrás */}
          <Box p={[(x0 + x1) / 2, y - 0.02, z0 + 0.01]} s={x1 - x0 > z1 - z0 ? [x1 - x0, 0.04, 0.008] : [0.008, 0.04, 0]} c={STEEL} m={0.7} r={0.35} shadow={false} />
        </group>
      ))}
    </group>
  );
}

/**
 * Estoque (o "Depósito" da planta): duas estantes de aço em L, a porta de
 * madeira e o quadro de energia, conforme o croqui e as fotos. Os
 * equipamentos guardados ficam de fora, como pedido.
 * Interno: x 14,86 → 16,65 m, z 14,45 → 16,65 m.
 */
function Estoque({ wallHeight }: { wallHeight: number }) {
  const leafH = Math.min(2.1, wallHeight - 0.01);
  const open = (70 * Math.PI) / 180;
  return (
    <group>
      {/* piso */}
      <mesh position={[15.755, 0.008, 15.55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.79, 2.2]} />
        <meshStandardMaterial color="#e6e2dc" roughness={0.35} />
      </mesh>
      {/* estante ao longo da parede do hall */}
      <SteelShelf x0={14.87} x1={15.3} z0={14.98} z1={16.2} />
      {/* estante ao longo da parede do fundo (em L) */}
      <SteelShelf x0={15.55} x1={16.62} z0={16.2} z1={16.64} />

      {/* quadro de energia na parede do hall, no canto perto da porta */}
      <group position={[14.86, 0, 14.68]}>
        <Box p={[0.06, 1.22, 0]} s={[0.12, 0.6, 0.42]} c="#d7d9d2" r={0.6} />
        <Box p={[0.122, 1.22, 0]} s={[0.004, 0.56, 0.38]} c="#cfd1ca" r={0.5} shadow={false} />
        <Box p={[0.126, 1.25, 0.06]} s={[0.002, 0.06, 0.09]} c="#f4f4f2" r={0.6} shadow={false} />
        <Box p={[0.127, 1.27, 0.06]} s={[0.002, 0.018, 0.08]} c="#d32020" r={0.6} shadow={false} />
        <Box p={[0.126, 1.22, -0.17]} s={[0.006, 0.06, 0.012]} c="#8d8f8a" m={0.5} r={0.4} />
      </group>

      {/* porta do estoque: abre para dentro, dobradiça do lado da Mesa 04 */}
      <Box p={[16.67, leafH / 2, 14.52]} s={[0.1, leafH, 0.04]} c="#e9e5df" r={0.8} />
      <Box p={[16.67, leafH / 2, 15.3]} s={[0.1, leafH, 0.04]} c="#e9e5df" r={0.8} />
      <group position={[16.63, 0, 14.54]} rotation={[0, -(Math.PI / 2 + open), 0]}>
        <Box p={[0.37, leafH / 2, 0]} s={[0.74, leafH, 0.035]} c="#c97a36" r={0.55} />
        <Box p={[0.66, 1.02, 0.03]} s={[0.12, 0.02, 0.02]} c="#c8cbd0" m={0.9} r={0.2} />
        <Box p={[0.66, 1.02, -0.03]} s={[0.12, 0.02, 0.02]} c="#c8cbd0" m={0.9} r={0.2} />
      </group>
    </group>
  );
}

export function HospitalFurniture({ wallHeight = 3 }: { wallHeight?: number }) {
  const { x0, x1, z0, z1 } = FURNISHED;
  const PI = Math.PI;
  // janela, TV e ar-condicionado ficam na parede: só aparecem com a parede inteira
  const high = wallHeight >= 2.4;

  return (
    <group>
      <Estoque wallHeight={wallHeight} />
      {/* piso porcelanato claro da sala e do corredor de entrada */}
      <mesh position={[(x0 + x1) / 2, 0.008, (z0 + z1) / 2]} rotation={[-PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[x1 - x0, z1 - z0]} />
        <meshStandardMaterial color="#e9e5df" roughness={0.3} />
      </mesh>
      <mesh position={[17.24, 0.008, 15.48]} rotation={[-PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.04, 2.36]} />
        <meshStandardMaterial color="#e9e5df" roughness={0.3} />
      </mesh>

      {/* janela de vidro jateado na parede da lanchonete, sobre as mesas 02 e 03 */}
      {high && (<>
      <Box p={[x1 - 0.004, 1.8, 12.75]} s={[0.008, 1.05, 2.7]} c="#f4f7f8" r={0.15} emissive="#ffffff" emissiveIntensity={0.25} shadow={false} />
      <Box p={[x1 - 0.02, 2.34, 12.75]} s={[0.04, 0.04, 2.8]} c="#9a9da0" m={0.5} r={0.4} />
      <Box p={[x1 - 0.02, 1.26, 12.75]} s={[0.04, 0.04, 2.8]} c="#9a9da0" m={0.5} r={0.4} />
      </>)}

      {/* ── Mesas 02 e 03 (parede da lanchonete) + prateleira de monitores ── */}
      <Desk x0={x1 - 0.6} x1={x1} z0={11.32} z1={12.64} />
      <Desk x0={x1 - 0.6} x1={x1} z0={12.92} z1={14.25} />
      <Box p={[x1 - 0.13, 1.04, 12.78]} s={[0.26, 0.03, 2.9]} c={WOOD_EDGE} r={0.6} />
      {[11.4, 12.78, 14.16].map((z, i) => (
        <Box key={`sup${i}`} p={[x1 - 0.13, 0.89, z]} s={[0.2, 0.28, 0.03]} c={LEG} r={0.5} />
      ))}
      {[11.75, 12.4, 13.1, 13.8].map((z, i) => (
        <Monitor key={`top${i}`} p={[x1 - 0.13, 1.055, z]} facing="x-" w={0.6} />
      ))}
      {[11.98, 13.58].map((z, i) => (
        <group key={`m23${i}`}>
          <Monitor p={[x1 - 0.36, 0.75, z - 0.3]} facing="x-" />
          <Monitor p={[x1 - 0.36, 0.75, z + 0.3]} facing="x-" />
          <Keyboard p={[x1 - 0.5, 0.755, z]} alongX={false} />
          <Chair p={[x1 - 0.9, z]} rot={-PI / 2} />
        </group>
      ))}
      <Tower p={[x1 - 0.3, 14.0]} facing="x-" />
      {/* gabinete entre as mesas 03 e 02 */}
      <Tower p={[x1 - 0.3, 12.78]} facing="x-" />

      {/* ── Mesa 01 (perpendicular à parede do hall, no fundo) ── */}
      <Desk x0={15.3} x1={16.45} z0={12.1} z1={12.7} />
      <Monitor p={[15.6, 0.75, 12.5]} facing={-1} />
      <Monitor p={[16.12, 0.75, 12.5]} facing={-1} />
      <Keyboard p={[15.88, 0.755, 12.25]} />
      <Tower p={[x0 + 0.24, 12.42]} facing={-1} />
      <Chair p={[15.88, 11.78]} rot={PI} />

      {/* ── Bancada (parede do hall, depois do depósito) ── */}
      <Desk x0={x0} x1={x0 + 0.6} z0={12.78} z1={z1} h={0.9} />
      <Box p={[x0 + 0.3, 0.45, 13.54]} s={[0.56, 0.86, 1.48]} c={WOOD_EDGE} r={0.6} />
      <Box p={[x0 + 0.25, 1.0, 13.0]} s={[0.22, 0.2, 0.22]} c="#2a2c2f" r={0.4} />
      <Box p={[x0 + 0.3, 0.92, 13.6]} s={[0.3, 0.015, 0.4]} c="#f3f3f1" r={0.9} shadow={false} />

      {/* ── Mesa 04 (parede do depósito) + TV de painel ── */}
      <Desk x0={15.5} x1={16.7} z0={13.72} z1={z1} />
      <Monitor p={[15.82, 0.75, 14.1]} facing={-1} />
      <Monitor p={[16.38, 0.75, 14.1]} facing={-1} />
      <Keyboard p={[16.1, 0.755, 13.86]} />
      <Tower p={[16.52, 14.04]} facing={-1} />
      <Chair p={[16.1, 13.4]} rot={PI} />
      {high && (<>
      <Box p={[16.1, 1.78, z1 - 0.03]} s={[1.25, 0.72, 0.05]} c={BLACK} r={0.4} />
      <Box p={[16.1, 1.78, z1 - 0.06]} s={[1.19, 0.66, 0.005]} c="#1b2433" emissive="#2f5f9a" emissiveIntensity={0.55} shadow={false} />
      <Box p={[15.73, 2.02, z1 - 0.064]} s={[0.35, 0.08, 0.003]} c="#2bb39a" emissive="#2bb39a" emissiveIntensity={0.7} shadow={false} />
      <Box p={[16.1, 2.02, z1 - 0.064]} s={[0.35, 0.08, 0.003]} c="#e04563" emissive="#e04563" emissiveIntensity={0.7} shadow={false} />
      <Box p={[16.47, 2.02, z1 - 0.064]} s={[0.35, 0.08, 0.003]} c="#3b8fe0" emissive="#3b8fe0" emissiveIntensity={0.7} shadow={false} />
      </>)}

      {/* ── Aparador com impressora e armário de aço (perto da porta) ── */}
      <Box p={[x1 - 0.23, 0.42, 14.68]} s={[0.45, 0.84, 0.7]} c={WOOD} r={0.6} />
      <Box p={[x1 - 0.25, 0.96, 14.68]} s={[0.4, 0.24, 0.45]} c="#e7e6e2" r={0.5} />
      <Box p={[x1 - 0.25, 1.095, 14.68]} s={[0.36, 0.03, 0.4]} c="#3a3c40" r={0.5} />
      <Box p={[x1 - 0.24, 0.95, 15.32]} s={[0.46, 1.9, 0.55]} c={GRAY_STEEL} m={0.45} r={0.45} />
      <Box p={[x1 - 0.472, 0.95, 15.32]} s={[0.004, 1.86, 0.006]} c="#5d6164" shadow={false} />

      {/* ar-condicionado split na parede do fundo */}
      {high && (<>
      <Box p={[16.3, 2.6, z0 + 0.12]} s={[0.9, 0.28, 0.22]} c="#f5f5f3" r={0.4} />
      <Box p={[16.3, 2.49, z0 + 0.23]} s={[0.84, 0.03, 0.01]} c="#cfd0cd" r={0.4} shadow={false} />
      </>)}
    </group>
  );
}
