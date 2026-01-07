"use client";

import { Subject } from "@/data/curriculum";
import { calcCursadaFromPartialsAndFinal } from "@/lib/logic";
import {
  DEFAULT_PROGRESS,
  ProgressDB,
  Status,
  SubjectProgress,
  buildProgressByPlanNumber,
  computeLockForPlanNumber,
  deriveFromScores,
  calcCursadaFromPartials,
} from "@/lib/logic";

function pillClass(locked: boolean, status: Status) {
  if (locked) return "bg-gray-400 text-white";
  if (status === "para_cursar") return "bg-blue-600 text-white";
  if (status === "cursando") return "bg-cyan-500 text-white";
  if (status === "regularizada") return "bg-yellow-500 text-black";
  return "bg-green-600 text-white";
}

export default function MateriaCard({
  subject,
  db,
  onChange,
}: {
  subject: Subject;
  db: ProgressDB;
  onChange: (nextDb: ProgressDB) => void;
}) {
  const current: SubjectProgress = db[subject.id] ?? DEFAULT_PROGRESS;

  const byPlan = buildProgressByPlanNumber(db);
  const lockInfo =
    typeof subject.planNumber === "number"
      ? computeLockForPlanNumber(subject.planNumber, byPlan)
      : { locked: false, missingCursadas: [], missingAprobadas: [], reason: undefined };

  const locked = lockInfo.locked;

  // ✅ Inglés libre: se puede cargar final aunque no se haya cursado
  const isEnglishLibre = subject.planNumber === 4 || subject.planNumber === 12;

  // ✅ Si está bloqueada, NO se pueden cargar notas.
  // Excepción: inglés libre permite FINAL aunque esté bloqueada.
  const notesDisabled = locked;
  const finalDisabled = locked && !isEnglishLibre;

  function updateSubject(nextSub: SubjectProgress) {
    onChange({ ...db, [subject.id]: { ...nextSub, updatedAt: new Date().toISOString() } });
  }

  function setStatus(s: Status) {
    updateSubject({ ...current, status: s });
  }

  // ===== Parciales =====
  function ensureMinPartials(partials: number[], min: number) {
    const next = [...(partials ?? [])];
    while (next.length < min) next.push(NaN);
    return next;
  }

  function setPartialAt(index: number, raw: string) {
    if (notesDisabled) return;

    const nextPartials = ensureMinPartials(current.partials, 2);

    if (raw === "") {
      nextPartials[index] = NaN;
    } else {
      const n = Number(raw);
      if (!Number.isFinite(n)) return;
      const g = Math.max(0, Math.min(10, Math.round(n)));
      nextPartials[index] = g;
    }

    const nextSub = deriveFromScores({ ...current, partials: nextPartials });
    updateSubject(nextSub);
  }

  function deletePartialAt(index: number) {
    if (notesDisabled) return;

    const nextPartials = ensureMinPartials(current.partials, 2);

    if (index < 2) {
      nextPartials[index] = NaN;
    } else {
      nextPartials.splice(index, 1);
    }

    const nextSub = deriveFromScores({ ...current, partials: nextPartials });
    updateSubject(nextSub);
  }

  function addPartialSlot() {
    if (notesDisabled) return;

    const nextPartials = ensureMinPartials(current.partials, 2);
    nextPartials.push(NaN);
    const nextSub = deriveFromScores({ ...current, partials: nextPartials });
    updateSubject(nextSub);
  }

  function displayVal(n: number | undefined) {
    if (n == null) return "";
    if (!Number.isFinite(n)) return "";
    return String(n);
  }

  const partialsForUI = ensureMinPartials(current.partials, 2);
  const cursadaCalc = calcCursadaFromPartialsAndFinal(
  current.partials,
  current.finalAttempts
);

  // ===== Finales: agregar / editar / borrar =====
  function addFinalSlot() {
  if (finalDisabled) return;
  if (current.promocionada) return;

  // ✅ máximo 4 intentos
  if (current.finalAttempts.length >= 4) return;

  const next: SubjectProgress = {
    ...current,
    finalAttempts: [
      ...current.finalAttempts,
      { grade: NaN as any, date: new Date().toISOString().slice(0, 10) },
    ],
  };
  updateSubject(next);
}


  function setFinalAt(index: number, raw: string) {
    if (finalDisabled) return;
    if (current.promocionada) return;

    const nextAttempts = [...current.finalAttempts];
    if (!nextAttempts[index]) return;

    if (raw === "") {
      (nextAttempts[index] as any).grade = NaN;
    } else {
      const n = Number(raw);
      if (!Number.isFinite(n)) return;
      const g = Math.max(0, Math.min(10, Math.round(n)));
      nextAttempts[index] = { ...nextAttempts[index], grade: g };
    }

    const nextSub = deriveFromScores({ ...current, finalAttempts: nextAttempts });
    updateSubject(nextSub);
  }

  function deleteFinalAt(index: number) {
    if (finalDisabled) return;
    if (current.promocionada) return;

    const nextAttempts = [...current.finalAttempts];
    nextAttempts.splice(index, 1);

    const nextSub = deriveFromScores({ ...current, finalAttempts: nextAttempts });
    updateSubject(nextSub);
  }

  return (
    <div className="rounded-xl border p-4 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{subject.name}</div>
          <div className="text-sm text-gray-600">
            {subject.area}
            {typeof subject.planNumber === "number" ? ` · #${subject.planNumber}` : ""}
          </div>
        </div>

        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${pillClass(locked, current.status)}`}>
          {locked ? "Bloqueada" : current.status.replaceAll("_", " ")}
        </span>
      </div>

      {typeof subject.planNumber === "number" &&
        (lockInfo.missingCursadas.length > 0 || lockInfo.missingAprobadas.length > 0) && (
          <div className="mt-3 text-sm">
            <div className="font-semibold text-gray-800">Correlativas faltantes</div>
            {lockInfo.missingCursadas.length > 0 && (
              <div className="text-gray-700">Cursadas: {lockInfo.missingCursadas.join("-")}</div>
            )}
            {lockInfo.missingAprobadas.length > 0 && (
              <div className="text-gray-700">Aprobadas: {lockInfo.missingAprobadas.join("-")}</div>
            )}
            {lockInfo.reason && <div className="text-gray-700 mt-1">{lockInfo.reason}</div>}
          </div>
        )}

      <div className="mt-4 grid gap-3">
        <div className="flex flex-wrap gap-2 items-center">
          <label className="text-sm font-semibold text-gray-700">Estado:</label>
          <select
            className="border rounded-lg px-2 py-1"
            value={current.status}
            onChange={(e) => setStatus(e.target.value as any)}
          >
            <option value="para_cursar">para cursar</option>
            <option value="cursando">cursando</option>
            <option value="regularizada">regularizada</option>
            <option value="aprobada">aprobada</option>
          </select>

          {current.promocionada && (
            <span className="text-sm px-2 py-1 rounded-lg bg-green-100 text-green-800 font-semibold">
              Promocionada (sin final)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* CURSADA CALCULADA */}
          <div className="border rounded-xl p-3">
            <div className="text-sm font-semibold">Cursada (calculada)</div>
            <div className="text-xs text-gray-600">
              Se calcula desde parciales. (Solo cuenta cuando existen Parcial 1 y Parcial 2.)
            </div>
            <div className="mt-2 text-lg font-bold">{cursadaCalc == null ? "—" : cursadaCalc}</div>
            <div className="mt-1 text-xs text-gray-600">Regla: ≤5 no · 6–7 regulariza · ≥8 promociona</div>
            {locked && (
              <div className="mt-2 text-sm text-gray-700">Materia bloqueada: no podés cargar notas.</div>
            )}
          </div>

          {/* PARCIALES */}
          <div className="border rounded-xl p-3">
            <div className="text-sm font-semibold">Parciales</div>
            <div className="text-xs text-gray-600">Parcial 1 y 2 siempre. Si hay más, agregás.</div>

            <div className="mt-2 grid gap-2">
              {partialsForUI.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="text-sm w-20 font-semibold text-gray-700">Parcial {idx + 1}</div>

                  <input
                    className="border rounded-lg px-2 py-1 w-24 disabled:bg-gray-100"
                    placeholder="0-10"
                    value={displayVal(p)}
                    disabled={notesDisabled}
                    onChange={(e) => setPartialAt(idx, e.target.value)}
                  />

                  <button
                    type="button"
                    className="border rounded-lg px-2 py-1 font-semibold disabled:opacity-50"
                    disabled={notesDisabled}
                    onClick={() => deletePartialAt(idx)}
                    title="Eliminar"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="mt-3 border rounded-lg px-3 py-1 font-semibold disabled:opacity-50"
              disabled={notesDisabled}
              onClick={addPartialSlot}
            >
              Agregar parcial
            </button>
          </div>

          {/* FINALES */}
          <div className="border rounded-xl p-3">
            <div className="text-sm font-semibold">Final</div>
            <div className="text-xs text-gray-600">≤5 no aprobado · ≥6 aprobado</div>

            {finalDisabled && (
              <div className="mt-2 text-sm text-gray-700">
                Materia bloqueada: no podés cargar final.
              </div>
            )}

            {locked && isEnglishLibre && (
              <div className="mt-2 text-sm text-gray-700">
                Excepción: Inglés se puede rendir libre (podés cargar final aunque esté bloqueada).
              </div>
            )}

            {current.promocionada ? (
              <div className="mt-2 text-sm text-gray-700">Bloqueado: si promocionás, no rendís final.</div>
            ) : (
              <>
                <div className="mt-2 grid gap-2">
                  {current.finalAttempts.length === 0 && (
                    <div className="text-sm text-gray-600">Sin intentos cargados.</div>
                  )}

                  {current.finalAttempts.map((a, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="text-sm w-20 font-semibold text-gray-700">Final {idx + 1}</div>

                      <input
                        className="border rounded-lg px-2 py-1 w-24 disabled:bg-gray-100"
                        placeholder="0-10"
                        value={displayVal(a.grade as any)}
                        disabled={finalDisabled}
                        onChange={(e) => setFinalAt(idx, e.target.value)}
                      />

                      <button
                        type="button"
                        className="border rounded-lg px-2 py-1 font-semibold disabled:opacity-50"
                        disabled={finalDisabled}
                        onClick={() => deleteFinalAt(idx)}
                        title="Eliminar"
                      >
                        🗑
                      </button>
                    </div>
                  ))}
                </div>

                <button
  type="button"
  className="mt-3 border rounded-lg px-3 py-1 font-semibold disabled:opacity-50"
  disabled={finalDisabled || current.promocionada || current.finalAttempts.length >= 4}
  onClick={addFinalSlot}
>
  Agregar intento de final
</button>
{current.finalAttempts.length >= 4 && !current.promocionada && (
  <div className="mt-2 text-xs text-gray-600">Límite alcanzado: 4 intentos.</div>
)}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
