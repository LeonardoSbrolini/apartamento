"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";

export type V3 = [number, number, number];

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
  mat?: THREE.Material;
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
  mat,
}: BoxProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={mat}>
      <boxGeometry args={s} />
      {!mat && (
        <meshStandardMaterial
          color={c}
          roughness={r}
          metalness={m}
          transparent={opacity !== undefined}
          opacity={opacity ?? 1}
          emissive={emissive ?? "#000000"}
          emissiveIntensity={emissive ? emissiveIntensity : 0}
        />
      )}
    </mesh>
  );
}

/** Caixa com cantos arredondados (estofados, marcenaria, eletrodomésticos). */
export function RBox({
  p,
  s,
  mat,
  r = 0.02,
  rot,
  shadow = true,
}: {
  p: V3;
  s: V3;
  mat: THREE.Material;
  r?: number;
  rot?: V3;
  shadow?: boolean;
}) {
  const radius = Math.min(r, Math.min(...s) / 2 - 0.0005);
  return (
    <RoundedBox
      args={s}
      radius={Math.max(radius, 0.0005)}
      smoothness={3}
      position={p}
      rotation={rot}
      castShadow={shadow}
      receiveShadow
      material={mat}
    />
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
  mat,
  open = false,
  shadow = true,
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
  mat?: THREE.Material;
  open?: boolean;
  shadow?: boolean;
}) {
  return (
    <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={mat}>
      <cylinderGeometry args={[rt, rb ?? rt, h, seg, 1, open]} />
      {!mat && (
        <meshStandardMaterial
          color={c}
          roughness={r}
          metalness={m}
          emissive={emissive ?? "#000000"}
          emissiveIntensity={emissive ? emissiveIntensity : 0}
        />
      )}
    </mesh>
  );
}

export function Sphere({
  p,
  rad,
  c = "#ffffff",
  r = 0.8,
  scale,
  mat,
}: {
  p: V3;
  rad: number;
  c?: string;
  r?: number;
  scale?: V3;
  mat?: THREE.Material;
}) {
  return (
    <mesh position={p} scale={scale} castShadow receiveShadow material={mat}>
      <sphereGeometry args={[rad, 24, 16]} />
      {!mat && <meshStandardMaterial color={c} roughness={r} />}
    </mesh>
  );
}

export function Torus({
  p,
  R,
  t,
  mat,
  arc = Math.PI * 2,
  rot,
}: {
  p: V3;
  R: number;
  t: number;
  mat: THREE.Material;
  arc?: number;
  rot?: V3;
}) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow material={mat}>
      <torusGeometry args={[R, t, 12, 36, arc]} />
    </mesh>
  );
}

/** Peça torneada: lista de pontos [raio, altura] girada em torno do eixo Y. */
export function Lathe({
  p,
  pts,
  mat,
  seg = 40,
  scale,
}: {
  p: V3;
  pts: [number, number][];
  mat: THREE.Material;
  seg?: number;
  scale?: V3;
}) {
  const key = JSON.stringify(pts);
  const geo = useMemo(
    () => new THREE.LatheGeometry((JSON.parse(key) as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)), seg),
    [key, seg],
  );
  return <mesh position={p} scale={scale} geometry={geo} material={mat} castShadow receiveShadow />;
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
