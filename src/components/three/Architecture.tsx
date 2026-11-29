"use client";

import { useMemo } from "react";
import {
  BOUNDS,
  CEILING,
  DOOR_H,
  rooms,
  walls,
  type FloorKind,
  type Opening,
  type Rect,
  type Wall,
} from "@/lib/plan";
import { Box } from "./primitives";
import { porcelainTexture, tileTexture, woodTexture } from "./textures";

const WALL_COLOR = "#f2eee8";
const FRAME = "#e9e5df";
const DOOR = "#d9c6a8";

type Piece = { a0: number; a1: number; y0: number; y1: number };

function wallAxis(w: Wall) {
  return w.x1 - w.x0 >= w.z1 - w.z0 ? "x" : "z";
}

function wallPieces(w: Wall, height: number): Piece[] {
  const axis = wallAxis(w);
  const [a0, a1] = axis === "x" ? [w.x0, w.x1] : [w.z0, w.z1];
  const ops = [...(w.openings ?? [])].sort((p, q) => p.from - q.from);
  const out: Piece[] = [];
  let cur = a0;
  for (const op of ops) {
    if (op.from > cur) out.push({ a0: cur, a1: op.from, y0: 0, y1: CEILING });
    const sill = op.kind === "window" ? op.sill ?? 1 : 0;
    const top = op.top ?? (op.kind === "window" ? 2.2 : DOOR_H);
    if (sill > 0) out.push({ a0: op.from, a1: op.to, y0: 0, y1: sill });
    out.push({ a0: op.from, a1: op.to, y0: top, y1: CEILING });
    cur = op.to;
  }
  if (cur < a1) out.push({ a0: cur, a1, y0: 0, y1: CEILING });
  return out
    .map((p) => ({ ...p, y1: Math.min(p.y1, height) }))
    .filter((p) => p.y1 - p.y0 > 0.005 && p.a1 - p.a0 > 0.005);
}

function WallMesh({ wall, height }: { wall: Wall; height: number }) {
  const axis = wallAxis(wall);
  const pieces = useMemo(() => wallPieces(wall, height), [wall, height]);
  const t = axis === "x" ? wall.z1 - wall.z0 : wall.x1 - wall.x0;
  const tc = axis === "x" ? (wall.z0 + wall.z1) / 2 : (wall.x0 + wall.x1) / 2;

  return (
    <group>
      {pieces.map((p, i) => {
        const len = p.a1 - p.a0;
        const ac = (p.a0 + p.a1) / 2;
        const h = p.y1 - p.y0;
        const yc = (p.y0 + p.y1) / 2;
        return (
          <group key={i}>
            <Box
              p={axis === "x" ? [ac, yc, tc] : [tc, yc, ac]}
              s={axis === "x" ? [len, h, t] : [t, h, len]}
              c={WALL_COLOR}
              r={0.95}
            />
            {/* corte da parede (hachura escura, como na planta) */}
            {height < CEILING && p.y1 >= height - 0.001 && (
              <Box
                p={axis === "x" ? [ac, height + 0.002, tc] : [tc, height + 0.002, ac]}
                s={axis === "x" ? [len, 0.004, t] : [t, 0.004, len]}
                c="#45423e"
                r={0.9}
                shadow={false}
              />
            )}
          </group>
        );
      })}
      {/* soleira sob a parede (aparece nas portas) */}
      <Box
        p={[(wall.x0 + wall.x1) / 2, 0.005, (wall.z0 + wall.z1) / 2]}
        s={[wall.x1 - wall.x0, 0.01, wall.z1 - wall.z0]}
        c="#cfc8bd"
        r={0.5}
        shadow={false}
      />
      {(wall.openings ?? []).map((op, i) => (
        <OpeningMesh key={i} op={op} axis={axis} tc={tc} t={t} height={height} />
      ))}
    </group>
  );
}

