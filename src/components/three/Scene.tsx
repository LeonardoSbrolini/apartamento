"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, Environment, Html, Lightformer, MapControls, OrthographicCamera } from "@react-three/drei";
import { EffectComposer, N8AO, SMAA } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { buildColliders, collides } from "@/lib/collision";
import { CEILING, CENTER, rooms } from "@/lib/plan";
import { Architecture } from "./Architecture";
import { CutContext, Furniture, NightContext, roomLights } from "./Furniture";

export type Mode = "perspectiva" | "isometrica" | "cima" | "planta" | "caminhar";

/** Entrada dos botões de toque (modo caminhar no celular). */
export const walkInput = { forward: 0, turn: 0 };

export interface SceneProps {
  mode: Mode;
  cut: boolean;
  night: boolean;
  focus: { id: string; n: number } | null;
  onSelectRoom: (id: string) => void;
}

const EYE = 1.6;
const CUT_HEIGHT = 1.15;
const PLAN_CUT = 1.2;

function Lights({ night, plan }: { night: boolean; plan: boolean }) {
  const [cx, cz] = CENTER;
  return (
    <>
      <hemisphereLight args={[night ? "#33405c" : "#e6eef5", night ? "#1a1612" : "#b9a58f", night ? 0.25 : 1.1]} />
      <ambientLight intensity={night ? 0.06 : 0.25} />
      <directionalLight
        position={plan ? [cx + 2, 14, cz - 1.5] : [cx + 7, 12, cz - 6]}
        target-position={[cx, 0, cz]}
        intensity={night ? 0.25 : 2.6}
        color={night ? "#8aa0c8" : "#fff4e2"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      {night &&
        roomLights.map(([x, z], i) => (
          <pointLight key={i} position={[x, CEILING - 0.45, z]} intensity={3.2} distance={5.5} decay={1.6} color="#ffcf8f" />
        ))}
    </>
  );
}

const PRESETS: Record<"perspectiva" | "isometrica" | "cima", (cx: number, cz: number) => [number, number, number, number, number, number]> = {
  perspectiva: (cx, cz) => [cx + 3, 11, cz + 10, cx, 0, cz],
  isometrica: (cx, cz) => [cx + 9.5, 10.5, cz + 9.5, cx, 0, cz],
  cima: (cx, cz) => [cx, 16, cz + 0.001, cx, 0, cz],
};

function OrbitRig({ view, focus }: { view: "perspectiva" | "isometrica" | "cima"; focus: SceneProps["focus"] }) {
  const ref = useRef<CameraControls>(null);
  const [cx, cz] = CENTER;

  useEffect(() => {
    ref.current?.setLookAt(...PRESETS[view](cx, cz), true);
  }, [view, cx, cz]);

  useEffect(() => {
    if (!focus || !ref.current) return;
    const room = rooms.find((r) => r.id === focus.id);
    if (!room) return;
    const [x, z] = room.label;
    ref.current.setLookAt(x + 2.2, 5.2, z + 3.6, x, 0.5, z, true);
  }, [focus]);

  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={1.5}
      maxDistance={25}
      maxPolarAngle={Math.PI / 2 - 0.05}
      smoothTime={0.35}
    />
  );
}

/** Planta baixa: câmera ortográfica olhando de cima, só arrastar e aproximar. */
function PlanRig({ focus }: { focus: SceneProps["focus"] }) {
  const [cx, cz] = CENTER;
  const size = useThree((s) => s.size);
  // no desktop, desconta o painel lateral para centralizar a planta no espaço livre
  const side = size.width > 900 ? 360 : 0;
  const zoom = Math.min((size.width - side) / 11, size.height / 8.2);
  const ox = cx - side / 2 / zoom;
  const controls = useRef<React.ComponentRef<typeof MapControls>>(null);
  const cam = useRef<THREE.OrthographicCamera>(null);

  useEffect(() => {
    if (!focus || !controls.current || !cam.current) return;
    const room = rooms.find((r) => r.id === focus.id);
    if (!room) return;
    const [x, z] = room.label;
    controls.current.target.set(x, 0, z);
    cam.current.position.set(x, 30, z + 0.001);
    cam.current.zoom = zoom * 1.8;
    cam.current.updateProjectionMatrix();
    controls.current.update();
  }, [focus, zoom]);

  return (
    <>
      <OrthographicCamera ref={cam} makeDefault position={[ox, 30, cz + 0.001]} zoom={zoom} near={0.1} far={100} />
      <MapControls ref={controls} target={[ox, 0, cz]} enableRotate={false} minZoom={zoom * 0.6} maxZoom={zoom * 6} screenSpacePanning />
    </>
  );
}

