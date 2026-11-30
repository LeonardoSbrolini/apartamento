/**
 * Planta do hospital (só paredes, sem mobília).
 *
 * Traçada sobre a planta detalhada enviada (imagem de 485 × 787 px). As
 * paredes são descritas em pixels da imagem e convertidas para metros.
 * A escala sai das áreas escritas na planta (Procedimentos 11,52 m²,
 * Chefia de Enfermagem 11,86 m²): 1 px ≈ 0,0462 m, o que dá um bloco de
 * cerca de 21,7 × 35,3 m. Espessuras de parede e larguras de porta são
 * estimadas. Eixo X = esquerda → direita na planta, eixo Z = cima → baixo.
 */

export const H_CEILING = 3.0;
export const SCALE = 0.0462;

export const EXT_T = 0.25;
export const INT_T = 0.15;
export const PILLAR = 0.35;

export type HRect = { x0: number; x1: number; z0: number; z1: number };
export interface HWall extends HRect {
  exterior?: boolean;
}

const M = (px: number) => px * SCALE;

function split(a0: number, a1: number, gaps: [number, number][] = []): [number, number][] {
  const out: [number, number][] = [];
  let cur = a0;
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (g0 > cur) out.push([cur, g0]);
    cur = Math.max(cur, g1);
  }
  if (cur < a1) out.push([cur, a1]);
  return out;
}

/** parede horizontal (ao longo de X) na linha y, de x0 a x1 (px), com vãos */
function h(y: number, x0: number, x1: number, gaps?: [number, number][], ext = false): HWall[] {
  const t = ext ? EXT_T : INT_T;
  return split(x0, x1, gaps).map(([a, b]) => ({
    x0: M(a) - (a === x0 ? t / 2 : 0),
    x1: M(b) + (b === x1 ? t / 2 : 0),
    z0: M(y) - t / 2,
    z1: M(y) + t / 2,
    exterior: ext,
  }));
}

/** parede vertical (ao longo de Z) na coluna x, de y0 a y1 (px), com vãos */
function v(x: number, y0: number, y1: number, gaps?: [number, number][], ext = false): HWall[] {
  const t = ext ? EXT_T : INT_T;
  return split(y0, y1, gaps).map(([a, b]) => ({
    x0: M(x) - t / 2,
    x1: M(x) + t / 2,
    z0: M(a),
    z1: M(b),
    exterior: ext,
  }));
}

const L = 8;
const R = 473;
const T = 8;
const B = 771;

export const hospitalWalls: HWall[] = [
  // ── fachada ──
  ...h(T, L, R, [], true),
  ...h(B, L, R, [], true),
  ...v(L, T, B, [], true),
  ...v(R, T, B, [[360, 420]], true), // ligação com o corredor

  // ── faixa superior: procedimentos, consultórios ──
  ...h(82, L, 84),
  ...v(84, T, 84),
  ...v(121, T, 62),
  ...h(84, 84, 121, [[100, 120]]),
  ...v(123, T, 96),
  ...h(96, 123, 188, [[163, 185]]),
  ...v(188, T, 96),
  ...h(96, 188, 252, [[228, 250]]),
  ...v(252, T, 96),
  ...h(96, 252, 320, [[296, 316]]),
  ...v(320, T, 96),
  ...h(96, 320, 384, [[340, 360]]),
  ...v(384, T, 243, [[102, 130]]),
  ...h(97, 384, 410, [[387, 407]]),
  ...h(71, 410, R),
  ...v(410, 71, 109),
  ...h(109, 410, R, [[413, 428]]),
  ...h(146, 410, R, [[415, 430]]),
  ...v(410, 146, 180),
  ...h(180, 384, R, [[387, 407]]),
  ...h(243, 320, R),

  // sanitários PNE e DML (esquerda)
  ...h(120, L, 55),
  ...v(55, 82, 213, [[100, 118], [135, 155], [192, 210]]),
  ...h(157, L, 55),

  // circulação pré-internação
  ...h(160, 55, 128),
  ...h(161, 160, 320),
  ...v(320, 133, 362),
  ...h(133, 320, 384, [[322, 338]]),

  // reuniões
  ...h(213, L, 111, [[90, 110]]),
  ...v(111, 213, 316),
  ...h(316, L, 160),

  // copa / depósito / lanchonete
  ...h(311, 320, 362),
  ...v(362, 311, 362, [[314, 331]]), // porta do estoque
  ...h(362, 320, 386, [[365, 384]]), // porta da sala (corredor ao lado do depósito)
  // parede entre a copa/depósito e a lanchonete (balcão da planta)
  ...v(386, 243, 362),

  // ── faixa do meio: recepção, hall, esperas ──
  ...h(460, L, 160),
  ...v(62, 460, 600, [[578, 598]]),

  // sanitários (direita)
  ...v(320, 420, 645, [[432, 470]]),
  ...h(432, 345, 447),
  ...v(345, 432, 470, [[438, 456]]),
  ...v(447, 432, 470, [[438, 456]]),
  ...h(470, 345, 447),
  ...v(397, 420, 557),
  ...h(557, 320, R),

  // serviços administrativos
  ...h(643, 320, R, [[322, 340]]),

  // ── faixa inferior: administração ──
  ...h(616, L, 128),
  ...h(616, 160, 320),
  ...h(680, L, 98),
  ...v(98, 616, B, [[657, 677], [685, 705]]),
  ...v(156, 678, B),
  ...h(678, 156, 252, [[160, 178], [232, 250]]),
  ...v(201, 678, 735),
  ...v(252, 678, B),
  ...h(678, 252, 409, [[283, 300], [335, 352], [388, 406]]),
  ...v(303, 678, B),
  ...v(355, 678, B),
  ...v(409, 678, B),
  ...h(695, 409, R, [[412, 430]]),
  ...v(433, 660, 695),
];

