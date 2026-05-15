import {
    BookOpen,
    Clock,
    PlayCircle,
    Puzzle,
    QrCode,
    RotateCcw,
    Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDevice } from "../../../hooks/useDevice";
import { exportarResultadosActividad } from "../services/actividad.service";

import QRModal from "../../../components/common/ui/QRModal";
const TIPOS_CON_QR = [1, 2, 3]; // 1: Quiz Ranking | 2: Quiz Grupal | 3: ...

const ActivityCard = ({ actividad, color }) => {
    const [showQR, setShowQR] = useState(false);
    const [exporting, setExporting] = useState(false);
    const navigate = useNavigate();
    const goTo = (path) => navigate(path);
    const { isMobile, isTablet } = useDevice();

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
    const esTipoConSala = TIPOS_CON_QR.includes(tipoActividad?.id); // mismos tipos

    const handleIngresarSala = () =>
        navigate(`/entrar-sala/${actividad.codigoActividad}`);
    const handleRealizarActividad = () =>
        goTo(`/realizar-actividad/${actividad.codigoActividad}`);

    const handleDescargarReporte = async () => {
        try {
            setExporting(true);

            const blob = await exportarResultadosActividad(
                actividad.codigoActividad,
            );

            const url = window.URL.createObjectURL(
                new Blob([blob], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                }),
            );

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute(
                "download",
                `Reporte_${actividad.nombreActividad.replace(/ /g, "_")}.xlsx`,
            );
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success("Reporte generado con éxito");
        } catch (error) {
            console.error("Error al descargar reporte:", error);
            toast.error("No se pudo generar el reporte");
        } finally {
            setExporting(false);
        }
    };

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

    return (
        <>
            <div
                style={{
                    ...styles.card,
                    borderColor: color || config.color,
                    boxShadow: `0 0 15px ${color || config.color}33`,
                }}
            >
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

                {/* Botones por estado */}
                {estado === "Finalizada" && (
                    <div
                        style={{
                            ...styles.botones,
                            flexDirection: isMobile ? "column" : "row",
                        }}
                    >
                        <button
                            onClick={() =>
                                navigate(
                                    `/detalle-actividad/${codigoActividad}`,
                                )
                            }
                            style={styles.VerDetalleButton}
                        >
                            Ver detalle
                        </button>
                        <button
                            onClick={handleDescargarReporte}
                            disabled={exporting}
                            style={{
                                ...styles.DescargarReporteButton,
                                opacity: exporting ? 0.7 : 1,
                                cursor: exporting ? "not-allowed" : "pointer",
                            }}
                        >
                            {exporting ? "Generando..." : "Descargar Reporte"}
                        </button>
                    </div>
                )}

                {estado === "En Curso" && (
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
                )}

                {estado === "Borrador" && (
                    <button style={styles.EditarButton}>Editar</button>
                )}

                {/* ✅ PROGRAMADA: Ingresar Sala (tipos con sala) o Poner en Curso (otros) */}
                {estado === "Programada" && (
                    <div
                        style={{
                            ...styles.botones,
                            flexDirection: isMobile ? "column" : "row",
                        }}
                    >
                        <button
                            onClick={() =>
                                navigate(`/actividad/${codigoActividad}/editar`)
                            }
                            style={styles.EditarButton}
                        >
                            Editar
                        </button>

                        {esTipoConSala ? (
                            <button
                                onClick={handleIngresarSala}
                                style={{
                                    ...styles.actionButton,
                                    backgroundColor: "#10b981",
                                    marginTop: 0,
                                }}
                            >
                                <PlayCircle size={18} />
                                Ingresar Sala
                            </button>
                        ) : (
                            <button
                                onClick={handleIngresarSala}
                                style={{
                                    ...styles.actionButton,
                                    backgroundColor: "#10b981",
                                    marginTop: 0,
                                }}
                            >
                                <PlayCircle size={18} />
                                Poner en Curso
                            </button>
                        )}
                    </div>
                )}

                {estado === "Cancelada" && (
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
                )}
            </div>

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
        background: "rgba(16, 18, 27, 0.9)",
        borderRadius: "12px",
        border: "2px solid",
        padding: "20px", // Aumenté un poco el padding para mejor respiro
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        backdropFilter: "blur(10px)",
    },

    topActions: { display: "flex", flexDirection: "row", alignItems: "center" },
    title: {
        fontSize: "18px",
        margin: "10px 0",
        lineHeight: "1.2",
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
    actionButton: {
        marginTop: "10px",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        color: "white",
        fontWeight: "bold",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        width: "100%",
    },
    botones: { display: "flex", alignItems: "center", gap: "10px" },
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
};

export default ActivityCard;
