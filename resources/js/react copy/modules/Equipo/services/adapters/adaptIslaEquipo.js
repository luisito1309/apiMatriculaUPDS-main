const adaptUsuario = (user) => ({
    id: user.id,
    usuario: user.usuario,
    nombreCompleto: user.nombreCompleto ?? "Sin nombre",
});
const adaptCartas = (carta) => ({
    id: carta.id,
    nombreCarta: carta.nombreCarta,
    codigoCarta: carta.codigoCarta,
});

export const adaptEquipo = (equipo) => ({
    id: equipo.id,
    nombre: equipo.nombreEquipo,
    codigo: equipo.codigoEquipo,
    estado: equipo.estado,
    vida: equipo.vidaEquipo ?? 0,

    grupo: equipo.grupo
        ? {
              id: equipo.grupo.idGrupo,
              numero: equipo.grupo.numeroGrupo,
              x: Number(equipo.grupo.posicionX),
              y: Number(equipo.grupo.posicionY),
          }
        : null,

    isla: equipo.isla
        ? {
              id: equipo.isla.idIsla,
              nombre: equipo.isla.nombreIsla,
              url: equipo.isla.urlIsla,
              codigoIsla: equipo.isla.codigoIsla, // ✅
          }
        : null,

    lideres: equipo.participantes?.lideres?.map(adaptUsuario) ?? [],
    jugadores: equipo.participantes?.jugadores?.map(adaptUsuario) ?? [],
    lider: equipo.participantes?.lideres?.[0]
        ? {
              ...adaptUsuario(equipo.participantes.lideres[0]),
              cartas:
                  equipo.participantes.lideres[0].cartas?.map(adaptCartas) ??
                  [],
          }
        : null,
    cartas:
        equipo.participantes?.lideres?.flatMap(
            (lider) => lider.cartas?.map(adaptCartas) ?? [],
        ) ?? [],
    totalJugadores: equipo.totalJugadores,
    totalLideres: equipo.totalLideres,
});

export const adaptEquiposList = (items) => items.map(adaptEquipo);

// ✅ Para el endpoint /equipos/isla/:codigoActividad
export const adaptIslasEquipoResponse = (data) => ({
    codigoActividad: data.codigoActividad,
    totalEquipos: data.totalEquipos,
    vidaMaxima: data.vidaMaxima,
    equipos: data.equipos.map(adaptEquipo),
});

  //lideres: equipo.participantes?.lideres?.map(adaptUsuario) ?? [],
