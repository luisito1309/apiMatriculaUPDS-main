import useMisCertificados from "../hooks/useMisCertificados";

const TIPO_COLORS = {
    Reconocimiento: "#c9a227",
    Participación: "#58a6ff",
    Finalización: "#238636",
};

export default function MisCertificados() {
    const { certificados, loading } = useMisCertificados();

    if (loading) return <p style={styles.msg}>Cargando certificados...</p>;

    if (!certificados.length)
        return (
            <div style={styles.emptyWrapper}>
                <p style={styles.emptyIcon}>🎓</p>
                <p style={styles.emptyText}>Aún no tienes certificados</p>
            </div>
        );

    return (
        <div style={styles.wrapper}>
            <h3 style={styles.heading}>🎓 Mis Certificados</h3>
            <div style={styles.grid}>
                {certificados.map((cert) => {
                    const color = TIPO_COLORS[cert.tipo] ?? "#8b949e";
                    return (
                        <div
                            key={cert.id}
                            style={{ ...styles.card, borderLeftColor: color }}
                        >
                            {/* Encabezado */}
                            <div style={styles.cardHeader}>
                                <span
                                    style={{
                                        ...styles.badge,
                                        backgroundColor: color + "22",
                                        color,
                                    }}
                                >
                                    {cert.tipo}
                                </span>
                                <span style={styles.fecha}>
                                    {cert.fechaRecibido}
                                </span>
                            </div>

                            {/* Título */}
                            <p style={styles.titulo}>{cert.titulo}</p>

                            {/* Descripción */}
                            {cert.descripcion && (
                                <p style={styles.descripcion}>
                                    {cert.descripcion}
                                </p>
                            )}

                            {/* Código */}
                            <p style={styles.codigo}>#{cert.codigo}</p>

                            {/* Botón PDF */}
                            <a
                                href={cert.pdfURL}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={styles.btnPdf}
                            >
                                📄 Ver Certificado PDF
                            </a>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
const styles = {
    heading: {
        color: "#58a6ff",
        fontSize: "1.2rem",
        marginBottom: "1rem",
        fontWeight: "bold",
    },
    msg: {
        color: "#8b949e",
        fontSize: "0.95rem",
        textAlign: "center",
        marginTop: "2rem",
    },
    emptyWrapper: { textAlign: "center", marginTop: "0rem" },
    emptyIcon: { fontSize: "2.5rem", margin: 0 },
    emptyText: { color: "#8b949e", fontSize: "0.95rem" },
    grid: { display: "flex", flexDirection: "column", gap: "14px" },
    card: {
        background: "#1c1c1c",
        border: "1px solid #30363d",
        borderLeft: "4px solid",
        borderRadius: "10px",
        padding: "1rem 1.2rem",
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "0.6rem",
    },
    badge: {
        fontSize: "0.72rem",
        padding: "3px 10px",
        borderRadius: "20px",
        textTransform: "uppercase",
        letterSpacing: "0.8px",
        fontWeight: "bold",
    },
    fecha: { color: "#8b949e", fontSize: "0.8rem" },
    titulo: {
        color: "#e5e5e5",
        fontWeight: "bold",
        fontSize: "1rem",
        margin: "0 0 4px",
    },
    descripcion: { color: "#8b949e", fontSize: "0.88rem", margin: "0 0 8px" },
    codigo: { color: "#444", fontSize: "0.78rem", margin: "0 0 12px" },
    btnPdf: {
        display: "inline-block",
        padding: "0.5rem 1rem",
        backgroundColor: "#238636",
        color: "white",
        borderRadius: "6px",
        textDecoration: "none",
        fontSize: "0.88rem",
        fontWeight: "bold",
        transition: "opacity 0.2s",
    },
};