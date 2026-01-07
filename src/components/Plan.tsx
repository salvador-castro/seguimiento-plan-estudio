"use client";

import { useMemo, useState } from "react";
import { SUBJECTS, Area } from "@/data/curriculum";
import MateriaCard from "@/components/MateriaCard";
import { ProgressDB, findUnlockedAfterChange } from "@/lib/logic";

const ORDER: Area[] = ["I", "II", "III", "IV", "V", "TITULO_INTERMEDIO", "ELECTIVAS"];

function areaLabel(a: Area) {
  if (a === "TITULO_INTERMEDIO") return "Título intermedio";
  if (a === "ELECTIVAS") return "Electivas";
  return `Nivel ${a}`;
}

export default function Plan({
  db,
  setDb,
  setJustUnlocked,
}: {
  db: ProgressDB;
  setDb: (db: ProgressDB) => void;
  setJustUnlocked: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({
  I: false,
  II: false,
  III: false,
  IV: false,
  V: false,
  TITULO_INTERMEDIO: false,
  ELECTIVAS: false,
});


  const grouped = useMemo(() => {
    return ORDER.map((area) => ({
      area,
      label: areaLabel(area),
      items: SUBJECTS.filter((s) => s.area === area),
    }));
  }, []);

  function onChange(next: ProgressDB) {
    const unlocked = findUnlockedAfterChange(db, next);
    setDb(next);
    if (unlocked.length > 0) setJustUnlocked(unlocked);
  }

  return (
    <div className="space-y-3">
      {grouped.map((g) => {
        const isOpen = !!open[g.area];
        return (
          <section key={g.area} className="rounded-2xl border bg-white shadow-sm overflow-hidden">
            <button
              type="button"
              className="w-full flex items-center justify-between px-4 py-4"
              onClick={() => setOpen((prev) => ({ ...prev, [g.area]: !prev[g.area] }))}
            >
              <div className="text-lg font-bold">{g.label}</div>
              <div className="text-sm text-gray-700">
                {isOpen ? "Ocultar" : "Mostrar"} · {g.items.length} materias
              </div>
            </button>

            {isOpen && (
              <div className="border-t p-4">
                <div className="grid gap-3">
                  {g.items.map((s) => (
                    <MateriaCard key={s.id} subject={s} db={db} onChange={onChange} />
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
