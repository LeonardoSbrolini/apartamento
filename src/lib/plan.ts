/**
 * Planta 3 – Residencial Colorado (2 dormitórios).
 *
 * Todas as medidas em metros. Eixo X = da esquerda para a direita na planta,
 * eixo Z = de cima para baixo na planta, Y = altura.
 *
 * As medidas internas seguem as cotas da planta (Quarto 1 3,75 x 2,55;
 * Quarto 2 2,40 x 3,00; Sala 3,90 x 4,35; Cozinha/A.S. 1,65 x 3,80;
 * Banho ~1,25 x 2,40; Circulação 1,05 x 0,90). O que não tem cota
 * (espessura de paredes, posição exata de portas e janelas) foi estimado
 * a partir da imagem.
 */

export const CEILING = 2.6;
export const DOOR_H = 2.1;

export type Rect = { x0: number; x1: number; z0: number; z1: number };

export type OpeningKind = "door" | "window" | "passage";

export interface Opening {
  kind: OpeningKind;
  /** início e fim da abertura ao longo do eixo da parede (coordenada absoluta) */
  from: number;
  to: number;
  /** altura do peitoril (janelas) */
  sill?: number;
  /** altura do topo da abertura */
  top?: number;
  /** portas: lado da dobradiça e para que lado abre (+1 = +X/+Z) */
  hinge?: "start" | "end";
  swing?: 1 | -1;
  /** ângulo de abertura em graus */
  open?: number;
}

export interface Wall extends Rect {
  id: string;
  exterior?: boolean;
  openings?: Opening[];
}

export type FloorKind = "wood" | "tile" | "porcelain";

export interface Room {
  id: string;
  name: string;
  area: number;
  /** medidas da planta (largura x profundidade) */
  dims?: string;
  floor: FloorKind;
  rects: Rect[];
  /** posição do rótulo e alvo da câmera */
  label: [number, number];
  /** ponto de partida no modo caminhar e direção do olhar */
  walk: { pos: [number, number]; look: [number, number] };
}

export const walls: Wall[] = [
  { id: "q1-oeste", exterior: true, x0: -0.15, x1: 0, z0: 4.0, z1: 6.8 },
  {
    id: "sul",
    exterior: true,
    x0: -0.15,
    x1: 7.85,
    z0: 6.65,
    z1: 6.8,
    openings: [
      // porta de entrada
      { kind: "door", from: 6.75, to: 7.65, hinge: "end", swing: -1, open: 80 },
    ],
  },
  {
    id: "q1-norte",
    x0: -0.15,
    x1: 3.85,
    z0: 4.0,
    z1: 4.1,
    openings: [
      { kind: "window", from: 0.45, to: 1.35, sill: 1.0, top: 2.2 },
      { kind: "door", from: 2.9, to: 3.7, hinge: "end", swing: 1, open: 85 },
    ],
  },
  { id: "q1-leste", x0: 3.75, x1: 3.85, z0: 4.0, z1: 6.8 },
  { id: "banho-oeste", exterior: true, x0: 1.35, x1: 1.45, z0: 1.5, z1: 4.0 },
  {
    id: "banho-norte",
    exterior: true,
    x0: 1.35,
    x1: 2.8,
    z0: 1.5,
    z1: 1.6,
    openings: [{ kind: "window", from: 1.85, to: 2.45, sill: 1.5, top: 2.1 }],
  },
  {
    id: "q2-oeste",
    exterior: true,
    x0: 2.7,
    x1: 2.8,
    z0: -0.15,
    z1: 4.0,
    openings: [
      { kind: "door", from: 3.2, to: 3.9, hinge: "end", swing: -1, open: 70 },
    ],
  },
  {
    id: "q2-norte",
    exterior: true,
    x0: 2.7,
    x1: 5.35,
    z0: -0.15,
    z1: 0,
    openings: [{ kind: "window", from: 3.4, to: 4.6, sill: 1.0, top: 2.2 }],
  },
  { id: "q2-leste", exterior: true, x0: 5.2, x1: 5.35, z0: -0.15, z1: 3.1 },
  {
    id: "q2-sul",
    x0: 2.8,
    x1: 5.35,
    z0: 3.0,
    z1: 3.1,
    openings: [
      { kind: "door", from: 2.85, to: 3.65, hinge: "start", swing: -1, open: 85 },
    ],
  },
  {
    id: "sala-norte",
    exterior: true,
    x0: 5.2,
    x1: 9.65,
    z0: 2.15,
    z1: 2.3,
    openings: [
      { kind: "window", from: 5.65, to: 7.45, sill: 0.9, top: 2.2 },
      { kind: "window", from: 8.1, to: 8.95, sill: 1.1, top: 2.1 },
    ],
  },
  {
    id: "cozinha-oeste",
    x0: 7.75,
    x1: 7.85,
    z0: 2.3,
    z1: 6.8,
    openings: [{ kind: "passage", from: 4.55, to: 5.9, top: 2.2 }],
  },
  {
    id: "cozinha-leste",
    exterior: true,
    x0: 9.5,
    x1: 9.65,
    z0: 2.15,
    z1: 6.25,
    openings: [{ kind: "window", from: 2.5, to: 3.3, sill: 1.1, top: 2.1 }],
  },
  { id: "cozinha-sul", exterior: true, x0: 7.75, x1: 9.65, z0: 6.1, z1: 6.25 },
];

