// Actividad por Materia → Docente
export const adaptarActividadMateriaDocente = (actividades = []) => {
    if (!actividades.length) return [];

    return actividades.map((a) => ({
        label: a.nombreActividad ?? "Actividad",
        sublabel:
            `${a.estadoTexto ?? ""} · ${a.materiaOfertada?.nombreMateria ?? ""}`.trim(),
        path: `/ver-detalle-MateriaH/${a.materiaOfertada?.codigoMateriaOfertada}`,
        tipo: "actividad",
        score: 55,
    }));
};

// Actividad por Materia → Estudiante
export const adaptarActividadMateriaEstudiante = (actividades = []) => {
    if (!actividades.length) return [];

    return actividades.map((a) => ({
        label: a.nombreActividad ?? "Actividad",
        sublabel:
            `${a.estadoTexto ?? ""} · ${a.materiaOfertada?.nombreMateria ?? ""}`.trim(),
        path: `/ver-detalle-Materia/${a.materiaOfertada?.codigoMateriaOfertada}`,
        tipo: "actividad",
        score: 55,
    }));
};

// Docente → usa codigoMateriaOfertada
export const adaptarMateriaDocente = (materias = []) => {
    if (!materias.length) return [];

    return materias.map((m) => ({
        label: m.nombreMateria ?? "Materia",
        sublabel: `${m.codigoMateriaOfertada ?? ""} · ${m.turno ?? ""}`.trim(),
        path: `/ver-detalle-MateriaH/${m.codigoMateriaOfertada}`,
        tipo: "materia",
        score: 60,
    }));
};

// Estudiante → usa codigoMateria
export const adaptarMateriaEstudiante = (materias = []) => {
    if (!materias.length) return [];

    return materias.map((m) => ({
        label: m.nombreMateria ?? "Materia",
        sublabel: `${m.codigoMateria ?? ""} · ${m.turno ?? ""}`.trim(),
        path: `/ver-detalle-Materia/${m.codigoMateria}`,
        tipo: "materia",
        score: 60,
    }));
};

// Actividad Global → Docente
export const adaptarActividadGlobalDocente = (actividades = []) => {
    if (!actividades.length) return [];

    return actividades.map((a) => ({
        label: a.nombreActividad ?? "Actividad",
        sublabel:
            `${a.estadoTexto ?? ""} · ${a.tipoActividad?.nombreTipoActividad ?? ""}`.trim(),
        path: `/actividades-globales`,
        tipo: "actividad",
        score: 55,
    }));
};

// Actividad Global → Estudiante
export const adaptarActividadGlobalEstudiante = (actividades = []) => {
    if (!actividades.length) return [];

    return actividades.map((a) => ({
        label: a.nombreActividad ?? "Actividad",
        sublabel:
            `${a.estadoTexto ?? ""} · ${a.tipoActividad?.nombreTipoActividad ?? ""}`.trim(),
        path: `/actividades-globales-estudiante`,
        tipo: "actividad",
        score: 55,
    }));
};

export const combinarResultados = (...grupos) => {
    const vistos = new Set();
    const items = grupos
        .flat()
        .filter((item) => {
            // Clave única: path + label (permite múltiples actividades de la misma materia)
            const clave = `${item.path ?? "null"}__${item.label ?? ""}`;
            if (vistos.has(clave)) return false;
            vistos.add(clave);
            return true;
        })
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

    if (!items.length) {
        return [
            {
                label: "No se encontraron resultados",
                sublabel: "Intenta con otro término",
                path: null,
                tipo: "empty",
                score: 0,
            },
        ];
    }

    return items;
};