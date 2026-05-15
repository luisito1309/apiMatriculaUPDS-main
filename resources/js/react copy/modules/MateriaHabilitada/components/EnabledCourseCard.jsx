import { QrCode } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDevice } from "../../../hooks/useDevice";

import StudentsModal from "./StudentsModal";
import QRModal from "../../../components/common/ui/QRModal";
const EnabledCourseCard = ({
    title,
    turn,
    code,
    dateRange,
    capacity,
    enrolledCount,
    color,
    isActive,
    onRefetch,
    estudiantes = [],
}) => {
    const [showQR, setShowQR] = useState(false);
    const [showStudents, setShowStudents] = useState(false);
    const navigate = useNavigate();
    const { isMobile, isTablet } = useDevice();
    const cardStyle = {
        ...styles.card,
        borderColor: color,
        boxShadow: `0 0 15px ${color}33`,
    };

    return (
        <>
            <div style={cardStyle}>
                <div style={styles.header}>
                    {/* Título */}
                    <h3 style={styles.title}>
                        {title} - Turno {turn}
                    </h3>
                    <button
                        style={styles.qrButton}
                        onClick={() => setShowQR(true)}
                        title="Mostrar QR"
                    >
                        <QrCode size={isMobile ? 28 : 40} />
                    </button>
                </div>

                {/* Fila de Código con Indicador de Estado */}
                <div style={styles.codeRow}>
                    {/* Punto de estado dinámico */}
                    <div
                        style={{
                            ...styles.statusDot,
                            backgroundColor: isActive ? "#22c55e" : "#ef4444",
                            boxShadow: `0 0 8px ${isActive ? "#22c55e" : "#ef4444"}88`,
                        }}
                        title={isActive ? "Activo" : "Inactivo"}
                    />

                    <span style={styles.text}>Código: {code}</span>
                </div>

                <div style={styles.divider} />

                <div style={styles.infoRow}>
                    <span style={styles.icon}>📅</span>
                    <span style={styles.text}>{dateRange}</span>
                </div>

                <div
                    style={{ ...styles.infoRow, cursor: "pointer" }}
                    onClick={() => setShowStudents(true)}
                >
                    <span style={styles.icon}>👥</span>
                    <span style={styles.text}>
                        <strong>{enrolledCount}</strong> / {capacity}{" "}
                        Estudiantes
                    </span>
                </div>

                <div style={styles.buttonGroup}>
                    <button
                        style={styles.secondaryButton}
                        onClick={() => setShowStudents(true)}
                    >
                        Ver estudiantes ({enrolledCount})
                    </button>
                    <button
                        onClick={() =>
                            navigate(`/ver-detalle-MateriaH/${code}`)
                        }
                        style={{
                            ...styles.primaryButton,
                            backgroundColor: "#2563eb",
                        }}
                    >
                        Ver detalles
                    </button>
                </div>
            </div>

            <StudentsModal
                show={showStudents}
                onClose={() => setShowStudents(false)}
                title={title}
                turn={turn}
                code={code}
                estudiantes={estudiantes}
                onEstudianteUpdated={onRefetch}
            />

            <QRModal
                show={showQR}
                onClose={() => setShowQR(false)}
                title="Código QR"
                subtitle={`${title} / ${turn}`}
                qrUrl={`${window.location.origin}/inscripcion/${code}`}
            />
        </>
    );
};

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
    title: {
        fontSize: "18px",
        margin: "0 0 5px 0",
        fontWeight: "700",
        color: "white",
        lineHeight: "1.3",
    },
    codeRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "5px",
    },
    statusDot: {
        width: "10px",
        height: "10px",
        borderRadius: "50%",
        flexShrink: 0,
    },
   
    divider: {
        height: "1px",
        background: "rgba(255,255,255,0.1)",
        margin: "8px 0",
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "13px",
        color: "#d1d5db",
    },
    text: {
        color: "#d1d5db",
        fontSize: "13px",
    },
    buttonGroup: {
        display: "flex",
        justifyContent: "space-between",
        gap: "8px",
        marginTop: "10px",
    },
    secondaryButton: {
        flex: 1,
        padding: "5px",
        background: "rgba(255,255,255,0.05)",
        border: "none",
        borderRadius: "8px",
        color: "#9ca3af",
        fontSize: "12px",
        fontWeight: "600",
        cursor: "pointer",
    },
    primaryButton: {
        flex: 1,
        padding: "10px",
        border: "none",
        borderRadius: "8px",
        color: "white",
        fontSize: "12px",
        fontWeight: "600",
        cursor: "pointer",
    },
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
    header: {
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        gap: "10px",
    },
};

export default EnabledCourseCard;