export const rooms: Room[] = [
  {
    id: "sala",
    dims: "3,90 × 4,35",
    name: "Sala",
    area: 15.8,
    floor: "wood",
    rects: [
      { x0: 3.85, x1: 7.75, z0: 3.1, z1: 6.65 },
      { x0: 5.35, x1: 7.75, z0: 2.3, z1: 3.1 },
    ],
    label: [5.6, 4.6],
    walk: { pos: [7.2, 6.2], look: [5.0, 3.0] },
  },
  {
    id: "cozinha",
    dims: "1,65 × 2,30",
    name: "Cozinha",
    area: 3.8,
    floor: "porcelain",
    rects: [{ x0: 7.85, x1: 9.5, z0: 2.3, z1: 6.1 }],
    label: [8.6, 4.8],
    walk: { pos: [8.3, 5.6], look: [9.2, 3.5] },
  },
  {
    id: "as",
    dims: "1,65 × 1,50",
    name: "Área de serviço",
    area: 2.5,
    floor: "porcelain",
    rects: [],
    label: [8.6, 3.0],
    walk: { pos: [8.4, 4.2], look: [8.6, 2.4] },
  },
  {
    id: "quarto1",
    dims: "3,75 × 2,55",
    name: "Quarto 1",
    area: 9.6,
    floor: "wood",
    rects: [{ x0: 0, x1: 3.75, z0: 4.1, z1: 6.65 }],
    label: [1.5, 5.4],
    walk: { pos: [3.3, 4.4], look: [0.8, 6.2] },
  },
  {
    id: "quarto2",
    dims: "2,40 × 3,00",
    name: "Quarto 2",
    area: 7.2,
    floor: "wood",
    rects: [{ x0: 2.8, x1: 5.2, z0: 0, z1: 3.0 }],
    label: [4.0, 1.5],
    walk: { pos: [3.25, 2.7], look: [4.6, 0.3] },
  },
  {
    id: "banho",
    dims: "1,25 × 2,40",
    name: "Banho",
    area: 3.0,
    floor: "tile",
    rects: [{ x0: 1.45, x1: 2.7, z0: 1.6, z1: 4.0 }],
    label: [2.1, 2.6],
    walk: { pos: [2.45, 3.7], look: [1.5, 2.8] },
  },
  {
    id: "circulacao",
    dims: "1,05 × 0,90",
    name: "Circulação",
    area: 0.95,
    floor: "wood",
    rects: [{ x0: 2.8, x1: 3.85, z0: 3.1, z1: 4.0 }],
    label: [3.3, 3.55],
    walk: { pos: [3.6, 3.55], look: [2.6, 3.55] },
  },
];

export const BOUNDS: Rect = { x0: -0.15, x1: 9.65, z0: -0.15, z1: 6.8 };
export const CENTER: [number, number] = [
  (BOUNDS.x0 + BOUNDS.x1) / 2,
  (BOUNDS.z0 + BOUNDS.z1) / 2,
];

/** Móveis grandes que bloqueiam o caminhar (além das paredes). */
export const furnitureColliders: Rect[] = [
  // quarto 1
  { x0: 0.71, x1: 2.13, z0: 4.68, z1: 6.65 },
  { x0: 3.14, x1: 3.75, z0: 5.06, z1: 6.65 },
  // quarto 2
  { x0: 3.2, x1: 5.2, z0: 0, z1: 1.05 },
  { x0: 4.7, x1: 5.2, z0: 1.1, z1: 2.0 },
  { x0: 3.85, x1: 5.2, z0: 2.4, z1: 3.0 },
  // banho
  { x0: 1.45, x1: 2.7, z0: 1.6, z1: 2.5 },
  { x0: 1.45, x1: 1.95, z0: 2.7, z1: 3.9 },
  // sala
  { x0: 6.86, x1: 7.75, z0: 2.42, z1: 4.42 },
  { x0: 5.35, x1: 5.75, z0: 2.27, z1: 3.6 },
  { x0: 4.6, x1: 5.4, z0: 4.8, z1: 6.0 },
  // cozinha
  { x0: 8.85, x1: 9.5, z0: 3.4, z1: 6.1 },
  { x0: 7.85, x1: 9.5, z0: 2.3, z1: 2.95 },
];
