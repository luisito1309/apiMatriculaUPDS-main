const adaptUsuario = (user) => ({
    id: user.id,
    usuario: user.usuario,
    nombreCompleto: user.nombreCompleto ?? "Sin nombre",
});

const adaptEquipoIndex = (item) => ({
    id: item.id,
    nombre: item.nombreEquipo,
    codigo: item.codigoEquipo,
    vida: item.vidaEquipo ?? 0,
    isla: {
        id: item.isla?.id,
        nombre: item.isla?.nombreIsla,
        codigo: item.isla?.codigoIsla,
    },
    // ✅ lider singular — como devuelve el backend
    lider: item.lider ? adaptUsuario(item.lider) : null,
    // ✅ lideres array para compatibilidad con equipoDelLider check
    lideres: item.lider ? [adaptUsuario(item.lider)] : [],
    totalMiembros: item.totalMiembros ?? 0,
});

export const adaptEquiposList = (items) => items.map(adaptEquipoIndex);
