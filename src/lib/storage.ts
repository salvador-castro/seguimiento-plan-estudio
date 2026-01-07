import { ProgressDB } from "@/lib/logic";

const KEY = "utn_tracker_progress_v1";

export function loadProgress(): ProgressDB {
    if (typeof window === "undefined") return {};
    try {
        const raw = window.localStorage.getItem(KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed as ProgressDB;
    } catch {
        // noop
    }
    return {};
}

export function saveProgress(db: ProgressDB) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEY, JSON.stringify(db));
}

export function exportJson(db: ProgressDB): string {
    return JSON.stringify(db, null, 2);
}

export function importJson(raw: string): ProgressDB {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("JSON inválido");
    return parsed as ProgressDB;
}
