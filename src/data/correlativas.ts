export type Reqs = {
    cursadas: number[];
    aprobadas: number[];
};

export const CORRELATIVAS: Record<number, Reqs> = {
    1: { cursadas: [], aprobadas: [] },
    2: { cursadas: [], aprobadas: [] },
    3: { cursadas: [], aprobadas: [] },
    4: { cursadas: [], aprobadas: [] },
    5: { cursadas: [], aprobadas: [] },
    6: { cursadas: [], aprobadas: [] },
    7: { cursadas: [], aprobadas: [] },
    8: { cursadas: [], aprobadas: [] },

    9: { cursadas: [1, 2], aprobadas: [] },
    10: { cursadas: [1, 3], aprobadas: [] },
    11: { cursadas: [], aprobadas: [] },
    12: { cursadas: [4], aprobadas: [] },
    13: { cursadas: [5, 6], aprobadas: [] },
    14: { cursadas: [5, 6], aprobadas: [] },
    15: { cursadas: [7], aprobadas: [] },
    16: { cursadas: [6, 8], aprobadas: [] },

    17: { cursadas: [1, 2], aprobadas: [] },
    18: { cursadas: [], aprobadas: [1, 2] },
    19: { cursadas: [13, 16], aprobadas: [5, 6] },
    20: { cursadas: [14, 16], aprobadas: [5, 6] },
    21: { cursadas: [], aprobadas: [3, 7] },
    22: { cursadas: [9], aprobadas: [1, 2] },
    23: { cursadas: [14, 16], aprobadas: [4, 6, 8] },

    24: { cursadas: [11], aprobadas: [] },
    25: { cursadas: [19, 20, 23], aprobadas: [13, 14] },
    26: { cursadas: [15, 21], aprobadas: [] },
    27: { cursadas: [17, 22], aprobadas: [] },
    28: { cursadas: [17], aprobadas: [9] },
    29: { cursadas: [10, 22], aprobadas: [9] },
    30: { cursadas: [18, 23], aprobadas: [16] },

    31: { cursadas: [28], aprobadas: [17, 22] },
    32: { cursadas: [28], aprobadas: [17, 19] },
    33: { cursadas: [18, 27], aprobadas: [23] },
    34: { cursadas: [24, 30], aprobadas: [18] },
    35: { cursadas: [26, 30], aprobadas: [20, 21] },

    // PF es 36 en el PDF; lo representamos como 36 en correlativas.
    36: { cursadas: [25, 26, 30], aprobadas: [12, 20, 23] },
};

// Regla extra del PDF:
// - Para rendir Proyecto Final: tener aprobadas todas las asignaturas previas del Plan.
// - PPS: cumplir requisitos académicos para la inscripción a PF.
export const SPECIAL_RULES = {
    proyectoFinalMustHaveAllPreviousApproved: true,
    ppsRequiresPfInscriptionRequirements: true,
};
