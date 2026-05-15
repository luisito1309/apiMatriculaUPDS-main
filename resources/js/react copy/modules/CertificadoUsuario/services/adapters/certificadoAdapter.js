// modules/perfil/services/adapters/certificadoAdapter.js
export const adaptCertificado = (item) => ({
    id: item.idCertificadoUsuario,
    codigo: item.codigoCertificadoUsuario,
    fechaRecibido: item.fechaHoraRecibido,
    pdfURL: item.pdfURL,
    qrIMG: item.qrIMG,
    titulo: item.certificado?.tituloCertificado ?? "Sin título",
    tipo: item.certificado?.tipoCertificado ?? "",
    descripcion: item.certificado?.descripcion ?? "",
    estado: item.certificado?.estado ?? false,
});

export const adaptListaCertificados = (lista = []) =>
    lista.map(adaptCertificado);
