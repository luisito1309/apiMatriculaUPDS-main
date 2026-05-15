import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
    ChevronRight, 
    Trophy, 
    Users, 
    Target, 
    Clock, 
    ChevronLeft,
    CheckCircle2,
    XCircle,
    BarChart3,
    PieChart
} from "lucide-react";
import Loader from "../../../../components/common/ui/Loader";
import Typography from "../../../../components/common/ui/Typography";
//import { getActividadByCodigo, finalizarActividadAPI } from "../../services/actividadService";
import { createEcho } from "../../../../service/echo";

/**
 * Componente Ranking (Dashboard Docente)
 * Panel de control para quizzes en modo ranking con estadísticas en tiempo real.
 */
const Ranking = () => {
    const { codigoActividad } = useParams();
    const navigate = useNavigate();
    
    // --- ESTADOS ---
    const [actividad, setActividad] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [stats, setStats] = useState({
        correctas: 0,
        incorrectas: 0,
        participantes: 0,
        totalEsperados: 0,
        distribucionOpciones: {} // { 'A': 5, 'B': 10, ... }
    });
    
    // --- WEBSOCKETS (ECHO) ---
    useEffect(() => {
        if (!actividad) return;
        
        const token = localStorage.getItem("token");
        const echo = createEcho(token);
        
        // Canal de la actividad para recibir respuestas en tiempo real
        const channel = echo.private(`actividad.docente.${actividad.id}`)
            .listen('.respuesta.recibida', (data) => {
                // Actualizar estadísticas basadas en la respuesta recibida
                updateStats(data);
            });
            
        return () => {
            echo.leave(`actividad.docente.${actividad.id}`);
        };
    }, [actividad]);

    // --- CARGA INICIAL ---
    useEffect(() => {
        const fetchActividad = async () => {
            try {
                setLoading(true);
                const response = await getActividadByCodigo(codigoActividad);
                setActividad(response);
                
                // Calcular tiempo restante basado en la fechaHoraFin del servidor
                if (response.fechaHoraFin) {
                    const fin = new Date(response.fechaHoraFin).getTime();
                    const ahora = new Date().getTime();
                    const restante = Math.max(0, Math.floor((fin - ahora) / 1000));
                    setTimeLeft(restante);
                } else {
                    // Fallback si no hay fechaHoraFin (p.ej. no se inició correctamente)
                    setTimeLeft((response.tiempoMinutos || 1) * 60); 
                }
                
                setStats(prev => ({ ...prev, totalEsperados: response.total_participantes || 0 }));
                
            } catch (error) {
                console.error("Error al cargar actividad:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchActividad();
    }, [codigoActividad]);

    // --- TEMPORIZADOR ---
    useEffect(() => {
        if (timeLeft <= 0) return;
        
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        
        return () => clearInterval(timer);
    }, [timeLeft]);

    // --- LÓGICA DE ACTUALIZACIÓN ---
    const updateStats = (data) => {
        // Aquí se procesaría la data del WebSocket
        setStats(prev => ({
            ...prev,
            participantes: prev.participantes + 1,
            correctas: data.esCorrecta ? prev.correctas + 1 : prev.correctas,
            incorrectas: !data.esCorrecta ? prev.incorrectas + 1 : prev.incorrectas,
            distribucionOpciones: {
                ...prev.distribucionOpciones,
                [data.opcion]: (prev.distribucionOpciones[data.opcion] || 0) + 1
            }
        }));
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < (actividad?.preguntas?.length || 1) - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            // No reiniciamos el tiempo, sigue siendo el global
        } else {
            // Finalizar actividad
            console.log("Actividad Finalizada");
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const handleFinalizar = async () => {
        try {
            await finalizarActividadAPI(codigoActividad);
            navigate(`/detalle-Actividad/${codigoActividad}`);
        } catch (error) {
            console.error("Error al finalizar actividad:", error);
        }
    };

    const handleViewRanking = () => {
        navigate(`/podium-actividad/${codigoActividad}`);
    };

    if (loading) return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (!actividad) return <div className="text-white p-10">Actividad no encontrada</div>;

    const currentQuestion = actividad.preguntas?.[currentQuestionIndex] || {
        enunciado: "Cargando pregunta...",
        tipoPregunta: "opcion_multiple",
        opciones: []
    };

    const isLastQuestion = currentQuestionIndex === (actividad.preguntas?.length || 1) - 1;

    // --- RENDER HELPERS ---
    const calculateProgress = () => {
        if (stats.totalEsperados === 0) return 0;
        return (stats.participantes / stats.totalEsperados) * 100;
    };

    const getDonutStyle = () => {
        const total = stats.correctas + stats.incorrectas || 1;
        const correctPercent = (stats.correctas / total) * 100;
        return {
            background: `conic-gradient(#4ade80 ${correctPercent}%, #ef4444 ${correctPercent}% 100%)`
        };
    };

    return (
        <div style={styles.container}>
            {/* CABECERA */}
            <header style={styles.header}>
                <div style={styles.headerLeft}>
                    <button onClick={() => navigate(-1)} style={styles.backBtn}>
                        <ChevronLeft size={20} />
                    </button>
                    <div>
                        <Typography variant="h4" style={styles.activityTitle}>
                            {actividad.nombreActividad}
                        </Typography>
                        <span style={styles.statusBadge}>En curso</span>
                    </div>
                </div>
                <div style={styles.headerRight}>
                    <div style={styles.userBadge}>
                        <Users size={18} />
                        <span>{stats.participantes} / {stats.totalEsperados} jugadores</span>
                    </div>
                </div>
            </header>

            <div style={styles.mainGrid}>
                {/* PANEL IZQUIERDO: PREGUNTA */}
                <section style={styles.panelLeft}>
                    <div style={styles.panelHeader}>
                        <span style={styles.questionCounter}>
                            Pregunta {currentQuestionIndex + 1} / {actividad.preguntas?.length || 10}
                        </span>
                    </div>
                    
                    <div style={styles.questionContent}>
                        <Typography style={styles.questionText}>
                            {currentQuestion.enunciado}
                        </Typography>

                        <div style={styles.optionsList}>
                            {(currentQuestion.tipoPregunta === 'opcion_multiple' || currentQuestion.tipoPregunta === 'verdadero_falso') && (
                                <div style={styles.optionsGrid}>
                                    {currentQuestion.opciones?.map((opcion, idx) => (
                                        <div key={opcion.id || idx} style={styles.optionItem}>
                                            <span style={styles.optionLabel}>
                                                {currentQuestion.tipoPregunta === 'opcion_multiple' 
                                                    ? chr(65 + idx) 
                                                    : (opcion.textoOpcion.startsWith('V') ? 'V' : 'F')}
                                            </span>
                                            <span style={styles.optionText}>
                                                {opcion.textoOpcion}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {(currentQuestion.tipoPregunta === 'abierta' || currentQuestion.tipoPregunta === 'agregada') && (
                                <div style={styles.emptyStateContainer}>
                                    <Typography style={styles.emptyStateText}>
                                        Esperando respuestas de los estudiantes...
                                    </Typography>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* PANEL CENTRAL: ESTADÍSTICAS */}
                <section style={styles.panelCenter}>
                    <Typography variant="h6" style={styles.panelTitle}>
                        <BarChart3 size={20} style={{ marginRight: '8px' }} />
                        Estadísticas en Tiempo Real
                    </Typography>

                    <div style={styles.statsGrid}>
                        {/* WIDGET 1: DONA (ACIERTOS) */}
                        <div style={styles.statWidget}>
                            <div style={styles.widgetHeader}>
                                <PieChart size={16} />
                                <span>Tasa de aciertos</span>
                            </div>
                            <div style={styles.donutContainer}>
                                <div style={{ ...styles.donut, ...getDonutStyle() }}>
                                    <div style={styles.donutHole}>
                                        <span style={styles.donutValue}>
                                            {stats.participantes > 0 
                                                ? Math.round((stats.correctas / (stats.correctas + stats.incorrectas || 1)) * 100) 
                                                : 0}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={styles.statLegend}>
                                <div style={styles.legendItem}>
                                    <span style={{ ...styles.dot, backgroundColor: '#4ade80' }}></span>
                                    <span>Correctas: {stats.correctas}</span>
                                </div>
                                <div style={styles.legendItem}>
                                    <span style={{ ...styles.dot, backgroundColor: '#ef4444' }}></span>
                                    <span>Incorrectas: {stats.incorrectas}</span>
                                </div>
                            </div>
                        </div>

                        {/* WIDGET 2: PROGRESS (PARTICIPACIÓN) */}
                        <div style={styles.statWidget}>
                            <div style={styles.widgetHeader}>
                                <Users size={16} />
                                <span>Participación</span>
                            </div>
                            <div style={styles.progressContainer}>
                                <div style={styles.progressBarWrapper}>
                                    <div 
                                        style={{ 
                                            ...styles.progressBar, 
                                            width: `${calculateProgress()}%` 
                                        }} 
                                    />
                                </div>
                                <div style={styles.progressLabels}>
                                    <span>Respondieron: {stats.participantes}</span>
                                    <span>Pendientes: {Math.max(0, stats.totalEsperados - stats.participantes)}</span>
                                </div>
                            </div>
                        </div>

                        {/* WIDGET 3: BARRAS HORIZONTALES (OPCIONES) */}
                        <div style={styles.statWidget}>
                            <div style={styles.widgetHeader}>
                                <Target size={16} />
                                <span>Análisis de opciones</span>
                            </div>
                            <div style={styles.horizontalBars}>
                                {currentQuestion.tipoPregunta === 'opcion_multiple' && ['A', 'B', 'C', 'D'].map(label => (
                                    <div key={label} style={styles.hBarRow}>
                                        <span style={styles.hBarLabel}>{label}</span>
                                        <div style={styles.hBarTrack}>
                                            <div 
                                                style={{ 
                                                    ...styles.hBarFill, 
                                                    width: `${(stats.distribucionOpciones[label] || 0) / (stats.participantes || 1) * 100}%` 
                                                }} 
                                            />
                                        </div>
                                        <span style={styles.hBarCount}>{stats.distribucionOpciones[label] || 0}</span>
                                    </div>
                                ))}

                                {currentQuestion.tipoPregunta === 'verdadero_falso' && ['V', 'F'].map(label => (
                                    <div key={label} style={styles.hBarRow}>
                                        <span style={styles.hBarLabel}>{label}</span>
                                        <div style={styles.hBarTrack}>
                                            <div 
                                                style={{ 
                                                    ...styles.hBarFill, 
                                                    width: `${(stats.distribucionOpciones[label] || 0) / (stats.participantes || 1) * 100}%` 
                                                }} 
                                            />
                                        </div>
                                        <span style={styles.hBarCount}>{stats.distribucionOpciones[label] || 0}</span>
                                    </div>
                                ))}

                                {(currentQuestion.tipoPregunta === 'abierta' || currentQuestion.tipoPregunta === 'agregada') && (
                                    <div style={styles.tagCloud}>
                                        {/* Mock de respuestas abiertas agrupadas */}
                                        {Object.entries(stats.distribucionOpciones).map(([text, count]) => (
                                            <div key={text} style={styles.tag}>
                                                {text} <span style={styles.tagCount}>{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* PANEL DERECHO: TEMPORIZADOR */}
                <section style={styles.panelRight}>
                    <div style={styles.timerWrapper}>
                        <div style={styles.circularTimer}>
                            <svg viewBox="0 0 100 100" style={styles.svgTimer}>
                                <circle cx="50" cy="50" r="45" style={styles.timerTrack} />
                                <circle 
                                    cx="50" cy="50" r="45" 
                                    style={{ 
                                        ...styles.timerProgress, 
                                        strokeDashoffset: (283 - (283 * timeLeft) / ((actividad?.tiempoMinutos || 1) * 60)) 
                                    }} 
                                />
                            </svg>
                            <div style={styles.timerValue}>
                                <Clock size={24} style={styles.timerIcon} />
                                <span style={styles.timerSeconds}>{timeLeft}s</span>
                            </div>
                        </div>
                        <Typography style={styles.timerLabel}>Tiempo restante</Typography>
                    </div>
                </section>
            </div>

            {/* BOTONES INFERIORES */}
            <footer style={styles.footer}>
                <div style={styles.footerButtons}>
                    {currentQuestionIndex > 0 && (
                        <button 
                            onClick={handlePreviousQuestion} 
                            style={styles.btnRanking}
                        >
                            <ChevronLeft size={20} style={{ marginRight: '8px' }} />
                            ANTERIOR
                        </button>
                    )}

                    <button 
                        onClick={isLastQuestion ? handleFinalizar : handleNextQuestion} 
                        style={isLastQuestion ? styles.btnFinish : styles.btnNext}
                    >
                        {isLastQuestion ? 'FINALIZAR' : 'SIGUIENTE PREGUNTA'}
                        {!isLastQuestion && <ChevronRight size={20} />}
                    </button>
                    
                    <button onClick={handleViewRanking} style={styles.btnRanking}>
                        <Trophy size={18} style={{ marginRight: '8px' }} />
                        VER RANKING
                    </button>
                </div>
            </footer>

            {/* ESTILOS DE ANIMACIÓN */}
            <style>{animations}</style>
        </div>
    );
};

// --- ESTILOS (SASS-IN-JS) ---
const styles = {
    container: {
        minHeight: "100vh",
        backgroundColor: "#0f172a", // Un azul muy oscuro premium
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column", 
    },
    header: {
        background: "rgba(30, 41, 59, 0.7)",
        backdropFilter: "blur(12px)",
        padding: "16px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
    },
    headerLeft: { display: "flex", alignItems: "center", gap: "16px" },
    backBtn: {
        backgroundColor: "rgba(255,255,255,0.05)",
        border: "none",
        color: "white",
        padding: "8px",
        borderRadius: "10px",
        cursor: "pointer",
        transition: "all 0.2s ease"
    },
    activityTitle: { margin: 0, fontWeight: "700", color: "#60a5fa" },
    statusBadge: {
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        color: "#4ade80",
        padding: "2px 8px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "600",
        border: "1px solid rgba(34, 197, 94, 0.2)"
    },
    headerRight: { display: "flex", gap: "16px" },
    userBadge: {
        background: "rgba(59, 130, 246, 0.1)",
        border: "1px solid rgba(59, 130, 246, 0.2)",
        padding: "8px 16px",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "14px",
        color: "#93c5fd"
    },
    mainGrid: {
        flex: 1,
        display: "grid",
        gridTemplateColumns: "1.2fr 1.5fr 0.8fr",
        gap: "24px",
        padding: "32px",
        overflow: "hidden"
    },
    panelLeft: {
        background: "rgba(30, 41, 59, 0.5)",
        borderRadius: "24px",
        border: "1px solid rgba(255, 255, 255, 0.05)",
        padding: "32px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        boxShadow: "0 10px 40px -10px rgba(0,0,0,0.5)"
    },
    panelHeader: { marginBottom: "10px" },
    questionCounter: {
        color: "#94a3b8",
        fontSize: "14px",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: "1px"
    },
    questionText: {
        fontSize: "24px",
        lineHeight: "1.4",
        fontWeight: "600",
        color: "#f1f5f9"
    },
    optionsList: { marginTop: "20px" },
    optionsGrid: { display: "flex", flexDirection: "column", gap: "12px" },
    optionItem: {
        background: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "16px",
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        transition: "all 0.3s ease"
    },
    optionLabel: {
        background: "#3b82f6",
        color: "white",
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "800",
        fontSize: "18px"
    },
    optionText: { fontSize: "18px", color: "#cbd5e1" },
    panelCenter: {
        background: "rgba(30, 41, 59, 0.5)",
        borderRadius: "24px",
        border: "1px solid rgba(255, 255, 255, 0.05)",
        padding: "32px",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        boxShadow: "0 10px 40px -10px rgba(0,0,0,0.5)"
    },
    panelTitle: {
        display: "flex",
        alignItems: "center",
        margin: 0,
        color: "#f8fafc",
        fontWeight: "700"
    },
    statsGrid: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: "20px"
    },
    statWidget: {
        background: "rgba(15, 23, 42, 0.4)",
        borderRadius: "20px",
        padding: "20px",
        border: "1px solid rgba(255, 255, 255, 0.03)",
        display: "flex",
        flexDirection: "column",
        gap: "16px"
    },
    widgetHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "13px",
        fontWeight: "600",
        color: "#94a3b8",
        textTransform: "uppercase"
    },
    donutContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100px"
    },
    donut: {
        width: "100px",
        height: "100px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 0 20px rgba(0,0,0,0.3)"
    },
    donutHole: {
        width: "70px",
        height: "70px",
        backgroundColor: "#1e293b",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    },
    donutValue: { fontSize: "20px", fontWeight: "800", color: "white" },
    statLegend: {
        display: "flex",
        justifyContent: "space-around",
        gap: "10px"
    },
    legendItem: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        color: "#94a3b8"
    },
    dot: { width: "8px", height: "8px", borderRadius: "50%" },
    progressContainer: { display: "flex", flexDirection: "column", gap: "10px" },
    progressBarWrapper: {
        background: "rgba(255, 255, 255, 0.05)",
        height: "12px",
        borderRadius: "10px",
        overflow: "hidden"
    },
    progressBar: {
        height: "100%",
        background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
        borderRadius: "10px",
        transition: "width 0.5s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    progressLabels: {
        display: "flex",
        justifyContent: "space-between",
        fontSize: "12px",
        color: "#64748b"
    },
    horizontalBars: { display: "flex", flexDirection: "column", gap: "10px" },
    hBarRow: { display: "flex", alignItems: "center", gap: "12px" },
    hBarLabel: { width: "16px", fontSize: "12px", fontWeight: "800", color: "#3b82f6" },
    hBarTrack: {
        flex: 1,
        background: "rgba(255, 255, 255, 0.05)",
        height: "8px",
        borderRadius: "4px",
        overflow: "hidden"
    },
    hBarFill: {
        height: "100%",
        backgroundColor: "#3b82f6",
        borderRadius: "4px",
        transition: "width 0.5s ease"
    },
    hBarCount: { width: "24px", fontSize: "12px", textAlign: "right", color: "#94a3b8" },
    panelRight: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center"
    },
    timerWrapper: {
        textAlign: "center"
    },
    circularTimer: {
        position: "relative",
        width: "220px",
        height: "220px"
    },
    svgTimer: { transform: "rotate(-90deg)" },
    timerTrack: {
        fill: "none",
        stroke: "rgba(255, 255, 255, 0.05)",
        strokeWidth: "6"
    },
    timerProgress: {
        fill: "none",
        stroke: "#3b82f6",
        strokeWidth: "6",
        strokeLinecap: "round",
        strokeDasharray: "283",
        transition: "stroke-dashoffset 1s linear"
    },
    timerValue: {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
    },
    timerIcon: { color: "#60a5fa", marginBottom: "4px" },
    timerSeconds: { fontSize: "48px", fontWeight: "800", color: "white" },
    timerLabel: {
        marginTop: "20px",
        color: "#94a3b8",
        fontSize: "16px",
        fontWeight: "500"
    },
    footer: {
        padding: "32px",
        borderTop: "1px solid rgba(255, 255, 255, 0.05)",
        background: "rgba(15, 23, 42, 0.6)"
    },
    footerButtons: {
        display: "flex",
        justifyContent: "center",
        gap: "24px",
        maxWidth: "800px",
        margin: "0 auto"
    },
    btnNext: {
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
        gap: "12px",
        boxShadow: "0 10px 25px -5px rgba(37, 99, 235, 0.5)",
        transition: "all 0.3s ease"
    },
    btnFinish: {
        backgroundColor: "#16a34a",
        color: "white",
        border: "none",
        padding: "16px 40px",
        borderRadius: "16px",
        fontSize: "18px",
        fontWeight: "700",
        cursor: "pointer",
        boxShadow: "0 10px 25px -5px rgba(22, 163, 74, 0.5)",
        transition: "all 0.3s ease"
    },
    btnRanking: {
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        color: "white",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        padding: "16px 40px",
        borderRadius: "16px",
        fontSize: "18px",
        fontWeight: "700",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        transition: "all 0.3s ease"
    },
    emptyStateContainer: {
        padding: "40px",
        textAlign: "center",
        border: "2px dashed rgba(255,255,255,0.05)",
        borderRadius: "16px"
    },
    emptyStateText: { color: "#64748b" },
    tagCloud: {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px"
    },
    tag: {
        background: "rgba(59, 130, 246, 0.1)",
        color: "#93c5fd",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "14px",
        border: "1px solid rgba(59, 130, 246, 0.2)"
    },
    tagCount: { fontWeight: "800", marginLeft: "4px", color: "white" }
};

const animations = `
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}
`;

const chr = (n) => String.fromCharCode(n);

export default Ranking;
