// ./adapters/ranking.adapter.js

export const adaptRankingItem = (item) => {
    const e = item?.estudiante ?? item; // por si viene ya aplanado

    return {
        posicion: e.posicion ?? null,
        actividadEstudianteId: e. idParticipacionActividad,
        idUsuario: e.idUsuario,
        nombreEstudiante: e.nombreCompleto ?? e.usuario, // fallback al usuario
        usuarioEstudiante: e.usuario,
        totalPuntaje: e.puntajeActividad,
        tiempoTotal: e.tiempo?.tiempoTotal ?? "00:00:00",
        totalSegundos: e.tiempo?.totalSegundos ?? 0,
    };
};

export const adaptRankingList = (items = []) =>
    items.map((item) => adaptRankingItem(item));

export const adaptRankingListConPosicion = (items = [], offset = 0) =>
    items.map((item, index) =>
        adaptRankingItem({
            estudiante: {
                ...item.estudiante,
                posicion: offset + index + 1,
            },
        })
    );