/** Pilares (quadrados roxos da planta), centro em metros. */
export const pillars: [number, number][] = (
  [
    [L, T], [160, T], [333, T], [R, T],
    [L, 160], [160, 161], [R, 160],
    [L, 316], [160, 316], [R, 358],
    [L, 460], [160, 460], [323, 420], [R, 420],
    [L, 616], [160, 616], [320, 616], [R, 616],
    [L, B], [160, B], [320, B], [R, B],
  ] as [number, number][]
).map(([x, y]) => [M(x), M(y)]);

export interface HRoom {
  name: string;
  area?: string;
  at: [number, number];
}

const room = (name: string, x: number, y: number, area?: string): HRoom => ({ name, area, at: [M(x), M(y)] });

export const hospitalRooms: HRoom[] = [
  room("Procedimentos", 46, 40, "11,52 m²"),
  room("Expurgo", 102, 35),
  room("Chefia de enfermagem", 155, 50, "11,86 m²"),
  room("Assistente Social", 220, 50, "11,86 m²"),
  room("Consultório 04", 286, 50),
  room("Consultório 03", 352, 50),
  room("Consultório 02", 430, 38),
  room("PNE", 30, 101),
  room("PNE", 30, 138),
  room("PNE", 442, 90),
  room("Copa", 442, 127),
  room("PNE", 442, 163),
  room("Consultório 01", 430, 212),
  room("DML", 30, 185),
  room("Circulação pré-internação", 240, 128),
  room("Disponível", 352, 190),
  room("Reuniões", 60, 265),
  room("Espera pré-internação", 240, 260),
  room("Copa", 350, 280),
  room("Estoque", 341, 337),
  room("Lanchonete", 432, 300),
  room("Recepção / Protocolo", 84, 388),
  room("Hall", 240, 388),
  room("Corredor", 420, 392),
  room("SAME", 35, 540),
  room("Espera da internação", 110, 540),
  room("Sanitário fem.", 362, 515),
  room("Sanitário masc.", 435, 515),
  room("PNE", 371, 452),
  room("PNE", 422, 452),
  room("Serviços administrativos", 397, 600),
  room("Compras", 53, 648),
  room("Circulação administração", 240, 648),
  room("RH", 53, 728),
  room("Secretaria", 127, 728),
  room("W.C. fem.", 178, 720),
  room("W.C. masc.", 226, 720),
  room("CCIH", 277, 728),
  room("Diretor adm.", 329, 728),
  room("Diretor clínico", 382, 728),
  room("Auditoria", 441, 735),
];

export const H_BOUNDS: HRect = {
  x0: M(L) - EXT_T,
  x1: M(R) + EXT_T,
  z0: M(T) - EXT_T,
  z1: M(B) + EXT_T,
};
export const H_CENTER: [number, number] = [
  (H_BOUNDS.x0 + H_BOUNDS.x1) / 2,
  (H_BOUNDS.z0 + H_BOUNDS.z1) / 2,
];
export const H_SIZE = { w: M(R - L), d: M(B - T) };
