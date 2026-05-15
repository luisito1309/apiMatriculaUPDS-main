import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Trophy, Medal, Users, ChevronLeft, ArrowRight } from "lucide-react";
import Loader from "../../../components/common/ui/Loader";
import Typography from "../../../components/common/ui/Typography";
//import { getPodioActividad, getResultadosActividad } from "../services/actividadService";

const PodiumActividad = () => {
    const { codigoActividad } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [podio, setPodio] = useState([]);
    const [participantes, setParticipantes] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // 1. Obtener info de la actividad para tener el ID
                const activityInfo = await getActividadByCodigo(codigoActividad);
                
                if (activityInfo?.id) {
                    // 2. Obtener podio oficial (Top 3)
                    const podiumResponse = await getPodioActividad(activityInfo.id);
                    setPodio(podiumResponse.data || []);
                    
                    // 3. Obtener resultados completos (Lista)
                    const resultsResponse = await getResultadosActividad(activityInfo.id);
                    setParticipantes(resultsResponse.data.items || []);
                }
            } catch (error) {
                console.error("Error al cargar podio:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [codigoActividad]);

    if (loading) return <Loader />;

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <button onClick={() => navigate(-1)} style={styles.backBtn}>
                    <ChevronLeft size={20} />
                </button>
                <Typography variant="h4" style={styles.title}>Podio de Resultados</Typography>
            </header>

            <div style={styles.content}>
                {/* SECCIÓN PODIO */}
                <div style={styles.podiumWrapper}>
                    {/* 2DO LUGAR */}
                    <div style={{ ...styles.podiumPlace, height: '180px', order: 1 }}>
                        {podio[1] && (
                            <>
                                <div style={styles.avatarWrapper}>
                                    <div style={{ ...styles.avatar, borderColor: '#94a3b8' }}>
                                        {podio[1].nombreEstudiante.charAt(0)}
                                    </div>
                                    <Medal style={{ ...styles.medalIcon, color: '#94a3b8' }} size={24} />
                                </div>
                                <Typography style={styles.podiumName}>{podio[1].nombreEstudiante}</Typography>
                                <Typography style={styles.podiumScore}>{podio[1].notaFinal} ptos</Typography>
                            </>
                        )}
                        <div style={{ ...styles.podiumBox, backgroundColor: '#475569', height: '100px' }}>
                            <span style={styles.placeNumber}>2</span>
                        </div>
                    </div>

                    {/* 1ER LUGAR */}
                    <div style={{ ...styles.podiumPlace, height: '240px', order: 2 }}>
                        {podio[0] && (
                            <>
                                <div style={styles.avatarWrapper}>
                                    <div style={{ ...styles.avatar, borderColor: '#fbbf24', width: '80px', height: '80px' }}>
                                        {podio[0].nombreEstudiante.charAt(0)}
                                    </div>
                                    <Trophy style={{ ...styles.medalIcon, color: '#fbbf24' }} size={32} />
                                </div>
                                <Typography style={styles.podiumName}>{podio[0].nombreEstudiante}</Typography>
                                <Typography style={styles.podiumScore}>{podio[0].notaFinal} ptos</Typography>
                            </>
                        )}
                        <div style={{ ...styles.podiumBox, backgroundColor: '#b45309', height: '140px' }}>
                            <span style={styles.placeNumber}>1</span>
                        </div>
                    </div>

                    {/* 3ER LUGAR */}
                    <div style={{ ...styles.podiumPlace, height: '150px', order: 3 }}>
                        {podio[2] && (
                            <>
                                <div style={styles.avatarWrapper}>
                                    <div style={{ ...styles.avatar, borderColor: '#b45309' }}>
                                        {podio[2].nombreEstudiante.charAt(0)}
                                    </div>
                                    <Medal style={{ ...styles.medalIcon, color: '#b45309' }} size={24} />
                                </div>
                                <Typography style={styles.podiumName}>{podio[2].nombreEstudiante}</Typography>
                                <Typography style={styles.podiumScore}>{podio[2].notaFinal} ptos</Typography>
                            </>
                        )}
                        <div style={{ ...styles.podiumBox, backgroundColor: '#78350f', height: '80px' }}>
                            <span style={styles.placeNumber}>3</span>
                        </div>
                    </div>
                </div>

                {/* LISTA COMPLETA */}
                <div style={styles.listWrapper}>
                    <Typography variant="h6" style={styles.listTitle}>
                        <Users size={20} style={{ marginRight: '8px' }} />
                        Ranking Completo
                    </Typography>
                    <div style={styles.list}>
                        {participantes.map((p, idx) => (
                            <div key={p.id} style={styles.listItem}>
                                <div style={styles.itemLeft}>
                                    <span style={styles.rankNumber}>{idx + 1}</span>
                                    <div style={styles.itemAvatar}>{p.nombreEstudiante.charAt(0)}</div>
                                    <span style={styles.itemName}>{p.nombreEstudiante}</span>
                                </div>
                                <div style={styles.itemRight}>
                                    <span style={styles.itemScore}>{p.notaFinal} ptos</span>
                                    <span style={styles.itemTime}>{p.tiempoEmpleado || '00:00'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <footer style={styles.footer}>
                <button
                    onClick={() => navigate(`/detalle-Actividad/${codigoActividad}`)}
                    style={styles.finishBtn}
                >
                    VOLVER AL DETALLE
                    <ArrowRight size={20} style={{ marginLeft: '8px' }} />
                </button>
            </footer>
        </div>
    );
};

const styles = {
    container: {
        minHeight: "100vh",
        backgroundColor: "#0f172a",
        color: "white", 
        padding: "40px"
    },
    header: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "40px"
    },
    backBtn: {
        background: "rgba(255,255,255,0.05)",
        border: "none",
        color: "white",
        padding: "10px",
        borderRadius: "12px",
        cursor: "pointer"
    },
    title: { margin: 0, fontWeight: "800" },
    content: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "60px",
        maxWidth: "1200px",
        margin: "0 auto"
    },
    podiumWrapper: {
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: "10px",
        paddingTop: "60px"
    },
    podiumPlace: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "140px"
    },
    avatarWrapper: {
        position: "relative",
        marginBottom: "15px"
    },
    avatar: {
        width: "60px",
        height: "60px",
        borderRadius: "50%",
        border: "4px solid",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
        fontWeight: "800",
        backgroundColor: "rgba(255,255,255,0.1)"
    },
    medalIcon: {
        position: "absolute",
        bottom: "-10px",
        right: "-10px",
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))"
    },
    podiumName: { fontWeight: "700", textAlign: "center", marginBottom: "4px" },
    podiumScore: { color: "#60a5fa", fontSize: "14px", fontWeight: "600" },
    podiumBox: {
        width: "100%",
        borderTopLeftRadius: "12px",
        borderTopRightRadius: "12px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        boxShadow: "0 -10px 20px -5px rgba(0,0,0,0.5)"
    },
    placeNumber: { fontSize: "40px", fontWeight: "900", color: "rgba(255,255,255,0.2)" },
    listWrapper: {
        backgroundColor: "rgba(30, 41, 59, 0.5)",
        borderRadius: "24px",
        padding: "30px",
        border: "1px solid rgba(255,255,255,0.05)"
    },
    listTitle: { display: "flex", alignItems: "center", marginBottom: "25px", color: "#93c5fd" },
    list: { display: "flex", flexDirection: "column", gap: "12px" },
    listItem: {
        background: "rgba(15, 23, 42, 0.4)",
        padding: "16px",
        borderRadius: "16px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        border: "1px solid rgba(255,255,255,0.03)"
    },
    itemLeft: { display: "flex", alignItems: "center", gap: "15px" },
    rankNumber: { width: "24px", fontWeight: "800", color: "#64748b" },
    itemAvatar: {
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        backgroundColor: "rgba(59, 130, 246, 0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "16px",
        fontWeight: "700"
    },
    itemName: { fontWeight: "600" },
    itemRight: { textAlign: "right", display: "flex", flexDirection: "column" },
    itemScore: { fontWeight: "800", color: "#4ade80" },
    itemTime: { fontSize: "12px", color: "#64748b" },
    footer: {
        marginTop: "60px",
        display: "flex",
        justifyContent: "center"
    },
    finishBtn: {
        backgroundColor: "#2563eb",
        color: "white",
        border: "none",
        padding: "16px 40px",
        borderRadius: "16px",
        fontSize: "18px",
        fontWeight: "700",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        boxShadow: "0 10px 25px -5px rgba(37, 99, 235, 0.5)"
    }
};

export default PodiumActividad;
