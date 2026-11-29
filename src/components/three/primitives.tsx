"use client";

import type { ReactNode } from "react";

type V3 = [number, number, number];

export interface BoxProps {
  /** centro */
  p: V3;
  /** tamanho */
  s: V3;
  c?: string;
  r?: number;
  m?: number;
  rot?: V3;
  shadow?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

export function Box({
  p,
  s,
  c = "#ffffff",
  r = 0.8,
  m = 0,
  rot,
  shadow = true,
  opacity,
  emissive,
  emissiveIntensity = 1,
}: BoxProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={c}
        roughness={r}
        metalness={m}
        transparent={opacity !== undefined}
        opacity={opacity ?? 1}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
      />
    </mesh>
  );
}

export function Cyl({
  p,
  rt,
  rb,
  h,
  c = "#ffffff",
  r = 0.7,
  m = 0,
  seg = 24,
  rot,
  emissive,
  emissiveIntensity = 1,
}: {
  p: V3;
  rt: number;
  rb?: number;
  h: number;
  c?: string;
  r?: number;
  m?: number;
  seg?: number;
  rot?: V3;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[rt, rb ?? rt, h, seg]} />
      <meshStandardMaterial
        color={c}
        roughness={r}
        metalness={m}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
      />
    </mesh>
  );
}

export function Sphere({
  p,
  rad,
  c = "#ffffff",
  r = 0.8,
  scale,
}: {
  p: V3;
  rad: number;
  c?: string;
  r?: number;
  scale?: V3;
}) {
  return (
    <mesh position={p} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[rad, 20, 14]} />
      <meshStandardMaterial color={c} roughness={r} />
    </mesh>
  );
}

/** Grupo posicionado no piso (x, z) e girado em graus no eixo Y. */
export function At({
  x,
  z,
  y = 0,
  rot = 0,
  children,
}: {
  x: number;
  z: number;
  y?: number;
  rot?: number;
  children: ReactNode;
}) {
  return (
    <group position={[x, y, z]} rotation={[0, (rot * Math.PI) / 180, 0]}>
      {children}
    </group>
  );
}
