import {
    BookOpen,
    Clock,
    Puzzle,
    QrCode,
    RotateCcw,
    Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import QRModal from "../../../components/common/ui/QRModal";
import { useDevice } from "../../../hooks/useDevice";

const TIPOS_CON_QR = [1, 3]; // 1: Quiz Ranking | 3: Quiz Grupal

const ActivityCard = ({ actividad, color }) => {
    const [showQR, setShowQR] = useState(false);
    const navigate = useNavigate();
    const { isMobile } = useDevice();

    const {
        nombreActividad,
        codigoActividad,
        tipoActividad,
        tiempoMinutos,
        intentoMaximo,
        estado,
        totalPreguntas,
        totalParticipantes,
    } = actividad;

    const mostrarQR = TIPOS_CON_QR.includes(tipoActividad?.id);

    const estadoKey = estado?.toLowerCase().replace(/\s+/g, "_");
    const estadoConfig = {
        programada: { color: "#2563eb", label: "Programada" },
        en_curso: { color: "#16a34a", label: "En Curso" },
        finalizada: { color: "#7c3aed", label: "Finalizada" },
        borrador: { color: "#9ca3af", label: "Borrador" },
        cancelada: { color: "#ef4444", label: "Cancelada" },
    };
    const config = estadoConfig[estadoKey] ?? {
        color: "#6b7280",
        label: estado,
    };

    const handlePlay = () => navigate(`/entrar-sala/${codigoActividad}`);

    const borderColor = color || config.color;

    return (
        <>
            <div
                style={{
                    ...styles.card,
                    borderColor,
                    boxShadow: `0 0 15px ${borderColor}33`,
                }}
            >
                {/* Estado */}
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

                {/* Título + QR */}
                <div
                    style={{
                        ...styles.topActions,
                        justifyContent: "space-between",
                        alignItems: isMobile ? "flex-start" : "center",
                    }}
                >
                    <h3 style={styles.title}>{nombreActividad}</h3>

                    {mostrarQR && (
                        <button
                            style={styles.qrButton}
                            onClick={() => setShowQR(true)}
                            title="Mostrar QR"
                        >
                            <QrCode size={isMobile ? 28 : 40} />
                        </button>
                    )}
                </div>

                <div style={styles.divider} />

                {/* Info */}
                <div style={styles.infoGrid}>
                    <InfoRow
                        icon={<Puzzle size={16} color="#4ade80" />}
                        label="Tipo"
                        value={tipoActividad?.nombreTipoActividad}
                    />
                    <InfoRow
                        icon={<BookOpen size={16} color="#60a5fa" />}
                        label="Total de Preguntas"
                        value={totalPreguntas}
                    />
                    <InfoRow
                        icon={<Users size={16} color="#f87171" />}
                        label="Total Participantes"
                        value={totalParticipantes}
                    />
                    <InfoRow
                        icon={<RotateCcw size={16} color="#818cf8" />}
                        label="Intentos"
                        value={intentoMaximo}
                    />
                    <InfoRow
                        icon={<Clock size={16} color="#fbbf24" />}
                        label="Tiempo"
                        value={`${tiempoMinutos} min`}
                    />
                </div>

                {/* Botones */}
                {estado === "finalizada" ? (
                    <div
                        style={{
                            ...styles.botones,
                            flexDirection: isMobile ? "column" : "row",
                        }}
                    >
                        <button
                            onClick={() =>
                                navigate(
                                    `/detalle-Actividad/${codigoActividad}`,
                                )
                            }
                            style={styles.VerDetalleButton}
                        >
                            Ver detalle
                        </button>
                        <button
                            onClick={() =>
                                navigate(
                                    `/actividad/${codigoActividad}/reporte`,
                                )
                            }
                            style={styles.DescargarReporteButton}
                        >
                            Descargar Reporte
                        </button>
                    </div>
                ) : (
                    <div style={styles.botones}>
                        <button
                            onClick={handlePlay}
                            style={styles.IniciarButton}
                        >
                            Iniciar
                        </button>
                        <button
                            onClick={() =>
                                navigate(`/actividad/${codigoActividad}/editar`)
                            }
                            style={styles.EditarButton}
                        >
                            Editar
                        </button>
                    </div>
                )}
            </div>

            {/* Modal QR genérico */}
            {mostrarQR && (
                <QRModal
                    show={showQR}
                    onClose={() => setShowQR(false)}
                    title="QR Actividad"
                    subtitle={nombreActividad}
                    qrUrl={`${window.location.origin}/actividad/${codigoActividad}`}
                />
            )}
        </>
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
        borderRadius: "12px",
        border: "2px solid",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        backdropFilter: "blur(10px)",
    },
    header: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "flex-end",
    },
    estadoBadge: {
        padding: "4px 12px",
        borderRadius: "8px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "uppercase",
    },
    topActions: { display: "flex", flexDirection: "row", alignItems: "center" },
    title: {
        fontSize: "18px",
        margin: "0 0 5px 0",
        fontWeight: "700",
        lineHeight: "1.3",
        color: "#f8fafc",
    },
    divider: {
        height: "1px",
        background: "rgba(255,255,255,0.1)",
        width: "100%",
    },
    infoGrid: { display: "flex", flexDirection: "column", gap: "10px" },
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
    labelText: { fontSize: "14px" },
    valueText: { fontSize: "14px", fontWeight: "600" },
    qrButton: {
        width: "50px",
        height: "50px",
        borderRadius: "50%",
        border: "none",
        backgroundColor: "#2563eb",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
    },
    botones: {
        display: "flex",
        justifyContent: "space-between",
        gap: "8px",
        marginTop: "10px",
    },
    VerDetalleButton: {
        flex: 1,
        marginTop: "10px",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        backgroundColor: "#2563eb",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
    },
    DescargarReporteButton: {
        flex: 1,
        marginTop: "10px",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        backgroundColor: "#227a47",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
    },
    EditarButton: {
        flex: 1,
        marginTop: "10px",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        backgroundColor: "#5ae4af",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
    },
    IniciarButton: {
        flex: 1,
        marginTop: "10px",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        backgroundColor: "#459beb",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
    },
};

export default ActivityCard;
