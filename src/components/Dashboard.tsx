"use client";

import { useMemo, useState } from "react";
import { SUBJECTS } from "@/data/curriculum";
import { ProgressDB, DEFAULT_PROGRESS, calcPercent, calcPesoAcademico } from "@/lib/logic";

export default function Dashboard({
  db,
  aniosCarrera,
}: {
  db: ProgressDB;
  aniosCarrera: number;
}) {
  const [open, setOpen] = useState(false);
  const total = SUBJECTS.length;

  const aprobadas = useMemo(() => {
    return SUBJECTS.filter((s) => (db[s.id] ?? DEFAULT_PROGRESS).status === "aprobada").length;
  }, [db]);

  const finalesDesaprobados = useMemo(() => {
    // intentos de final <=5
    return SUBJECTS.reduce((acc, s) => {
      const p = db[s.id] ?? DEFAULT_PROGRESS;
      return acc + p.finalAttempts.filter((a) => a.grade <= 5).length;
    }, 0);
  }, [db]);

  const pctTotal = calcPercent(aprobadas, total);
  const peso = calcPesoAcademico(aprobadas, aniosCarrera, finalesDesaprobados);

  const byArea = useMemo(() => {
    const areas = Array.from(new Set(SUBJECTS.map((s) => s.area)));
    return areas.map((area) => {
      const items = SUBJECTS.filter((s) => s.area === area);
      const ok = items.filter((s) => (db[s.id] ?? DEFAULT_PROGRESS).status === "aprobada").length;
      return { area, ok, total: items.length, pct: calcPercent(ok, items.length) };
    });
  }, [db]);

  return (
    <section className="rounded-2xl border bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-4"
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <div className="text-2xl font-bold">Progreso total</div>
          <div className="text-gray-700 mt-1">
            {aprobadas}/{total} aprobadas · {pctTotal}%
          </div>
        </div>
        <div className="text-sm text-gray-700 font-semibold">{open ? "Ocultar" : "Mostrar"}</div>
      </button>

      {open && (
        <div className="border-t p-4 space-y-4">
          <div className="flex flex-wrap gap-6 items-end justify-between">
            <div>
              <div className="text-sm font-semibold text-gray-700">Peso académico</div>
              <div className="text-2xl font-bold">{peso}</div>
              <div className="text-xs text-gray-600">aprobadas*11 − años*5 − desaprobados*3</div>
            </div>

            <div className="text-sm text-gray-700">
              Finales desaprobados (intentos ≤5): <b>{finalesDesaprobados}</b>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="text-sm font-semibold text-gray-800">Progreso por nivel</div>
            <div className="grid gap-2">
              {byArea.map((r) => (
                <div key={r.area} className="flex items-center justify-between border rounded-xl p-3">
                  <div className="font-semibold">{r.area}</div>
                  <div className="text-gray-700">
                    {r.ok}/{r.total} · {r.pct}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
