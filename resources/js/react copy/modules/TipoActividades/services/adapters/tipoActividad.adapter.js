export const adaptTipoActividad = (item) => ({
    id: item.id ?? item.idTipoActividad,
    nombreTipoActividad: item.nombreTipoActividad,
    descripcionTipoActividad: item.descripcion ?? null,
    estadoTipoActividad: item.estado ?? true,
});
export const adaptTipoActividadList = (items) =>
    items.map(adaptTipoActividad);