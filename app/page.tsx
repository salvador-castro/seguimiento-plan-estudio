"use client";

import { useEffect, useMemo, useState } from "react";
import Dashboard from "@/components/Dashboard";
import Plan from "@/components/Plan";
import { loadProgress, saveProgress } from "@/lib/storage";
import { ProgressDB } from "@/lib/logic";
import { SUBJECTS } from "@/data/curriculum";

export default function Home() {
  const [db, setDb] = useState<ProgressDB>({});
  const [justUnlocked, setJustUnlocked] = useState<string[]>([]);
  const [aniosCarrera, setAniosCarrera] = useState<number>(11); // lo podés cambiar

  useEffect(() => {
    setDb(loadProgress());
  }, []);

  useEffect(() => {
    saveProgress(db);
  }, [db]);

  const unlockedNames = useMemo(() => {
    const map = new Map(SUBJECTS.map((s) => [s.id, s.name]));
    return justUnlocked.map((id) => map.get(id) ?? id);
  }, [justUnlocked]);

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-extrabold">UTN · Plan Tracker</h1>
          <div className="text-gray-700">
            Sin login · Correlativas automáticas · Estados por color · Notas (cursada + finales)
          </div>
        </header>

        <div className="flex items-center gap-3">
          <label className="font-semibold">Años de carrera:</label>
          <input
            className="border rounded-lg px-2 py-1 w-24"
            value={aniosCarrera}
            onChange={(e) => setAniosCarrera(Number(e.target.value || 0))}
          />
          <span className="text-sm text-gray-600">(se usa para el peso académico)</span>
        </div>

        {unlockedNames.length > 0 && (
          <div className="rounded-2xl border p-4 bg-white shadow-sm">
            <div className="font-bold text-lg">Ahora podés cursar:</div>
            <ul className="list-disc ml-5 mt-2 text-gray-800">
              {unlockedNames.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
            <button
              className="mt-3 border rounded-lg px-3 py-1 font-semibold"
              onClick={() => setJustUnlocked([])}
            >
              OK
            </button>
          </div>
        )}

        <Dashboard db={db} aniosCarrera={aniosCarrera} />
        <Plan db={db} setDb={setDb} setJustUnlocked={setJustUnlocked} />
      </div>
    </main>
  );
}
