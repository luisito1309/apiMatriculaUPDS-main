import { BookOpen, Clock, Crown, Puzzle, RotateCcw, Users } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Loader from "../../../components/common/ui/Loader";
import { createEcho } from "../../../service/echo";
import { useCrearEquipos } from "../../Equipo/hooks/useCrearEquipos";
import { useEquipoByAcitividad } from "../../Equipo/hooks/useEquipoByAcitividad";
import { useEntrarSalaActividad } from "../hooks/useEntrarSalaActividad";
import { getActividadPorCodigo, iniciarActividad } from "../services/actividad.service";

import ToastAlert, { notifyError, notifySuccess } from "../../../components/common/other/ToastAlert"; // 👈 NUEVO
import { iniciarSalaRanking } from "../../QuizRanking/services/quizRanking.service";
const EntrarSalaActividad = () => {
    const { codigoActividad } = useParams();
    const navigate = useNavigate();
    const [gruposYaCreados, setGruposYaCreados] = useState(false);
    const [actividad, setActividad] = useState(null);
    const [entradaSala, setEntradaSala] = useState(null);
    const [loadingActividad, setLoadingActividad] = useState(true);

    const [students, setStudents] = useState([]);
    const [bubbles, setBubbles] = useState([]);
    const [viewMode, setViewMode] = useState("mostrarTodo");

    const [equiposCreados, setEquiposCreados] = useState(null); // 👈 NUEVO

    const { entrarSala, loading: loadingEntrada, error: errorEntrada } =
        useEntrarSalaActividad();

    const { crearEquipos, loading: loadingEquipos, error: errorEquipos } = useCrearEquipos();
    const {
        equipos: equiposExistentes,
        totalEquipos,
        loading: loadingEquiposExistentes,
    } = useEquipoByAcitividad(codigoActividad);
    const handleIniciarGrupal = async () => {
        try {
            await iniciarActividad(codigoActividad);
            // El docente se queda — el evento websocket lleva a los líderes
            notifySuccess("✅ ¡Quiz grupal iniciado!");
        } catch (err) {
            notifyError("❌ Error al iniciar el quiz");
        }
    };
    useEffect(() => {
        if (!loadingEquiposExistentes && totalEquipos > 0) {
            setEquiposCreados({
                totalEstudiantes: null, // no viene en este endpoint
                cantidadEquipos: totalEquipos,
                equipos: equiposExistentes,
            });
        }
    }, [loadingEquiposExistentes, totalEquipos]);
    const yaExistenEquipos = totalEquipos > 0 || gruposYaCreados;

    const token = localStorage.getItem("token");
    const echo = createEcho(token);

    // 👇 NUEVO handler
    const handleHacerGrupo = async () => {
        try {
            const data = await crearEquipos(codigoActividad);
            setEquiposCreados(data);
            setGruposYaCreados(true); // ✅
            notifySuccess("✅ ¡Grupos creados exitosamente!");
        } catch (err) {
            notifyError("❌ Error al crear los grupos");
        }
    };

    const spawnBubble = (name) => {
        const id = Date.now();
        setBubbles((prev) => [...prev, { id, name }]);
        setTimeout(() => {
            setBubbles((prev) => prev.filter((b) => b.id !== id));
        }, 2000);
    };

    useEffect(() => {
        const fetchActividad = async () => {
            try {
                setLoadingActividad(true);
                const result = await getActividadPorCodigo(codigoActividad);
                setActividad(result);
            } catch (err) {
                console.error("Error al cargar actividad:", err);
            } finally {
                setLoadingActividad(false);
            }
        };
        fetchActividad();
    }, [codigoActividad]);

    useEffect(() => {
        const init = async () => {
            try {
                const resultado = await entrarSala(codigoActividad);
                setEntradaSala(resultado);
                if (resultado.accion === "iniciar_quiz") {
                    if (resultado.tipo === "ranking") {
                        navigate(`/ranking-actividad/${codigoActividad}`);
                    } else if (resultado.tipo === "grupal") {
                        navigate(`/grupal-actividad/${codigoActividad}`);
                    }
                }
            } catch (err) {
                console.error("Error al entrar a sala:", err);
            }
        };
        init();
    }, [codigoActividad]);

    useEffect(() => {
        if (!entradaSala?.idActividad) return;

        const channelName = `actividad.${entradaSala.idActividad}`;

        echo.join(channelName)
            .here((users) => {
                const estudiantes = users.filter((u) => u.rol === "Estudiante");
                setStudents(estudiantes);
            })
            .joining((user) => {
                if (user.rol === "Estudiante") {
                    setStudents((prev) => {
                        const exists = prev.some((u) => u.id === user.id);
                        if (exists) return prev;
                        return [...prev, user];
                    });
                    spawnBubble(user.usuario);
                }
            })
            .leaving((user) => {
                if (user.rol === "Estudiante") {
                    setStudents((prev) => prev.filter((u) => u.id !== user.id));
                }
            })
            .error((error) => console.error("Echo presence error:", error));

        return () => echo.leave(channelName);
    }, [entradaSala?.idActividad]);

    const qrUrl = `${window.location.origin}/join/${codigoActividad}`;

    if (loadingActividad || loadingEntrada)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;

    if (errorEntrada)
        return <div style={{ color: "red", padding: 20 }}>{errorEntrada}</div>;

    if (!actividad)
        return <div style={{ color: "white", padding: 20 }}>Actividad no encontrada</div>;

    return (
        <main style={styles.mainWrapper}>
            {/* 👇 Toast container global */}
            <ToastAlert />

            <div style={styles.splitLayout}>
                {/* LEFT */}
                <section style={styles.leftPanel}>
                    <div style={styles.radioContainer}>
                        <label style={styles.radioLabel}>
                            <input
                                type="radio"
                                checked={viewMode === "mostrarTodo"}
                                onChange={() => setViewMode("mostrarTodo")}
                            />
                            Mostrar Todo
                        </label>
                        <label style={styles.radioLabel}>
                            <input
                                type="radio"
                                checked={viewMode === "soloQr"}
                                onChange={() => setViewMode("soloQr")}
                            />
                            Solo QR
                        </label>
                    </div>

                    <h2 style={styles.cardTitle}>
                        {actividad.nombreActividad}
                    </h2>

                    {viewMode === "soloQr" ? (
                        <div style={styles.qrContainer}>
                            <p style={styles.qrText}>ESCANEA PARA INGRESAR</p>
                            <div style={styles.qrWhiteBox}>
                                <QRCodeSVG value={qrUrl} size={300} />
                            </div>
                        </div>
                    ) : (
                        <>
                            <p style={styles.cardDescription}>
                                {actividad.descripcion}
                            </p>
                            <div style={styles.statsGrid}>
                                <InfoRow
                                    icon={<Puzzle size={18} color="#4ade80" />}
                                    label="Tipo"
                                    value={
                                        actividad.tipoActividad
                                            ?.nombreTipoActividad
                                    }
                                />
                                <InfoRow
                                    icon={
                                        <BookOpen size={18} color="#60a5fa" />
                                    }
                                    label="Preguntas"
                                    value={actividad.totalPreguntas}
                                />
                                <InfoRow
                                    icon={
                                        <RotateCcw size={18} color="#818cf8" />
                                    }
                                    label="Intentos"
                                    value={actividad.intentoMaximo}
                                />
                                <InfoRow
                                    icon={<Clock size={18} color="#fbbf24" />}
                                    label="Tiempo"
                                    value={`${actividad.tiempoMinutos} min`}
                                />
                            </div>
                            <div style={styles.qrContainer}>
                                <p style={styles.qrText}>
                                    ESCANEA PARA INGRESAR
                                </p>
                                <div style={styles.qrWhiteBox}>
                                    <QRCodeSVG value={qrUrl} size={300} />
                                </div>
                            </div>
                        </>
                    )}

                    <div style={styles.buttonGroup}>
                        {entradaSala?.tipo === "ranking" && (
                            <button
                                style={styles.btnBlue}
                                onClick={async () => {
                                    try {
                                        await iniciarSalaRanking(
                                            codigoActividad,
                                        );
                                        notifySuccess(
                                            "✅ Quiz Ranking iniciado!",
                                        );
                                        navigate(
                                            `/ranking-actividad/${codigoActividad}`,
                                        ); // ← navega
                                    } catch {
                                        notifyError("❌ Error al iniciar");
                                    }
                                }}
                            >
                                Iniciar Ranking
                            </button>
                        )}

                        {entradaSala?.tipo === "grupal" && (
                            <>
                                <button
                                    style={{
                                        ...styles.btnBlue,
                                        background:
                                            loadingEquipos || yaExistenEquipos
                                                ? "#059669"
                                                : "#10b981",
                                        marginBottom: 10,
                                        opacity:
                                            loadingEquipos || yaExistenEquipos
                                                ? 0.5
                                                : 1,
                                        cursor:
                                            loadingEquipos || yaExistenEquipos
                                                ? "not-allowed"
                                                : "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                    onClick={handleHacerGrupo}
                                    disabled={
                                        loadingEquipos || yaExistenEquipos
                                    } // 👈
                                >
                                    <Users
                                        size={18}
                                        style={{ marginRight: 6 }}
                                    />
                                    {loadingEquipos
                                        ? "Creando..."
                                        : yaExistenEquipos
                                          ? "Grupos ya creados ✓" // 👈 texto indicativo
                                          : "Hacer Grupo"}
                                </button>

                                <button
                                    style={styles.btnBlue}
                                    onClick={handleIniciarGrupal}
                                >
                                    Iniciar Quiz Grupal
                                </button>
                            </>
                        )}
                    </div>
                </section>

                {/* RIGHT */}
                <section style={styles.rightPanel}>
                    {loadingEquiposExistentes ? (
                        // Mini loader que no bloquea el Echo
                        <div
                            style={{
                                color: "#94a3b8",
                                textAlign: "center",
                                paddingTop: 40,
                            }}
                        >
                            Cargando...
                        </div>
                    ) : equiposCreados ? (
                        <EquiposPanel equiposData={equiposCreados} />
                    ) : (
                        <>
                            <h3 style={styles.lobbyTitle}>
                                SALA DE ESPERA: ({students.length})
                            </h3>
                            <div style={styles.usersGrid}>
                                {students.length === 0 && (
                                    <div style={styles.emptyMessage}>
                                        Esperando jugadores...
                                    </div>
                                )}
                                {students.map((user) => (
                                    <div key={user.id} style={styles.userCard}>
                                        <div
                                            style={{
                                                ...styles.avatar,
                                                background: getAvatarColor(
                                                    user.usuario,
                                                ),
                                            }}
                                        >
                                            {user.usuario?.charAt(0)}
                                        </div>
                                        <div style={styles.userName}>
                                            {user.usuario}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>
            </div>

            {/* Bubbles */}
            <div style={styles.bubblesContainer}>
                {bubbles.map((b) => (
                    <div key={b.id} style={styles.bubble}>
                        🎉 {b.name} entró
                    </div>
                ))}
            </div>

            <style>{animationStyles}</style>
        </main>
    );
};

// =========================
// 👇 NUEVO: Panel de Equipos
// =========================
const EquiposPanel = ({ equiposData }) => {
    return (
        <div>
            {/* Header con resumen */}
            <div style={equipoStyles.header}>
                <h3 style={equipoStyles.title}>
                    🏝️ EQUIPOS CREADOS
                </h3>
                <div style={equipoStyles.statsRow}>
                   
                    <span style={equipoStyles.statBadge}>
                        🏆 {equiposData.cantidadEquipos} equipos
                    </span>
                </div>
            </div>

            {/* Grid de equipos */}
            <div style={equipoStyles.grid}>
                {equiposData.equipos.map((equipo) => (
                    <EquipoCard key={equipo.id} equipo={equipo} />
                ))}
            </div>
        </div>
    );
};

// =========================
// 👇 NUEVO: Tarjeta de Equipo
// =========================
const EquipoCard = ({ equipo }) => {
    return (
        <div style={equipoStyles.card}>

            {/* Isla / número de grupo */}
            <div style={equipoStyles.islaTag}>
                🏝️ Isla {equipo.grupo.numero}
            </div>

            {/* Nombre del equipo */}
            <div style={equipoStyles.equipoNombre}>
                {equipo.nombre}
            </div>

            {/* Código del equipo */}
            <div style={equipoStyles.codigoBadge}>
                #{equipo.codigo}
            </div>

            {/* Líder */} 
            <div style={{ marginTop: 4 }}>
                {/* Caso 1: viene de useEquipos → lideres[] */}
                {equipo.lideres?.length > 0 ? (
                    equipo.lideres.map((lider) => (
                        <div key={lider.id} style={equipoStyles.liderSection}>
                            <Crown size={13} color="#fbbf24" style={{ marginRight: 5, flexShrink: 0 }} />
                            <div style={equipoStyles.liderInfo}>
                                <div style={{ ...equipoStyles.liderAvatar, background: getAvatarColor(lider.usuario) }}>
                                    {lider.usuario?.charAt(0).toUpperCase()}
                                </div>
                                <span style={equipoStyles.liderNombre}>
                                    {lider.usuario ?? lider.nombreCompleto}
                                </span>
                            </div>
                        </div>
                    ))
                ) : equipo.lider ? (
                    /* Caso 2: viene de crearEquipos → lider{} */
                    <div style={equipoStyles.liderSection}>
                        <Crown size={13} color="#fbbf24" style={{ marginRight: 5, flexShrink: 0 }} />
                        <div style={equipoStyles.liderInfo}>
                            <div style={{ ...equipoStyles.liderAvatar, background: getAvatarColor(equipo.lider.usuario) }}>
                                {equipo.lider.usuario?.charAt(0).toUpperCase()}
                            </div>
                            <span style={equipoStyles.liderNombre}>
                                {equipo.lider.nombre}
                            </span>
                        </div>
                    </div>
                ) : (
                    /* Caso 3: sin líder */
                    <div style={equipoStyles.liderSection}>
                        <Crown size={13} color="#fbbf24" style={{ marginRight: 5 }} />
                        <span style={equipoStyles.sinLider}>Sin líder</span>
                    </div>
                )}
            </div>

            {/* Total jugadores */}
            <div style={equipoStyles.footer}>
                <Users size={13} color="#94a3b8" />
                <span style={equipoStyles.footerText}>
                    {equipo.totalJugadores} jugadores
                </span>
            </div>
        </div>
    );
};

// =========================
// Helpers
// =========================
const InfoRow = ({ icon, label, value }) => (
    <div style={styles.infoRow}>
        <div style={styles.iconLabel}>{icon}{label}</div>
        <span style={styles.valueText}>{value}</span>
    </div>
);

const getAvatarColor = (name = "") => {
    const colors = ["#22c55e", "#3b82f6", "#f97316", "#a855f7", "#14b8a6", "#e11d48"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
};

// =========================
// Styles originales
// =========================
const styles = {
    mainWrapper: { padding: 20, display: "flex", justifyContent: "center" },
    splitLayout: { display: "grid", gridTemplateColumns: "420px 1fr", gap: 24, width: "100%", maxWidth: 1400 },
    leftPanel: { background: "#2d4a5a", padding: 30, borderRadius: 20, color: "white" },
    rightPanel: { background: "#2d4a5a", padding: 30, borderRadius: 20 },
    cardTitle: { fontSize: 22, marginBottom: 10 },
    cardDescription: { color: "#ccc", marginBottom: 20 },
    statsGrid: { display: "flex", flexDirection: "column", gap: 10 },
    infoRow: { display: "flex", justifyContent: "space-between" },
    iconLabel: { display: "flex", gap: 8 },
    valueText: { fontWeight: "bold" },
    qrContainer: { marginTop: 20, textAlign: "center" },
    qrText: { marginBottom: 10 },
    qrWhiteBox: { background: "#fff", padding: 10, borderRadius: 10 },
    buttonGroup: { marginTop: 20 },
    btnBlue: { width: "100%", padding: 12, background: "#2563eb", color: "white", border: "none", borderRadius: 10, cursor: "pointer" },
    usersGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 15, marginTop: 20 },
    userCard: { background: "rgba(255,255,255,0.05)", padding: 10, borderRadius: 12, textAlign: "center" },
    avatar: { width: 45, height: 45, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", color: "#000", fontWeight: "bold" },
    userName: { color: "white" },
    bubblesContainer: { position: "fixed", bottom: 30, left: "50%", transform: "translateX(-50%)" },
    bubble: { background: "#22c55e", padding: "10px 16px", borderRadius: 20, marginTop: 8, color: "white", animation: "bubbleUp 2s ease" },
    radioContainer: { display: "flex", gap: 20, marginBottom: 15 },
    radioLabel: { color: "#ccc" },
    lobbyTitle: { color: "white" },
    emptyMessage: { color: "#94a3b8", gridColumn: "1 / -1", textAlign: "center", paddingTop: 40 },
};

// =========================
// 👇 NUEVO: Styles para equipos
// =========================
const equipoStyles = {
    header: {
        marginBottom: 20,
    },
    title: {
        color: "white",
        fontSize: 18,
        marginBottom: 10,
    },
    statsRow: {
        display: "flex",
        gap: 10,
        flexWrap: "wrap",
    },
    statBadge: {
        background: "rgba(255,255,255,0.1)",
        color: "#94a3b8",
        padding: "4px 12px",
        borderRadius: 20,
        fontSize: 13,
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
        gap: 14,
    },
    card: {
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 14,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 8,
    },
    islaTag: {
        fontSize: 11,
        color: "#38bdf8",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    equipoNombre: {
        color: "white",
        fontWeight: "bold",
        fontSize: 15,
    },
    codigoBadge: {
        color: "#94a3b8",
        fontSize: 12,
    },
    liderSection: {
        display: "flex",
        alignItems: "center",
        marginTop: 4,
    },
    liderInfo: {
        display: "flex",
        alignItems: "center",
        gap: 7,
    },
    liderAvatar: {
        width: 28,
        height: 28,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#000",
        fontWeight: "bold",
        fontSize: 13,
        flexShrink: 0,
    },
    liderNombre: {
        color: "#e2e8f0",
        fontSize: 13,
    },
    sinLider: {
        color: "#64748b",
        fontSize: 12,
        fontStyle: "italic",
    },
    footer: {
        display: "flex",
        alignItems: "center",
        gap: 5,
        marginTop: 4,
        borderTop: "1px solid rgba(255,255,255,0.07)",
        paddingTop: 8,
    },
    footerText: {
        color: "#94a3b8",
        fontSize: 12,
    },
};

const animationStyles = `
@keyframes bubbleUp {
    0% { transform: translateY(0); opacity: 0; }
    20% { opacity: 1; }
    100% { transform: translateY(-120px); opacity: 0; }
}
`;

export default EntrarSalaActividad;