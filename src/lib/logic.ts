import { CORRELATIVAS, SPECIAL_RULES } from "@/data/correlativas";
import { SUBJECTS } from "@/data/curriculum";

export type Status = "para_cursar" | "cursando" | "regularizada" | "aprobada";

export type FinalAttempt = { date?: string; grade: number };

export type SubjectProgress = {
    status: Status;

    // parciales: NaN = vacío
    partials: number[];

    // finales: lista de intentos
    finalAttempts: FinalAttempt[];

    // flags
    promocionada: boolean;
    updatedAt: string;
};

export type ProgressDB = Record<string, SubjectProgress>;

export const DEFAULT_PROGRESS: SubjectProgress = {
    status: "para_cursar",
    partials: [],
    finalAttempts: [],
    promocionada: false,
    updatedAt: new Date().toISOString(),
};

export function clampGrade(n: number): number {
    if (!Number.isFinite(n)) return 0;
    if (n < 0) return 0;
    if (n > 10) return 10;
    return Math.round(n);
}

export function isApproved(p: SubjectProgress): boolean {
    return p.status === "aprobada";
}
export function isRegularOrApproved(p: SubjectProgress): boolean {
    return p.status === "regularizada" || p.status === "aprobada";
}

// === NUEVO: nota de cursada calculada desde parciales ===
// Promedio simple de parciales válidos (0..10), ignorando vacíos (NaN). Redondeo al entero más cercano.
export function calcCursadaFromPartials(partials: number[]): number | null {
    const p = partials ?? [];
    const p1 = p[0];
    const p2 = p[1];

    // Solo calculamos cursada si están ambos parciales 1 y 2
    if (!Number.isFinite(p1) || !Number.isFinite(p2)) return null;

    const vals = p
        .filter((v) => Number.isFinite(v))
        .map((v) => clampGrade(v));

    if (vals.length === 0) return null;

    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return Math.round(avg);
}

export function calcCursadaFromPartialsAndFinal(
    partials: number[],
    finalAttempts: { grade: number }[]
): number | null {
    const values: number[] = [];

    // parciales válidos
    for (const p of partials ?? []) {
        if (Number.isFinite(p)) values.push(clampGrade(p));
    }

    // mejor final aprobado (>=6)
    const approvedFinals = (finalAttempts ?? [])
        .filter((f) => Number.isFinite(f.grade) && f.grade >= 6)
        .map((f) => clampGrade(f.grade));

    if (approvedFinals.length > 0) {
        values.push(Math.max(...approvedFinals));
    }

    if (values.length === 0) return null;

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return Math.round(avg);
}


/**
 * Reglas tuyas:
 * CURSADA (calculada desde parciales):
 *  <=5: no aprobado
 *  6-7: regularizada
 *  >=8: promocionada => aprobada (sin final)
 *
 * FINAL:
 *  <=5: no aprobado
 *  >=6: aprobado => aprobada
 *
 * Si promociona: no se rinde final
 */
export function deriveFromScores(current: SubjectProgress): SubjectProgress {
    const next: SubjectProgress = { ...current };
    next.updatedAt = new Date().toISOString();

    const partials = next.partials ?? [];
    const hasAnyPartial = partials.some((v) => Number.isFinite(v));

    const p1ok = Number.isFinite(partials[0]);
    const p2ok = Number.isFinite(partials[1]);
    const hasP1P2 = p1ok && p2ok;

    // 1) Si hay algún final aprobado => aprobada
    const hasFinalApproved = next.finalAttempts.some((a) => Number.isFinite(a.grade) && a.grade >= 6);
    if (hasFinalApproved) {
        next.status = "aprobada";
        next.promocionada = false;
        return next;
    }

    // 2) Si ingresó al menos una nota => cursando
    if (hasAnyPartial) {
        next.status = "cursando";
        next.promocionada = false;
    } else {
        next.status = "para_cursar";
        next.promocionada = false;
        return next;
    }

    // 3) Si todavía no están P1 y P2, nos quedamos en cursando
    if (!hasP1P2) return next;

    // 4) Con P1 y P2 presentes:
    // Promoción: 8+ en cada parcial cargado (incluye extra)
    const loadedPartials = partials
        .filter((v) => Number.isFinite(v))
        .map((v) => clampGrade(v));

    const all8OrMore = loadedPartials.length > 0 && loadedPartials.every((v) => v >= 8);

    if (all8OrMore) {
        next.status = "aprobada";
        next.promocionada = true;
        next.finalAttempts = []; // si promociona, no final
        return next;
    }

    // 5) Si NO promociona, y ya están P1+P2 => regularizada (regla tuya)
    next.status = "regularizada";
    next.promocionada = false;
    return next;
}


export type LockInfo = {
    locked: boolean;
    missingCursadas: number[];
    missingAprobadas: number[];
    reason?: string;
};

export function computeLockForPlanNumber(
    planNumber: number,
    progressByPlanNumber: Record<number, SubjectProgress>
): LockInfo {
    const req = CORRELATIVAS[planNumber] ?? { cursadas: [], aprobadas: [] };

    const missingCursadas = req.cursadas.filter((n) => !isRegularOrApproved(progressByPlanNumber[n] ?? DEFAULT_PROGRESS));
    const missingAprobadas = req.aprobadas.filter((n) => !isApproved(progressByPlanNumber[n] ?? DEFAULT_PROGRESS));

    let reason: string | undefined;
    if (SPECIAL_RULES.proyectoFinalMustHaveAllPreviousApproved && planNumber === 36) {
        const prev = Array.from({ length: 35 }, (_, i) => i + 1);
        const notAllApproved = prev.some((n) => !isApproved(progressByPlanNumber[n] ?? DEFAULT_PROGRESS));
        if (notAllApproved) reason = "Para rendir PF: debés tener aprobadas todas las materias previas del plan.";
    }

    const locked = missingCursadas.length > 0 || missingAprobadas.length > 0;
    return { locked, missingCursadas, missingAprobadas, reason };
}

export function buildProgressByPlanNumber(db: ProgressDB): Record<number, SubjectProgress> {
    const map: Record<number, SubjectProgress> = {};
    for (const s of SUBJECTS) {
        if (typeof s.planNumber === "number") {
            map[s.planNumber] = db[s.id] ?? DEFAULT_PROGRESS;
        }
    }
    return map;
}

export function findUnlockedAfterChange(before: ProgressDB, after: ProgressDB): string[] {
    const beforeMap = buildProgressByPlanNumber(before);
    const afterMap = buildProgressByPlanNumber(after);

    const unlocked: string[] = [];

    for (const s of SUBJECTS) {
        if (typeof s.planNumber !== "number") continue;

        const b = computeLockForPlanNumber(s.planNumber, beforeMap).locked;
        const a = computeLockForPlanNumber(s.planNumber, afterMap).locked;

        if (b === true && a === false) unlocked.push(s.id);
    }
    return unlocked;
}

export function calcPercent(numer: number, denom: number): number {
    if (denom <= 0) return 0;
    return Math.round((numer / denom) * 1000) / 10;
}

export function calcPesoAcademico(aprobadas: number, aniosCarrera: number, finalesDesaprobados: number): number {
    return aprobadas * 11 - aniosCarrera * 5 - finalesDesaprobados * 3;
}
