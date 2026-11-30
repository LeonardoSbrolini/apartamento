"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, Environment, Html, Lightformer, OrthographicCamera } from "@react-three/drei";
import { EffectComposer, N8AO, SMAA } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { HospitalFurniture } from "./HospitalFurniture";
import {
  H_BOUNDS,
  H_CENTER,
  H_CEILING,
  PILLAR,
  hospitalRooms,
  hospitalWalls,
  pillars,
  type HWall,
} from "@/lib/hospital-plan";

export type HMode = "perspectiva" | "isometrica" | "cima" | "planta" | "sala";

const CUT_HEIGHT = 1.2;
const PLAN_CUT = 1.2;

const WALL = "#f1eee9";
const WALL_EXT = "#e4dfd7";
const CAP = "#3f3c38";
const FLOOR = "#dfe3e1";

function WallBox({ w, height, showCap }: { w: HWall; height: number; showCap: boolean }) {
  const sx = w.x1 - w.x0;
  const sz = w.z1 - w.z0;
  const cx = (w.x0 + w.x1) / 2;
  const cz = (w.z0 + w.z1) / 2;
  return (
    <group>
      <mesh position={[cx, height / 2, cz]} castShadow receiveShadow>
        <boxGeometry args={[sx, height, sz]} />
        <meshStandardMaterial color={w.exterior ? WALL_EXT : WALL} roughness={0.95} />
      </mesh>
      {showCap && (
        <mesh position={[cx, height + 0.002, cz]}>
          <boxGeometry args={[sx, 0.004, sz]} />
          <meshStandardMaterial color={CAP} roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

function Pillars({ height }: { height: number }) {
  return (
    <group>
      {pillars.map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, height / 2 + 0.001, z]} castShadow receiveShadow>
            <boxGeometry args={[PILLAR, height + 0.002, PILLAR]} />
            <meshStandardMaterial color="#d8d2c8" roughness={0.9} />
          </mesh>
          {height < H_CEILING && (
            <mesh position={[x, height + 0.006, z]}>
              <boxGeometry args={[PILLAR, 0.004, PILLAR]} />
              <meshStandardMaterial color="#6b4f7a" roughness={0.9} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function Labels({ plan }: { plan: boolean }) {
  // monta os rótulos um quadro depois do canvas (o primeiro Html montado junto com o canvas se perdia)
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  if (!ready) return null;
  return (
    <group>
      {hospitalRooms.map((r, i) => (
        <Html key={i} position={[r.at[0], plan ? 0.1 : 0.4, r.at[1]]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <div
            className={`w-max max-w-[86px] text-center leading-tight ${
              plan ? "text-[10px] font-medium text-stone-700" : "rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-medium text-stone-800 shadow-sm ring-1 ring-stone-900/10"
            }`}
          >
            {r.name}
            {plan && r.area && <div className="text-[9px] font-normal text-stone-500">{r.area}</div>}
          </div>
        </Html>
      ))}
    </group>
  );
}

const PRESETS: Record<"perspectiva" | "isometrica" | "cima" | "sala", (cx: number, cz: number) => [number, number, number, number, number, number]> = {
  perspectiva: (cx, cz) => [cx + 4, 30, cz + 38, cx, 0, cz + 1],
  isometrica: (cx, cz) => [cx + 28, 30, cz + 28, cx, 0, cz],
  cima: (cx, cz) => [cx, 52, cz + 0.001, cx, 0, cz],
  sala: () => [11.6, 6.6, 15.6, 16.4, 0.4, 13.0],
};

function OrbitRig({ view }: { view: "perspectiva" | "isometrica" | "cima" | "sala" }) {
  const ref = useRef<CameraControls>(null);
  const [cx, cz] = H_CENTER;
  useEffect(() => {
    ref.current?.setLookAt(...PRESETS[view](cx, cz), true);
  }, [view, cx, cz]);
  return <CameraControls ref={ref} makeDefault minDistance={3} maxDistance={120} maxPolarAngle={Math.PI / 2 - 0.05} />;
}

function PlanRig() {
  const [cx, cz] = H_CENTER;
  const size = useThree((st) => st.size);
  const zoom = Math.min(size.width / (H_BOUNDS.x1 - H_BOUNDS.x0), size.height / (H_BOUNDS.z1 - H_BOUNDS.z0)) * 0.92;
  return (
    <OrthographicCamera makeDefault position={[cx, 40, cz]} zoom={zoom} near={0.1} far={100} rotation={[-Math.PI / 2, 0, 0]} />
  );
}

export default function HospitalScene({ mode, cut, labels }: { mode: HMode; cut: boolean; labels: boolean }) {
  const plan = mode === "planta";
  const height = plan ? PLAN_CUT : cut ? CUT_HEIGHT : H_CEILING;
  const [cx, cz] = H_CENTER;
  const bg = plan ? "#f4f2ee" : "#e7ebee";
  const sunTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(cx, 0, cz);
    return o;
  }, [cx, cz]);
  const W = H_BOUNDS.x1 - H_BOUNDS.x0;
  const D = H_BOUNDS.z1 - H_BOUNDS.z0;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [cx + 28, 30, cz + 28], fov: 40, near: 0.1, far: 300 }}
      gl={{ antialias: false, stencil: false, preserveDrawingBuffer: true }}
      className="touch-none"
    >
      <color attach="background" args={[bg]} />
      {!plan && <fog attach="fog" args={[bg, 70, 160]} />}
      <hemisphereLight args={["#e6eef5", "#b9a58f", 1.1]} />
      <ambientLight intensity={0.25} />
      <primitive object={sunTarget} />
      <directionalLight
        position={plan ? [cx + 0.5, 30, cz - 0.3] : [cx + 18, 30, cz - 12]}
        target={sunTarget}
        intensity={2.6}
        color="#fff4e2"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={120}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 5, -5]} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={1} position={[5, 3, 5]} scale={[10, 4, 1]} color="#ffe8cc" />
        <Lightformer form="ring" intensity={1.5} position={[0, 8, 0]} scale={4} />
      </Environment>

      {/* laje */}
      <mesh position={[cx, -0.1, cz]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.6, 0.2, D + 0.6]} />
        <meshStandardMaterial color="#b8b3ab" roughness={1} />
      </mesh>
      {/* piso */}
      <mesh position={[cx, 0.005, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={FLOOR} roughness={0.45} />
      </mesh>

      {hospitalWalls.map((w, i) => (
        <WallBox key={i} w={w} height={height} showCap={height < H_CEILING} />
      ))}
      <Pillars height={height} />
      <HospitalFurniture wallHeight={height} />
      {labels && <Labels plan={plan} />}

      {/* chão externo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.21, cz]} receiveShadow>
        <circleGeometry args={[80, 64]} />
        <meshStandardMaterial color={plan ? "#f4f2ee" : "#d9ddd6"} roughness={1} />
      </mesh>

      {plan ? <PlanRig /> : <OrbitRig view={mode} />}

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO aoRadius={1} distanceFalloff={0.6} intensity={2.4} halfRes quality="medium" />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
