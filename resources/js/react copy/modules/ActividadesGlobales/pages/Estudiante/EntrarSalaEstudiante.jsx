import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Loader from "../../../../components/common/ui/Loader";
import { useAuth } from "../../../../context/AuthContext";
import { createEcho } from "../../../../service/echo";
import { useEquipoByAcitividad } from "../../../Equipo/hooks/useEquipoByAcitividad";
import { getEquiposByActividad } from "../../../Equipo/services/equipo.service";
import { useEntrarSalaActividad } from "../../hooks/useEntrarSalaActividad";
import { useSalirSalaActividad } from "../../hooks/useSalirSalaActividad";
import ConfiguracionEquipo from "./ConfiguracionEquipo";

const getAvatarColor = (name = "") => {
    const colors = [
        "#22c55e",
        "#3b82f6",
        "#f97316",
        "#a855f7",
        "#14b8a6",
        "#e11d48",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++)
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
};

// ✅ AGREGADO — antes no existía, por eso explotaba
const PanelGrupoEstudiante = ({ equiposData }) => (
    <div style={{ color: "white" }}>
        <h3 style={{ marginBottom: 20 }}>
            Equipos creados: {equiposData.cantidadEquipos}
        </h3>
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: 16,
            }}
        >
            {equiposData.equipos?.map((eq) => (
                <div
                    key={eq.id}
                    style={{
                        background: "rgba(255,255,255,0.07)",
                        borderRadius: 14,
                        padding: 16,
                        border: "1px solid rgba(255,255,255,0.1)",
                    }}
                >
                    <div
                        style={{
                            fontWeight: "bold",
                            fontSize: 16,
                            marginBottom: 8,
                        }}
                    >
                        {eq.nombre}
                    </div>
                    <div
                        style={{
                            fontSize: 13,
                            color: "#94a3b8",
                            marginBottom: 4,
                        }}
                    >
                        🏝 {eq.isla?.nombre ?? "Sin isla"}
                    </div>
                    <div
                        style={{
                            fontSize: 13,
                            color: "#94a3b8",
                            marginBottom: 4,
                        }}
                    >
                        👑{" "}
                        {eq.lider?.nombreCompleto ??
                            eq.lider?.usuario ??
                            "Sin líder"}
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>
                        👥 {eq.totalMiembros} miembros
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const EntrarSalaActividadEstudiante = () => {
    const [equipoConfigurado, setEquipoConfigurado] = useState(false);
    const { codigoActividad } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const location = useLocation();
    const [entradaSala, setEntradaSala] = useState(null);
    const { salirSala } = useSalirSalaActividad();
    const reconnectTimer = useRef(null);
    const isConnected = useRef(false);
    const equipoDelLiderRef = useRef(null);
    const [students, setStudents] = useState([]);
    const [bubbles, setBubbles] = useState([]);
    const [equiposCreados, setEquiposCreados] = useState(null);

    const {
        entrarSala,
        loading: loadingEntrada,
        error: errorEntrada,
    } = useEntrarSalaActividad();
    const {
        equipos: equiposExistentes,
        totalEquipos,
        loading: loadingEquiposExistentes,
    } = useEquipoByAcitividad(codigoActividad);

    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!loadingEquiposExistentes && totalEquipos > 0) {
            setEquiposCreados({
                totalEstudiantes: null,
                cantidadEquipos: totalEquipos,
                equipos: equiposExistentes,
            });
        }
    }, [loadingEquiposExistentes, totalEquipos]);

    const echo = createEcho(token);

    const spawnBubble = (name) => {
        const id = Date.now();
        setBubbles((prev) => [...prev, { id, name }]);
        setTimeout(
            () => setBubbles((prev) => prev.filter((b) => b.id !== id)),
            2000,
        );
    };

    useEffect(() => {
        const init = async () => {
            try {
                const resultado = await entrarSala(codigoActividad);
                setEntradaSala(resultado);
                if (resultado.accion === "iniciar_quiz") {
                    if (resultado.tipo === "ranking")
                        navigate(`/ranking-actividad/${codigoActividad}`);
                    else if (resultado.tipo === "grupal")
                        navigate(`/grupal-actividad/${codigoActividad}`);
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
        isConnected.current = false;

        reconnectTimer.current = setTimeout(() => {
            if (!isConnected.current) salirSala(codigoActividad);
        }, 5000);

        echo.join(channelName)
            .here((users) => {
                isConnected.current = true;
                clearTimeout(reconnectTimer.current);
                setStudents(users.filter((u) => u.rol === "Estudiante"));
            })
            .joining((u) => {
                if (u.rol === "Estudiante") {
                    setStudents((prev) =>
                        prev.some((s) => s.id === u.id) ? prev : [...prev, u],
                    );
                    spawnBubble(u.usuario);
                }
            })
            .leaving((u) => {
                if (u.rol === "Estudiante")
                    setStudents((prev) => prev.filter((s) => s.id !== u.id));
            })
            .listen(".equipos.creados", async () => {
                try {
                    const resultado =
                        await getEquiposByActividad(codigoActividad);
                    setEquiposCreados({
                        totalEstudiantes: null,
                        cantidadEquipos: resultado.totalEquipos,
                        equipos: resultado.equipos,
                    });
                } catch (err) {
                    console.error("Error al cargar equipos:", err);
                }
            })
            .listen(".quiz.iniciado", (data) => {
                if (data.tipo === "grupal" && equipoDelLiderRef.current) {
                    navigate(`/partida-grupal/${codigoActividad}`);
                } else if (data.tipo === "ranking") {
                    navigate(`/resolver-quiz/${codigoActividad}`, {
                        state: { codigoMateria: location.state?.codigoMateria },
                    });
                }
            })
            .error((error) => {
                console.error("Echo presence error:", error);
                clearTimeout(reconnectTimer.current);
                salirSala(codigoActividad);
            });

        return () => {
            clearTimeout(reconnectTimer.current);
            echo.leave(channelName);
            salirSala(codigoActividad);
        };
    }, [entradaSala?.idActividad]);

    if (loadingEntrada || loadingEquiposExistentes)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (errorEntrada)
        return (
            <div
                style={{
                    color: "white",
                    textAlign: "center",
                    padding: "100px",
                    fontSize: "20px",
                }}
            >
                {errorEntrada}
            </div>
        );

    const equipoDelLider =
        equiposCreados?.equipos?.find((eq) =>
            eq.lideres?.some((l) => l.id === user?.id),
        ) ?? null;

    const handleEquipoUpdated = (equipoActualizado) => {
        setEquiposCreados((prev) => ({
            ...prev,
            equipos: prev.equipos.map((eq) =>
                eq.id === equipoActualizado.id
                    ? { ...eq, ...equipoActualizado }
                    : eq,
            ),
        }));
    };

    equipoDelLiderRef.current = equipoDelLider;

    return (
        <main style={styles.mainWrapper}>
            <div style={styles.splitLayout}>
                <section style={styles.rightPanel}>
                    {equiposCreados ? (
                        equipoDelLider && !equipoConfigurado ? (
                            <ConfiguracionEquipo
                                equipo={equipoDelLider}
                                onUpdated={handleEquipoUpdated}
                                onConfirmado={() => setEquipoConfigurado(true)}
                            />
                        ) : (
                            <PanelGrupoEstudiante
                                equiposData={equiposCreados}
                            />
                        )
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
                                {students.map((u) => (
                                    <div key={u.id} style={styles.userCard}>
                                        <div
                                            style={{
                                                ...styles.avatar,
                                                background: getAvatarColor(
                                                    u.usuario,
                                                ),
                                            }}
                                        >
                                            {u.usuario?.charAt(0)}
                                        </div>
                                        <div style={styles.userName}>
                                            {u.usuario}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>
            </div>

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

const styles = {
    mainWrapper: { padding: 20, display: "flex", justifyContent: "center" },
    splitLayout: { display: "grid", width: "90%", maxWidth: 1400 },
    rightPanel: { background: "#2d4a5a", padding: 30, borderRadius: 20 },
    usersGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
        gap: 15,
        marginTop: 20,
    },
    userCard: {
        background: "rgba(255,255,255,0.05)",
        padding: 10,
        borderRadius: 12,
        textAlign: "center",
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 8px",
        color: "#000",
        fontWeight: "bold",
    },
    userName: { color: "white" },
    bubblesContainer: {
        position: "fixed",
        bottom: 30,
        left: "50%",
        transform: "translateX(-50%)",
    },
    bubble: {
        background: "#22c55e",
        padding: "10px 16px",
        borderRadius: 20,
        marginTop: 8,
        color: "white",
        animation: "bubbleUp 2s ease",
    },
    lobbyTitle: { color: "white" },
    emptyMessage: {
        color: "#ccc",
        gridColumn: "1/-1",
        textAlign: "center",
        marginTop: 20,
    },
};

const animationStyles = `
@keyframes bubbleUp {
    0% { transform: translateY(0); opacity: 0; }
    20% { opacity: 1; }
    100% { transform: translateY(-120px); opacity: 0; }
}
`;

export default EntrarSalaActividadEstudiante;
