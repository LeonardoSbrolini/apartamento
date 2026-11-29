"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { rooms } from "@/lib/plan";
import type { Mode } from "./three/Scene";
import { walkInput } from "./three/Scene";

const Scene = dynamic(() => import("./three/Scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-stone-500">Carregando modelo 3D…</div>
  ),
});

const TOTAL = rooms.reduce((s, r) => s + r.area, 0);

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-stone-900/5 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-lg px-1.5 py-1.5 text-xs font-medium transition ${
            value === o.value ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function HoldButton({ label, onHold }: { label: string; onHold: (on: boolean) => void }) {
  return (
    <button
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onHold(true);
      }}
      onPointerUp={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      className="flex h-12 w-12 select-none items-center justify-center rounded-full bg-white/85 text-lg text-stone-800 shadow ring-1 ring-stone-900/10 active:bg-white"
    >
      {label}
    </button>
  );
}

export default function Viewer() {
  const [mode, setMode] = useState<Mode>("perspectiva");
  const [cut, setCut] = useState(true);
  const [night, setNight] = useState(false);
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const select = (id: string) => setFocus((f) => ({ id, n: (f?.n ?? 0) + 1 }));

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-stone-100 text-stone-900">
      <div className="absolute inset-0">
        <Scene mode={mode} cut={cut} night={night} focus={focus} onSelectRoom={select} />
      </div>

      {/* painel */}
      <aside className="pointer-events-none absolute left-3 right-3 top-3 sm:right-auto sm:w-80">
        <div className="pointer-events-auto rounded-2xl bg-white/80 p-4 shadow-lg ring-1 ring-stone-900/10 backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
                Residencial Colorado
              </p>
              <h1 className="text-lg font-semibold leading-tight">Planta 3 · 2 dormitórios</h1>
              <p className="mt-0.5 text-xs text-stone-500">≈ {TOTAL.toFixed(0)} m² de área interna (estimada)</p>
            </div>
            <button
              onClick={() => setPanelOpen((o) => !o)}
              className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-stone-900/5"
              aria-label={panelOpen ? "Recolher painel" : "Abrir painel"}
            >
              {panelOpen ? "–" : "+"}
            </button>
          </div>

          {panelOpen && (
            <div className="mt-4 space-y-3">
              <Segmented
                value={mode}
                onChange={setMode}
                options={[
                  { value: "perspectiva", label: "Perspectiva" },
                  { value: "isometrica", label: "Isométrica" },
                  { value: "cima", label: "De cima" },
                  { value: "planta", label: "Planta baixa" },
                  { value: "caminhar", label: "Caminhar" },
                ]}
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={mode === "caminhar" || mode === "planta"}
                  onClick={() => setCut((c) => !c)}
                  className="rounded-lg bg-stone-900/5 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-900/10 disabled:opacity-40"
                >
                  {cut ? "Paredes inteiras" : "Cortar paredes"}
                </button>
                <button
                  onClick={() => setNight((n) => !n)}
                  className="rounded-lg bg-stone-900/5 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-900/10"
                >
                  {night ? "☀︎ Dia" : "☾ Noite"}
                </button>
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">Ambientes</p>
                <div className="flex flex-wrap gap-1.5">
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => select(r.id)}
                      className={`rounded-full px-2.5 py-1 text-xs ring-1 transition ${
                        focus?.id === r.id
                          ? "bg-stone-900 text-white ring-stone-900"
                          : "bg-white text-stone-700 ring-stone-900/10 hover:ring-stone-900/30"
                      }`}
                    >
                      {r.name} <span className="opacity-60">{r.area.toFixed(1).replace(".", ",")} m²</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* dicas */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 rounded-full bg-stone-900/75 px-4 py-2 text-xs text-white backdrop-blur sm:block">
        {mode === "caminhar"
          ? "Clique na cena para olhar com o mouse · W A S D ou setas para andar · Shift corre · Esc solta o mouse"
          : mode === "planta"
            ? "Arraste para mover · role para aproximar · clique num ambiente para ampliar"
            : "Arraste para girar · role para aproximar · botão direito para mover · clique num ambiente para ir até ele"}
      </div>

      {/* controles de toque no modo caminhar */}
      {mode === "caminhar" && (
        <div className="absolute bottom-4 right-4 grid grid-cols-3 gap-2 sm:hidden">
          <span />
          <HoldButton label="▲" onHold={(on) => (walkInput.forward = on ? 1 : 0)} />
          <span />
          <HoldButton label="◀" onHold={(on) => (walkInput.turn = on ? -1 : 0)} />
          <HoldButton label="▼" onHold={(on) => (walkInput.forward = on ? -1 : 0)} />
          <HoldButton label="▶" onHold={(on) => (walkInput.turn = on ? 1 : 0)} />
        </div>
      )}
    </main>
  );
}
