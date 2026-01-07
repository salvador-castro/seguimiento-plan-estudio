export type Area =
    | "I"
    | "II"
    | "III"
    | "IV"
    | "V"
    | "TITULO_INTERMEDIO"
    | "ELECTIVAS";

export type Subject = {
    id: string; // clave interna (ej "PF", "PPS", "E-232062", "19")
    planNumber?: number; // 1..36 para las del PDF (cuando aplique)
    code?: string; // código si lo tenés (opcional)
    name: string;
    area: Area;
};

export const SUBJECTS: Subject[] = [
    // ===== Plan base (números del PDF 1..36) =====
    { id: "1", planNumber: 1, name: "Análisis Matemático I", area: "I" },
    { id: "2", planNumber: 2, name: "Álgebra y Geometría Analítica", area: "I" },
    { id: "3", planNumber: 3, name: "Física I", area: "I" },
    { id: "4", planNumber: 4, name: "Inglés I", area: "I" },
    { id: "5", planNumber: 5, name: "Lógica y Estructuras Discretas", area: "I" },
    { id: "6", planNumber: 6, name: "Algoritmos y Estructuras de Datos", area: "I" },
    { id: "7", planNumber: 7, name: "Arquitectura de Computadoras", area: "I" },
    { id: "8", planNumber: 8, name: "Sistemas y Procesos de Negocio", area: "I" },

    { id: "9", planNumber: 9, name: "Análisis Matemático II", area: "II" },
    { id: "10", planNumber: 10, name: "Física II", area: "II" },
    { id: "11", planNumber: 11, name: "Ingeniería y Sociedad", area: "II" },
    { id: "12", planNumber: 12, name: "Inglés II", area: "II" },
    { id: "13", planNumber: 13, name: "Sintaxis y Semántica de los Lenguajes", area: "II" },
    { id: "14", planNumber: 14, name: "Paradigmas de Programación", area: "II" },
    { id: "15", planNumber: 15, name: "Sistemas Operativos", area: "II" },
    { id: "16", planNumber: 16, name: "Análisis de Sistemas de Información (integradora)", area: "II" },

    { id: "17", planNumber: 17, name: "Probabilidad y Estadística", area: "III" },
    { id: "18", planNumber: 18, name: "Economía", area: "III" },
    { id: "19", planNumber: 19, name: "Bases de Datos", area: "III" },
    { id: "20", planNumber: 20, name: "Desarrollo de Software", area: "III" },
    { id: "21", planNumber: 21, name: "Comunicación de Datos", area: "III" },
    { id: "22", planNumber: 22, name: "Análisis Numérico", area: "III" },
    { id: "23", planNumber: 23, name: "Diseño de Sistemas de Información (integradora)", area: "III" },

    { id: "24", planNumber: 24, name: "Legislación", area: "IV" },
    { id: "25", planNumber: 25, name: "Ingeniería y Calidad de Software", area: "IV" },
    { id: "26", planNumber: 26, name: "Redes de Datos", area: "IV" },
    { id: "27", planNumber: 27, name: "Investigación Operativa", area: "IV" },
    { id: "28", planNumber: 28, name: "Simulación", area: "IV" },
    { id: "29", planNumber: 29, name: "Tecnologías para la automatización", area: "IV" },
    { id: "30", planNumber: 30, name: "Administración de Sistemas de Información (integradora)", area: "IV" },

    { id: "31", planNumber: 31, name: "Inteligencia Artificial", area: "V" },
    { id: "32", planNumber: 32, name: "Ciencia de Datos", area: "V" },
    { id: "33", planNumber: 33, name: "Sistemas de Gestión", area: "V" },
    { id: "34", planNumber: 34, name: "Gestión Gerencial", area: "V" },
    { id: "35", planNumber: 35, name: "Seguridad en los Sistemas de Información", area: "V" },
    { id: "PF", planNumber: 36, name: "Proyecto Final (integradora)", area: "V" },

    // ===== Título intermedio (no tiene correlativas en el PDF) =====
    { id: "SI", name: "Seminario Integrador", area: "TITULO_INTERMEDIO" },
    { id: "PPS", name: "Práctica Profesional Supervisada", area: "TITULO_INTERMEDIO" },

    // ===== Electivas (catálogo; vos marcás cuáles cursás) =====
    { id: "E-082122", name: "Administración Estratégica del Capital Humano", area: "ELECTIVAS" },
    { id: "E-232062", name: "Ciberseguridad", area: "ELECTIVAS" },
    { id: "E-232063", name: "Experiencia de Usuario y Accesibilidad", area: "ELECTIVAS" },
    { id: "E-232064", name: "Gestión del Talento Humano", area: "ELECTIVAS" },
    { id: "E-232065", name: "Ingeniería de Requisitos", area: "ELECTIVAS" },
    { id: "E-232066", name: "Metodología de la Conducción de Equipos de Trabajo", area: "ELECTIVAS" },
    { id: "E-232067", name: "Técnicas Avanzadas de Programación", area: "ELECTIVAS" },
    { id: "E-232068", name: "Técnicas de Gráficos por Computadora", area: "ELECTIVAS" },
    { id: "E-232069", name: "Tendencias y Escenarios Tecnológicos", area: "ELECTIVAS" },
    { id: "E-232070", name: "Transformación Digital", area: "ELECTIVAS" },
    { id: "E-082071", name: "Criptografía", area: "ELECTIVAS" },
    { id: "E-082073", name: "Tecnologías Avanzadas en la Construcción de Software", area: "ELECTIVAS" },
    { id: "E-232071", name: "Comunicación Gráfica y Visual", area: "ELECTIVAS" },
    { id: "E-232072", name: "Metodología de la Investigación Científico-Tecnológica", area: "ELECTIVAS" },
    { id: "E-232061", name: "Química Ambiental", area: "ELECTIVAS" },
];
