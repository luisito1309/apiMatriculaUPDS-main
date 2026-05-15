import React from "react";
import { User, Trophy, Medal, Award } from "lucide-react";
import { useDevice } from "../../../hooks/useDevice";

const PodioTop3 = ({ data }) => {
    const { isMobile } = useDevice();

    if (!data || data.length === 0) return null;

    // Reordenar visualmente: Plata (2), Oro (1), Bronce (3)
    const podiumOrder = [...data]
        .sort((a, b) => a.posicion - b.posicion)
        .map((_, i, arr) => {
            // Reordenar visual: [2,1,3]
            if (i === 0) return arr[1]; // plata
            if (i === 1) return arr[0]; // oro
            if (i === 2) return arr[2]; // bronce
        })
        .filter(Boolean);
    const getPodiumSettings = (posicion) => {
        switch (posicion) {
            case 1:
                return {
                    color: "#FACC15",
                    baseHeight: isMobile ? "120px" : "160px",
                    icon: <Trophy size={isMobile ? 30 : 40} color="#FACC15" />,
                    gradient: "linear-gradient(180deg, #facc15 0%, #a16207 100%)",
                    order: 2,
                    label: "1"
                };
            case 2:
                return {
                    color: "#CBD5E1",
                    baseHeight: isMobile ? "90px" : "120px",
                    icon: <Medal size={isMobile ? 25 : 35} color="#CBD5E1" />,
                    gradient: "linear-gradient(180deg, #cbd5e1 0%, #475569 100%)",
                    order: 1,
                    label: "2"
                };
            case 3:
                return {
                    color: "#D97706",
                    baseHeight: isMobile ? "60px" : "80px",
                    icon: <Award size={isMobile ? 25 : 35} color="#D97706" />,
                    gradient: "linear-gradient(180deg, #d97706 0%, #78350f 100%)",
                    order: 3,
                    label: "3"
                };
            default:
                return {};
        }
    };

    return (
        <div style={styles.container}>
            <div
                style={{
                    ...styles.podiumWrapper,
                    flexDirection: "row", // Siempre fila
                    alignItems: "flex-end", // Siempre alinear al fondo del podio
                }}
            >
                {podiumOrder.map((estudiante) => {
                    const config = getPodiumSettings(estudiante.posicion);
                    return (
                        <div
                            key={estudiante.actividadEstudianteId}
                            style={{
                                ...styles.competitorContainer,
                                order: config.order, // control visual del podio
                                width: isMobile ? "120px" : "180px", // solo tamaño cambia
                            }}
                        >
                            <div style={styles.avatarSection}>
                                <div
                                    style={{
                                        ...styles.avatarCircle,
                                        borderColor: config.color,
                                        width: isMobile ? "60px" : "80px",
                                        height: isMobile ? "60px" : "80px",
                                    }}
                                >
                                    <User size={isMobile ? 30 : 50} color="#fff" />
                                    <div style={styles.floatingBadge}>{config.icon}</div>
                                </div>
                                <span
                                    style={{
                                        ...styles.userName,
                                        fontSize: isMobile ? "12px" : "14px",
                                    }}
                                >
                                    {estudiante.nombreEstudiante || estudiante.usuarioEstudiante}
                                </span>
                                <span
                                    style={{
                                        ...styles.pointsText,
                                        fontSize: isMobile ? "10px" : "12px",
                                    }}
                                >
                                    {Math.round(estudiante.totalPuntaje)} - {estudiante.tiempoTotal || '00:00'}
                                </span>
                            </div>

                            <div
                                style={{
                                    ...styles.podiumBase,
                                    height: config.baseHeight,
                                    background: config.gradient,
                                }}
                            >
                                <span
                                    style={{
                                        ...styles.bigNumber,
                                        fontSize: isMobile ? "36px" : "48px",
                                    }}
                                >
                                    {config.label}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const styles = {
    container: {
        width: "100%",
        display: "flex",
        justifyContent: "center",
        paddingTop: "0px",
     },
    podiumWrapper: {
        display: "flex",
        gap: "10px",
        width: "95%",
        maxWidth: "700px",
        justifyContent: "center",
    },
    competitorContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        flex: 1,
    },
    avatarSection: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginBottom: "15px",
        textAlign: "center",
    },
    avatarCircle: {
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        backgroundColor: "#1e293b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "3px solid",
        position: "relative",
        boxShadow: "0 0 20px rgba(0,0,0,0.5)",
    },
    floatingBadge: {
        position: "absolute",
        top: "-10px",
        right: "-10px",
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))",
    },
    userName: {
        marginTop: "10px",
        color: "#f8fafc",
        fontWeight: "bold",
        fontSize: "14px",
        maxWidth: "140px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    pointsText: {
        color: "#94a3b8",
        fontSize: "12px",
        fontWeight: "bold",
    },
    podiumBase: {
        width: "100%",
        borderRadius: "12px 12px 4px 4px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "15px",
        boxShadow: "inset 0 2px 10px rgba(255,255,255,0.2), 0 10px 15px rgba(0,0,0,0.3)",
    },
    bigNumber: {
        fontSize: "48px",
        fontWeight: "900",
        color: "rgba(255,255,255,0.3)",
        userSelect: "none",
    }
};

export default PodioTop3;