function OpeningMesh({
  op,
  axis,
  tc,
  t,
  height,
}: {
  op: Opening;
  axis: "x" | "z";
  tc: number;
  t: number;
  height: number;
}) {
  const w = op.to - op.from;
  const ac = (op.from + op.to) / 2;
  const P = (a: number, y: number, off = 0): [number, number, number] =>
    axis === "x" ? [a, y, tc + off] : [tc + off, y, a];
  const S = (len: number, h: number, th: number): [number, number, number] =>
    axis === "x" ? [len, h, th] : [th, h, len];

  if (op.kind === "window") {
    const sill = op.sill ?? 1;
    const top = Math.min(op.top ?? 2.2, height);
    if (top <= sill) return null;
    const h = top - sill;
    const fw = 0.04;
    const mid = sill + h / 2;
    return (
      <group>
        {/* peitoril de granito */}
        <Box p={P(ac, sill + 0.01, 0)} s={S(w + 0.06, 0.02, t + 0.06)} c="#5c5a57" r={0.3} />
        {/* caixilho de alumínio */}
        <Box p={P(op.from + fw / 2, mid, 0)} s={S(fw, h, 0.06)} c="#2d3033" r={0.4} m={0.6} />
        <Box p={P(op.to - fw / 2, mid, 0)} s={S(fw, h, 0.06)} c="#2d3033" r={0.4} m={0.6} />
        <Box p={P(ac, mid, 0)} s={S(fw, h, 0.06)} c="#2d3033" r={0.4} m={0.6} />
        {top >= (op.top ?? 2.2) && (
          <Box p={P(ac, top - fw / 2, 0)} s={S(w, fw, 0.06)} c="#2d3033" r={0.4} m={0.6} />
        )}
        {/* duas folhas de vidro de correr */}
        <Box p={P(ac - w / 4, mid, -0.012)} s={S(w / 2, h, 0.008)} c="#b9d6e6" r={0.05} opacity={0.22} shadow={false} />
        <Box p={P(ac + w / 4, mid, 0.012)} s={S(w / 2, h, 0.008)} c="#b9d6e6" r={0.05} opacity={0.22} shadow={false} />
      </group>
    );
  }

  const top = op.top ?? DOOR_H;
  const jamb = 0.035;
  const frame = (
    <group>
      <Box p={P(op.from + jamb / 2, Math.min(top, height) / 2, 0)} s={S(jamb, Math.min(top, height), t + 0.03)} c={FRAME} />
      <Box p={P(op.to - jamb / 2, Math.min(top, height) / 2, 0)} s={S(jamb, Math.min(top, height), t + 0.03)} c={FRAME} />
      {top < height && <Box p={P(ac, top - jamb / 2, 0)} s={S(w, jamb, t + 0.03)} c={FRAME} />}
    </group>
  );
  if (op.kind === "passage") return frame;

  // porta de giro
  const dir = op.hinge === "end" ? -1 : 1;
  const swing = op.swing ?? 1;
  const ang = ((op.open ?? 75) * Math.PI) / 180;
  const hingeA = op.hinge === "end" ? op.to - jamb : op.from + jamb;
  const leafW = w - jamb * 2;
  const leafH = Math.min(top - 0.01, height);
  const rotY = axis === "x" ? -swing * dir * ang : -Math.PI / 2 + swing * dir * ang;
  const hinge = P(hingeA, 0, (swing * t) / 2 - swing * 0.02);

  return (
    <group>
      {frame}
      <group position={hinge} rotation={[0, rotY, 0]}>
        <Box p={[(dir * leafW) / 2, leafH / 2, 0]} s={[leafW, leafH, 0.035]} c={DOOR} r={0.6} />
        {leafH > 1.05 && (
          <>
            <Box p={[dir * (leafW - 0.07), 1.02, 0.035]} s={[0.12, 0.018, 0.018]} c="#8c8f93" m={0.9} r={0.25} />
            <Box p={[dir * (leafW - 0.07), 1.02, -0.035]} s={[0.12, 0.018, 0.018]} c="#8c8f93" m={0.9} r={0.25} />
          </>
        )}
      </group>
    </group>
  );
}

function floorTexture(kind: FloorKind, r: Rect) {
  const base =
    kind === "wood" ? woodTexture() : kind === "tile" ? tileTexture() : porcelainTexture();
  const unit = kind === "wood" ? 2 : 1.2;
  const tex = base.clone();
  tex.needsUpdate = true;
  tex.repeat.set((r.x1 - r.x0) / unit, (r.z1 - r.z0) / unit);
  tex.offset.set(r.x0 / unit, r.z0 / unit);
  return tex;
}

function Floor({ kind, r }: { kind: FloorKind; r: Rect }) {
  const tex = useMemo(() => floorTexture(kind, r), [kind, r]);
  return (
    <mesh
      position={[(r.x0 + r.x1) / 2, 0.011, (r.z0 + r.z1) / 2]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[r.x1 - r.x0, r.z1 - r.z0]} />
      <meshStandardMaterial map={tex} roughness={kind === "wood" ? 0.7 : 0.35} />
    </mesh>
  );
}

function Ceiling() {
  return (
    <group>
      {rooms.flatMap((room) =>
        room.rects.map((r, i) => (
          <mesh
            key={`${room.id}-${i}`}
            position={[(r.x0 + r.x1) / 2, CEILING, (r.z0 + r.z1) / 2]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[r.x1 - r.x0 + 0.2, r.z1 - r.z0 + 0.2]} />
            <meshStandardMaterial color="#fbfaf7" roughness={1} emissive="#fbfaf7" emissiveIntensity={0.18} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function Architecture({
  wallHeight,
  ceiling,
}: {
  wallHeight: number;
  ceiling: boolean;
}) {
  return (
    <group>
      {/* laje */}
      <Box
        p={[(BOUNDS.x0 + BOUNDS.x1) / 2, -0.1, (BOUNDS.z0 + BOUNDS.z1) / 2]}
        s={[BOUNDS.x1 - BOUNDS.x0 + 0.4, 0.2, BOUNDS.z1 - BOUNDS.z0 + 0.4]}
        c="#b8b3ab"
        r={1}
      />
      {rooms.flatMap((room) =>
        room.rects.map((r, i) => <Floor key={`${room.id}-${i}`} kind={room.floor} r={r} />),
      )}
      {walls.map((w) => (
        <WallMesh key={w.id} wall={w} height={wallHeight} />
      ))}
      {ceiling && <Ceiling />}
    </group>
  );
}
