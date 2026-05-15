import {
    BookOpen,
    Clock,
    Eye,
    PlayCircle,
    Puzzle,
    RotateCcw
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDevice } from "../../../hooks/useDevice";

const ActividadCardEstudiante = ({ actividad, color }) => {
    const navigate = useNavigate();
    const { isMobile, isTablet } = useDevice();
    const {
        nombreActividad,
        codigoActividad,
        tipoActividad,
        tiempoMinutos,
        intentoMaximo,
        estado,
        totalPreguntas,
    } = actividad;

    const handleIngresarSala = () => {
        navigate(`/entrar-salaE/${codigoActividad}`);
    };
    const handleRealizarActividad = () => {
        navigate(`/realizar-actividad/${codigoActividad}`);
    };
    const handlelVerDetalle = () => {
        navigate(`/detalle-actividad/${codigoActividad}`);
    };

    const estadoKey = estado?.toLowerCase().replace(/\s+/g, "_");
    const estadoConfig = {
        programada: { color: "#2563eb", label: "Programada" },
        en_curso: { color: "#16a34a", label: "En Curso" },
        finalizada: { color: "#7c3aed", label: "Finalizada" },
    };
    const config = estadoConfig[estadoKey] || {
        color: "#6b7280",
        label: estado,
    };

    const nombreTipo = tipoActividad?.nombreTipoActividad?.toLowerCase().trim();

    const esQuizClasico = nombreTipo === "quiz clasico";
    const esQuizSala =
        nombreTipo === "quiz ranking" || nombreTipo === "quiz grupal";
    const esMiniJuego = nombreTipo === "minijuego";
    const esFinalizada = estadoKey === "finalizada";

    const renderBoton = () => {
        // Finalizada: siempre ver resultados (excepto MiniJuego)
        if (esFinalizada) {
            if (esMiniJuego) return null;
            return (
                <button
                    onClick={handlelVerDetalle}
                    style={{
                        ...styles.actionButton,
                        backgroundColor: "#8b5cf6",
                    }}
                >
                    <Eye size={18} />
                    Ver resultados
                </button>
            );
        }

        // Programada / En Curso
        if (esMiniJuego) return null;

        if (esQuizClasico) {
            return (
                <button
                    onClick={handleRealizarActividad}
                    style={{
                        ...styles.actionButton,
                        backgroundColor: "#f59e0b",
                    }}
                >
                    <PlayCircle size={18} />
                    Realizar actividad
                </button>
            );
        }

        if (esQuizSala) {
            return (
                <button
                    onClick={handleIngresarSala}
                    style={{
                        ...styles.actionButton,
                        backgroundColor: "#10b981",
                    }}
                >
                    <PlayCircle size={18} />
                    Ingresar Sala
                </button>
            );
        }

        return null;
    };

    return (
        <div
            style={{
                ...styles.card,
                borderColor: color || config.color,
                width: isMobile ? "100%" : isTablet ? "90%" : "100%",
                padding: isMobile ? "16px" : "20px",
                
            }}
        >
            {/* Header: Estado */}
            <div style={styles.header}>
                <div
                    style={{
                        ...styles.estadoBadge,
                        backgroundColor: config.color,
                    }}
                >
                    {config.label}
                </div>
            </div>

            {/* Título */}
            <h3 style={styles.title}>{nombreActividad}</h3>
            <div style={styles.divider} />

            {/* Filas de Información */}
            <div style={styles.infoGrid}>
                <InfoRow
                    icon={<Puzzle size={16} color="#4ade80" />}
                    label="Tipo"
                    value={tipoActividad?.nombreTipoActividad}
                />
                <InfoRow
                    icon={<BookOpen size={16} color="#60a5fa" />}
                    label="Preguntas"
                    value={totalPreguntas}
                />
                <InfoRow
                    icon={<RotateCcw size={16} color="#818cf8" />}
                    label="Intentos Máx."
                    value={intentoMaximo}
                />
                <InfoRow
                    icon={<Clock size={16} color="#fbbf24" />}
                    label="Tiempo"
                    value={`${tiempoMinutos} min`}
                />
            </div>

            {/* Botones de Acción */}
            <div style={styles.botones}>{renderBoton()}</div>
        </div>
    );
};

const InfoRow = ({ icon, label, value }) => (
    <div style={styles.infoRow}>
        <div style={styles.labelGroup}>
            {icon}
            <span style={styles.labelText}>{label}</span>
        </div>
        <span style={styles.valueText}>{value}</span>
    </div>
);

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
        justifyContent: "flex-end",
        alignItems: "flex-end",
        gap: "10px",
    },
    estadoBadge: {
        padding: "4px 12px",
        borderRadius: "8px",
        fontSize: "11px",
        fontWeight: "bold",
        textTransform: "uppercase",
    },
    title: {
        fontSize: "18px",
        margin: "5px 0",
        lineHeight: "1.3",
        color: "#f8fafc",
        fontWeight: "bold",
    },
    divider: {
        height: "5px",
        background: "rgba(255,255,255,0.1)",
    },
    infoGrid: { display: "flex", flexDirection: "column", gap: "8px" },
    infoRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    labelGroup: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        color: "#cbd5e1",
    },
    labelText: { fontSize: "13px" },
    valueText: { fontSize: "13px", fontWeight: "600" },
    botones: { display: "flex", gap: "10px", marginTop: "10px" },
    actionButton: {
        flex: 1,
        padding: "10px",
        borderRadius: "10px",
        border: "none",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontSize: "13px",
        transition: "opacity 0.2s",
    },
};

export default ActividadCardEstudiante;
