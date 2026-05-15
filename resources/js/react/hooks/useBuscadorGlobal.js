// resources/js/react/hooks/useBuscadorGlobal.js
import { useCallback, useRef } from "react";
import {
    adaptarActividadMateriaDocente,
    adaptarActividadMateriaEstudiante,
    adaptarMateriaDocente,
    adaptarMateriaEstudiante,
    adaptarActividadGlobalDocente,
    adaptarActividadGlobalEstudiante,
    combinarResultados,
} from "../service/adapters/buscadorAdapter";
import {
    buscarActividadesApi,
    buscarMateriasDocenteApi,
    buscarMateriasEstudianteApi,
    buscarActividadesAllApi,
} from "../service/buscador.service";

// ─────────────────────────────────────────────────────────────────────────────
// ACCESOS DIRECTOS POR ROL
// Para agregar un nuevo rol: solo añade su clave aquí.
// ─────────────────────────────────────────────────────────────────────────────
const ACCESOS_POR_ROL = {
    Admin: [
        {
            label: "Usuarios",
            path: "/home",
            tipo: "acceso",
            sublabel: "Gestión de usuarios",
        },
        {
            label: "Materia Habilitada",
            path: "/materia-habilitada",
            tipo: "acceso",
            sublabel: "Ver materias ofertadas",
        },
        {
            label: "Actividades Globales",
            path: "/actividades-globales",
            tipo: "acceso",
            sublabel: "Todas las actividades",
        },
        {
            label: "Backup",
            path: "/crear-backup",
            tipo: "sistema",
            sublabel: "Sistema",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
    Docente: [
        {
            label: "Mis Materias",
            path: "/ver-detalle-MateriaH:codigoMateria",
            tipo: "materia",
            sublabel: "Materias asignadas",
        },
        {
            label: "Actividades Globales",
            path: "/actividades-globales",
            tipo: "actividad",
            sublabel: "Ver todas",
        },
        {
            label: "Nueva Actividad Global",
            path: "/Nueva-Actividad-G",
            tipo: "actividad",
            sublabel: "Crear actividad",
        },
        {
            label: "Certificados",
            path: "/certificados",
            tipo: "certificado",
            sublabel: "Gestión",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
    Estudiante: [
        {
            label: "Mis Materias",
            path: "/materia-estudiante",
            tipo: "materia",
            sublabel: "Materias inscritas",
        },
        {
            label: "Actividades Globales",
            path: "/actividades-globales-estudiante",
            tipo: "actividad",
            sublabel: "Participar",
        },
        {
            label: "Mi Ranking",
            path: "/ranking",
            tipo: "acceso",
            sublabel: "Ver posición",
        },
        {
            label: "Certificados",
            path: "/certificados",
            tipo: "certificado",
            sublabel: "Mis certificados",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
    Decano: [
        {
            label: "Reporte de Facultad",
            path: "/reportes/facultad",
            tipo: "sistema",
            sublabel: "Resumen académico",
        },
        {
            label: "Carreras",
            path: "/carreras",
            tipo: "acceso",
            sublabel: "Ver carreras",
        },
        {
            label: "Docentes",
            path: "/docentes",
            tipo: "usuario",
            sublabel: "Planta docente",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
    Marketing: [
        {
            label: "Certificados",
            path: "/certificados",
            tipo: "certificado",
            sublabel: "Gestión",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
    UsuarioExterno: [
        {
            label: "Actividades Disponibles",
            path: "/actividades-publicas",
            tipo: "actividad",
            sublabel: "Participar",
        },
        {
            label: "Perfil",
            path: "/Perfil",
            tipo: "perfil",
            sublabel: "Mi cuenta",
        },
    ],
};

// ─────────────────────────────────────────────────────────────────────────────
// QUÉ FUENTES DE API PUEDE CONSULTAR CADA ROL
// ─────────────────────────────────────────────────────────────────────────────
const FUENTES_POR_ROL = {
    Admin: ["materiasDocente", "actividades"],
    Docente: ["materiasDocente", "actividadesGlobal", "actividades"],
    Estudiante: ["materiasEstudiante", "actividadesGlobal", "actividades"],
    Decano: ["materiasDocente"],
    Marketing: [],
    UsuarioExterno: ["actividades"],
};

// ─────────────────────────────────────────────────────────────────────────────
// DETECTAR TIPO POR RUTA (se usa para resultados de menú estático)
// ─────────────────────────────────────────────────────────────────────────────
const detectarTipo = (path = "") => {
    if (!path) return "menu";
    if (path.includes("materia")) return "materia";
    if (
        path.includes("actividad") ||
        path.includes("quiz") ||
        path.includes("sala")
    )
        return "actividad";
    if (
        path.includes("usuario") ||
        path.includes("rol") ||
        path.includes("permiso")
    )
        return "usuario";
    if (path.includes("backup") || path.includes("restaurar")) return "sistema";
    if (path.includes("certificado")) return "certificado";
    if (path.includes("perfil") || path.includes("Perfil")) return "perfil";
    if (path.includes("ranking")) return "acceso";
    return "menu";
};

const normalizeText = (text = "") =>
    text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

// ─────────────────────────────────────────────────────────────────────────────
// BÚSQUEDA RECURSIVA EN MENÚ ESTÁTICO
// ─────────────────────────────────────────────────────────────────────────────
const searchMenuRecursivo = (items, search, hasRole, hasPermission) => {
    let results = [];
    const q = normalizeText(search);

    items.forEach((item) => {
        const tieneRol = item.role
            ? Array.isArray(item.role)
                ? item.role.some((r) => hasRole(r))
                : hasRole(item.role)
            : true;
        const tienePermiso = item.permission
            ? Array.isArray(item.permission)
                ? item.permission.some((p) => hasPermission(p))
                : hasPermission(item.permission)
            : true;

        if (!tieneRol || !tienePermiso) return;

        const label = normalizeText(item.label || "");
        let score = 0;
        if (label === q) score += 100;
        if (label.startsWith(q)) score += 50;
        if (label.includes(q)) score += 30;
        label.split(" ").forEach((w) => {
            if (w.startsWith(q)) score += 20;
        });

        if (score > 0 && item.path && !item.path.includes(":")) {
            results.push({
                label: item.label,
                sublabel: item.sublabel ?? null,
                path: item.path,
                tipo: detectarTipo(item.path),
                score,
            });
        }

        if (item.children) {
            results = [
                ...results,
                ...searchMenuRecursivo(
                    item.children,
                    search,
                    hasRole,
                    hasPermission,
                ),
            ];
        }
    });

    return results.sort((a, b) => b.score - a.score);
};

// ─────────────────────────────────────────────────────────────────────────────
// HOOK PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────
export const useBuscadorGlobal = (menuConfig, hasRole, hasPermission) => {
    // Caché simple para no repetir peticiones iguales en la misma sesión
    const cache = useRef({});

    const getRolActual = useCallback(() => {
        const roles = [
            "Admin",
            "Decano",
            "Docente",
            "Marketing",
            "UsuarioExterno",
            "Estudiante",
        ];
        return roles.find((r) => hasRole(r)) ?? "Estudiante";
    }, [hasRole]);

    const getAccesosDirectos = useCallback(() => {
        const rol = getRolActual();
        return ACCESOS_POR_ROL[rol] ?? [];
    }, [getRolActual]);

    /**
     * Búsqueda combinada: menú estático + API dinámica.
     * Retorna Promise<Array>
     */
    const buscar = useCallback(
        async (query) => {
            if (!query.trim()) return getAccesosDirectos();

            const menuResults = searchMenuRecursivo(
                menuConfig,
                query,
                hasRole,
                hasPermission,
            );

            const cacheKey = `${getRolActual()}_${query}`;
            if (cache.current[cacheKey]) {
                return combinarResultados(menuResults, cache.current[cacheKey]);
            }

            const rol = getRolActual();
            const fuentes = FUENTES_POR_ROL[rol] ?? [];
            const peticiones = [];

            if (fuentes.includes("materiasEstudiante"))
                peticiones.push(
                    buscarMateriasEstudianteApi(query)
                        .then(adaptarMateriaEstudiante) // ← adapter correcto
                        .catch(() => []),
                );

            if (fuentes.includes("materiasDocente"))
                peticiones.push(
                    buscarMateriasDocenteApi(query)
                        .then(adaptarMateriaDocente) // ← adapter correcto
                        .catch(() => []),
                );

            if (fuentes.includes("actividadesGlobal"))
                peticiones.push(
                    buscarActividadesApi(query)
                        .then(
                            rol === "Docente" || rol === "Admin"
                                ? adaptarActividadGlobalDocente
                                : adaptarActividadGlobalEstudiante,
                        )
                        .catch(() => []),
                );

            if (fuentes.includes("actividades"))
                peticiones.push(
                    buscarActividadesAllApi(query)
                        .then(
                            rol === "Docente" || rol === "Admin"
                                ? adaptarActividadMateriaDocente
                                : adaptarActividadMateriaEstudiante,
                        )
                        .catch(() => []),
                );

            const apiResults = await Promise.all(peticiones);
            const apiFlat = apiResults.flat();

            cache.current[cacheKey] = apiFlat;

            const resultados = combinarResultados(menuResults, apiFlat);

            // ── Sin resultados ────────────────────────────────────────────────────
            if (!resultados.length) {
                return [
                    {
                        label: "No se encontraron resultados",
                        sublabel: `Sin coincidencias para "${query}"`,
                        path: null,
                        tipo: "empty",
                        score: 0,
                    },
                ];
            }

            return resultados;
        },
        [menuConfig, hasRole, hasPermission, getRolActual, getAccesosDirectos],
    );

    return { buscar, getAccesosDirectos };
};
