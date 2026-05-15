const adaptEquipoCreado = (equipo) => ({
    id: equipo.id,
    nombre: equipo.nombreEquipo,
    codigo: equipo.codigoEquipo,
    vida: equipo.vidaEquipo ?? 0,
    isla: {
        id: equipo.isla?.id,
        nombre: equipo.isla?.nombreIsla,
        codigo: equipo.isla?.codigoIsla,
    },
    lider: equipo.lider
        ? {
              id: equipo.lider.id,
              usuario: equipo.lider.usuario,
              nombre: equipo.lider.nombreCompleto ?? equipo.lider.usuario,
          }
        : null,
    lideres: equipo.lider
        ? [
              {
                  id: equipo.lider.id,
                  usuario: equipo.lider.usuario,
                  nombreCompleto:
                      equipo.lider.nombreCompleto ?? equipo.lider.usuario,
              },
          ]
        : [],
    totalMiembros: equipo.totalMiembros ?? 0,
});

export const adaptEquiposResponse = (data) => ({
    codigoActividad: data.codigoActividad,
    totalEstudiantes: data.totalEstudiantes,
    cantidadEquipos: data.cantidadEquipos,
    equipos: data.equipos.map(adaptEquipoCreado),
});