function WalkRig({ focus }: { focus: SceneProps["focus"] }) {
  const get = useThree((s) => s.get);
  const colliders = useMemo(() => buildColliders(), []);
  const yaw = useRef(0);
  const pitch = useRef(0);
  const keys = useRef<Record<string, boolean>>({});

  // posição inicial / teleporte para um cômodo
  useEffect(() => {
    const room = rooms.find((r) => r.id === focus?.id) ?? rooms[0];
    const [x, z] = room.walk.pos;
    const [lx, lz] = room.walk.look;
    get().camera.position.set(x, EYE, z);
    yaw.current = Math.atan2(-(lx - x), -(lz - z));
    pitch.current = -0.05;
  }, [focus, get]);

  useEffect(() => {
    const { camera, gl } = get();
    const persp = camera as THREE.PerspectiveCamera;
    const prevFov = persp.fov;
    persp.fov = 70;
    persp.near = 0.05;
    persp.updateProjectionMatrix();

    const el = gl.domElement;
    const down = (e: KeyboardEvent) => (keys.current[e.code] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.code] = false);
    const look = (dx: number, dy: number, k: number) => {
      yaw.current -= dx * k;
      pitch.current = Math.max(-1.3, Math.min(1.3, pitch.current - dy * k));
    };
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement === el) look(e.movementX, e.movementY, 0.0022);
    };
    let last: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        if (document.pointerLockElement !== el) el.requestPointerLock?.();
      } else last = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !last) return;
      look(e.clientX - last.x, e.clientY - last.y, 0.005);
      last = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => (last = null);

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    document.addEventListener("mousemove", onMove);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      document.removeEventListener("mousemove", onMove);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (document.pointerLockElement === el) document.exitPointerLock();
      persp.fov = prevFov;
      persp.near = 0.1;
      persp.updateProjectionMatrix();
    };
  }, [get]);

  useFrame(({ camera }, dt) => {
    const k = keys.current;
    const d = Math.min(dt, 0.05);
    let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + walkInput.forward;
    const s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
    const turn = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0) + walkInput.turn;
    yaw.current -= turn * d * 1.8;
    f = Math.max(-1, Math.min(1, f));

    const speed = (k.ShiftLeft || k.ShiftRight ? 2.6 : 1.4) * d;
    const sin = Math.sin(yaw.current);
    const cos = Math.cos(yaw.current);
    const dx = (-sin * f + cos * s) * speed;
    const dz = (-cos * f - sin * s) * speed;
    const p = camera.position;
    if (!collides(p.x + dx, p.z, 0.22, colliders)) p.x += dx;
    if (!collides(p.x, p.z + dz, 0.22, colliders)) p.z += dz;
    p.y = EYE;
    camera.rotation.set(pitch.current, yaw.current, 0, "YXZ");
  });

  return null;
}

function Labels({ onSelectRoom, mode }: { onSelectRoom: (id: string) => void; mode: Mode }) {
  const hidden = mode === "caminhar";
  const plan = mode === "planta";
  return (
    <>
      {rooms.map((r) => (
        <Html key={r.id} position={[r.label[0], plan ? PLAN_CUT + 0.1 : 1.4, r.label[1]]} center zIndexRange={[10, 0]}>
          <button
            onClick={() => onSelectRoom(r.id)}
            className={`${hidden ? "hidden" : ""} ${
              plan
                ? "rounded-md bg-white/90 px-2 py-1 text-center leading-tight shadow-sm ring-1 ring-stone-900/15"
                : "rounded-full bg-white/85 px-2.5 py-1 shadow-sm ring-1 ring-stone-900/10"
            } whitespace-nowrap text-[11px] font-medium text-stone-800 backdrop-blur transition hover:bg-white`}
          >
            <span className={plan ? "block text-[10px] font-semibold uppercase tracking-wider" : ""}>{r.name}</span>
            {plan && (
              <span className="block text-[10px] font-normal text-stone-500">
                {r.dims} m · {r.area.toFixed(1).replace(".", ",")} m²
              </span>
            )}
          </button>
        </Html>
      ))}
    </>
  );
}

export default function Scene({ mode, cut, night, focus, onSelectRoom }: SceneProps) {
  const orbit = mode === "perspectiva" || mode === "isometrica" || mode === "cima";
  const wallHeight = mode === "planta" ? PLAN_CUT : orbit && cut ? CUT_HEIGHT : CEILING;
  const [cx, cz] = CENTER;
  const bg = night ? "#121722" : mode === "planta" ? "#f4f2ee" : "#e7ebee";
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [cx + 3, 11, cz + 10], fov: 40, near: 0.1, far: 200 }}
      gl={{ antialias: false, stencil: false }}
      className="touch-none"
    >
      <color attach="background" args={[bg]} />
      {mode !== "planta" && <fog attach="fog" args={[bg, 25, 60]} />}
      <Lights night={night} plan={mode === "planta"} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={night ? 0.3 : 2} position={[0, 5, -5]} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={night ? 0.2 : 1} position={[5, 3, 5]} scale={[10, 4, 1]} color="#ffe8cc" />
        <Lightformer form="ring" intensity={night ? 0.2 : 1.5} position={[0, 8, 0]} scale={4} />
      </Environment>

      <NightContext.Provider value={night}>
        <CutContext.Provider value={wallHeight}>
          <Architecture wallHeight={wallHeight} ceiling={mode === "caminhar"} />
          <Furniture />
        </CutContext.Provider>
      </NightContext.Provider>

      {/* chão externo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.21, cz]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color={night ? "#1b2029" : mode === "planta" ? "#f4f2ee" : "#d9ddd6"} roughness={1} />
      </mesh>

      <Labels onSelectRoom={onSelectRoom} mode={mode} />
      {orbit && <OrbitRig view={mode} focus={focus} />}
      {mode === "planta" && <PlanRig focus={focus} />}
      {mode === "caminhar" && <WalkRig focus={focus} />}

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO aoRadius={mode === "caminhar" ? 0.6 : 0.8} distanceFalloff={0.6} intensity={night ? 1.5 : 2.4} halfRes quality="medium" />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
