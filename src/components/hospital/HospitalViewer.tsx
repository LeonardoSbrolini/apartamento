"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { H_SIZE } from "@/lib/hospital-plan";
import type { HMode } from "./HospitalScene";

const HospitalScene = dynamic(() => import("./HospitalScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-stone-500">Carregando modelo 3D…</div>
  ),
});

const fmt = (n: number) => n.toFixed(1).replace(".", ",");

const MODES: { value: HMode; label: string }[] = [
  { value: "perspectiva", label: "Perspectiva" },
  { value: "isometrica", label: "Isométrica" },
  { value: "cima", label: "De cima" },
  { value: "planta", label: "Planta baixa" },
  { value: "sala", label: "Sala mobiliada" },
];

export default function HospitalViewer() {
  const [mode, setMode] = useState<HMode>("isometrica");
  const [cut, setCut] = useState(true);
  const [labels, setLabels] = useState(true);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-stone-100 text-stone-900">
      <div className="absolute inset-0">
        <HospitalScene mode={mode} cut={cut} labels={labels} />
      </div>

      <div data-panel className="absolute left-3 top-3 w-[min(320px,calc(100vw-24px))] rounded-2xl bg-white/90 p-4 shadow-lg ring-1 ring-stone-900/10 backdrop-blur">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-stone-500">Hospital</p>
        <h1 className="text-xl font-semibold">Modelo de paredes</h1>
        <p className="text-xs text-stone-500">
          ≈ {fmt(H_SIZE.w)} × {fmt(H_SIZE.d)} m · escala tirada das áreas da planta
        </p>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-stone-900/5 p-1">
          {MODES.map((o) => (
            <button
              key={o.value}
              onClick={() => {
                setMode(o.value);
                if (o.value === "sala") setCut(true);
              }}
              className={`rounded-lg px-1.5 py-1.5 text-xs font-medium transition ${
                mode === o.value ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1">
          <button
            onClick={() => setCut((c) => !c)}
            disabled={mode === "planta"}
            className="rounded-lg bg-stone-900/5 px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-900/10 disabled:opacity-40"
          >
            {cut ? "Paredes inteiras" : "Cortar paredes"}
          </button>
          <button
            onClick={() => setLabels((m) => !m)}
            className="rounded-lg bg-stone-900/5 px-2 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-900/10"
          >
            {labels ? "Ocultar nomes" : "Mostrar nomes"}
          </button>
        </div>

        <Link href="/" className="mt-3 block text-xs text-stone-500 underline hover:text-stone-800">
          ← Ver o apartamento
        </Link>
      </div>

      <div data-hint className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-stone-900/75 px-4 py-2 text-xs text-white">
        Arraste para girar · role para aproximar · botão direito para mover
      </div>
    </main>
  );
}
