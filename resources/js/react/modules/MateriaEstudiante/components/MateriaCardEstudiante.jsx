import { useNavigate } from "react-router-dom";
import { useDevice } from "../../../hooks/useDevice";

const MateriaCardEstudiante = ({
    title,
    schedule,
    dateRange,
    points,
    code,
    docente,
    icon: Icon,
    color,
    estadoInscripcion,
}) => {
    const navigate = useNavigate();
     const { isMobile, isTablet } = useDevice();
    const enEspera = estadoInscripcion === "en_espera";
    // Estilo dinámico basado en el color de la materia (cian, verde, púrpura, etc.)
    const cardStyle = {
        ...styles.card,
        borderColor: color || config.color,
        opacity: enEspera ? 0.7 : 1,
        width: isMobile ? "100%" : isTablet ? "90%" : "100%",
        padding: isMobile ? "16px" : "20px",
    };

    return (
        <div
            style={cardStyle}
            onClick={() => navigate(`/ver-detalle-Materia/${code}`)}
        >
            {/* Header de la tarjeta */}
            <div style={styles.header}>
                {/* Badge dinámico según estado */}
                <span
                    style={{
                        ...styles.badge,
                        backgroundColor: enEspera ? "#f59e0b" : color,
                    }}
                >
                    {enEspera ? "En espera" : "Activo"}
                </span>
                {Icon && <div style={{ color }}>{Icon}</div>}
            </div>

            {/* Título y Horario */}
            <h3 style={styles.title}>{title}</h3>
            <p style={styles.schedule}>{schedule}</p>

            <div style={styles.divider} />

            {/* Información Detallada */}
            <div style={styles.infoRow}>
                <span style={styles.icon}>📅</span>
                <span style={styles.text}>{dateRange}</span>
            </div>
            <div style={styles.infoRow}>
                <span style={styles.icon}>📊</span>
                <span style={styles.text}>
                    Puntaje obtenible: <strong>{points} pts</strong>
                </span>
            </div>
            <div style={styles.infoRow}>
                <span style={styles.icon}>👨‍🏫</span>
                <span style={styles.text}>Docente: {docente}</span>
            </div>

            {/* Botón de Acción */}
            <button
                style={{
                    ...styles.button,
                    backgroundColor: enEspera ? "#374151" : color,
                    cursor: enEspera ? "not-allowed" : "pointer",
                    opacity: enEspera ? 0.5 : 1,
                }}
                disabled={enEspera}
                onClick={() =>
                    !enEspera && navigate(`/ver-detalle-Materia/${code}`)
                }
            >
                {enEspera ? "⏳ Esperando aprobación" : "Ver detalles"}
            </button>
        </div>
    );
};

const styles = {
    card: {
        background: "linear-gradient(145deg, #0f172a, #1e293b)",
        borderRadius: "16px",
        border: "2px solid",
        color: "white",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    badge: {
        fontSize: "10px",
        padding: "2px 8px",
        borderRadius: "4px",
        color: "white",
        fontWeight: "bold",
        textTransform: "uppercase",
    },
    title: {
        fontSize: "20px",
        margin: "10px 0 0 0",
        fontWeight: "700",
        color: "white",
    },
    schedule: {
        fontSize: "14px",
        color: "#9ca3af",
        margin: 0,
    },
    divider: {
        height: "5px",
        background: "rgba(255,255,255,0.1)",
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "13px",
        color: "#d1d5db",
    },
    button: {
        marginTop: "15px",
        padding: "10px",
        border: "none",
        borderRadius: "8px",
        color: "white",
        fontWeight: "600",
        cursor: "pointer",
        transition: "transform 0.2s",
    },
};

export default MateriaCardEstudiante;
