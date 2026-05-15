import { CheckCircle, Clock } from "lucide-react";
import { useState } from "react";
import SearchInput from "../../../components/common/forms/SearchInput";
import { useDevice } from "../../../hooks/useDevice";
import { cambiarEstadoInscripcion } from "../services/materiaHabilitada.service";

const StudentsModal = ({
    show,
    onClose,
    title,
    turn,
    code = "",
    estudiantes = [],
    onEstudianteUpdated,
}) => {
    const { isMobile } = useDevice();
    const [filtro, setFiltro] = useState("");
    const [loadingId, setLoadingId] = useState(null);

    if (!show) return null;

    const modalWidth = isMobile ? "98%" : "650px";

    const estudiantesFiltrados = estudiantes.filter((item) => {
        const nombre = (item.nombreCompleto || "").toLowerCase();
        const usuario = (item.usuario || "").toLowerCase();
        const busqueda = filtro.toLowerCase();
        return nombre.includes(busqueda) || usuario.includes(busqueda);
    });

    const enEsperaCount = estudiantesFiltrados.filter(
        (item) => item.estadoRaw === "en_espera",
    ).length;

    const handleClose = () => {
        setFiltro("");
        onClose();
    };

    const cambiarEstado = async (idInscripcion, nuevoEstado) => {
        setLoadingId(idInscripcion);
        try {
            await cambiarEstadoInscripcion(idInscripcion, nuevoEstado);
            onEstudianteUpdated?.();
        } catch (e) {
            console.error("Error al cambiar estado:", e);
        } finally {
            setLoadingId(null);
        }
    };

    // ✅ Aceptar todos los estudiantes en espera del filtro actual
    const aceptarTodos = async () => {
        const enEspera = estudiantesFiltrados.filter(
            (item) => item.estadoRaw === "en_espera",
        );
        if (enEspera.length === 0) return;

        setLoadingId("all");
        try {
            await Promise.all(
                enEspera.map((item) =>
                    cambiarEstadoInscripcion(
                        item.idInscripcionMateria,
                        "inscrito",
                    ),
                ),
            );
            onEstudianteUpdated?.();
        } catch (e) {
            console.error("Error al aceptar todos:", e);
        } finally {
            setLoadingId(null);
        }
    };

    const getBadgeStyle = (estadoRaw) => {
        if (estadoRaw === "inscrito") return s.badgeInscrito;
        if (estadoRaw === "en_espera") return s.badgeEspera;
        return s.badgeDefault;
    };

    return (
        <div style={s.modalOverlay} onClick={handleClose}>
            <div
                style={{ ...s.cyberModal, width: modalWidth }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={s.sideGlowLeft} />
                <div style={s.sideGlowRight} />

                <h2 style={s.modalTitle}>Lista de Estudiantes</h2>
                <p style={s.modalSubtitle}>
                    {title} - Turno {turn}
                </p>

                {/* Buscador + Aceptar todos */}
                <div style={s.searchRow}>
                    <div style={s.searchWrapper}>
                        <SearchInput
                            onSearch={(val) => setFiltro(val)}
                            placeholder="Buscar por nombre o usuario..."
                            size={isMobile ? "base" : "lg"}
                            showButton={false}
                        />
                    </div>

                    {/* ✅ Solo aparece si hay estudiantes en espera */}
                    {enEsperaCount > 0 && (
                        <button
                            style={
                                loadingId === "all"
                                    ? s.btnAceptarTodosDisabled
                                    : s.btnAceptarTodos
                            }
                            disabled={loadingId === "all"}
                            onClick={aceptarTodos}
                        >
                            <CheckCircle size={13} />
                            {loadingId === "all"
                                ? "Aceptando..."
                                : `Aceptar todos (${enEsperaCount})`}
                        </button>
                    )}
                </div>

                <div style={s.scrollContainer}>
                    {estudiantesFiltrados.length > 0 ? (
                        <div style={s.studentGrid}>
                            {estudiantesFiltrados.map((item) => (
                                <div
                                    key={item.idInscripcionMateria}
                                    style={s.studentCard}
                                >
                                    <div style={s.cardTop}>
                                        <div>
                                            <p style={s.studentName}>
                                                {item.nombreCompleto ||
                                                    item.usuario ||
                                                    "Sin nombre"}
                                            </p>
                                            <p style={s.studentUser}>
                                                @{item.usuario}
                                            </p>
                                            <p style={s.studentScore}>
                                                Puntaje:{" "}
                                                {item.puntajeObtenido ?? 0}
                                            </p>
                                        </div>
                                        <span
                                            style={getBadgeStyle(
                                                item.estadoRaw,
                                            )}
                                        >
                                            {item.estado}
                                        </span>
                                    </div>

                                    <div style={s.cardActions}>
                                        {item.estadoRaw === "en_espera" && (
                                            <button
                                                style={
                                                    loadingId ===
                                                        item.idInscripcionMateria ||
                                                    loadingId === "all"
                                                        ? s.btnDisabled
                                                        : s.btnAceptar
                                                }
                                                disabled={
                                                    loadingId ===
                                                        item.idInscripcionMateria ||
                                                    loadingId === "all"
                                                }
                                                onClick={() =>
                                                    cambiarEstado(
                                                        item.idInscripcionMateria,
                                                        "inscrito",
                                                    )
                                                }
                                            >
                                                <CheckCircle size={13} />
                                                {loadingId ===
                                                item.idInscripcionMateria
                                                    ? "Aceptando..."
                                                    : "Aceptar"}
                                            </button>
                                        )}
                                        {item.estadoRaw === "inscrito" && (
                                            <button
                                                style={
                                                    loadingId ===
                                                        item.idInscripcionMateria ||
                                                    loadingId === "all"
                                                        ? s.btnDisabled
                                                        : s.btnRechazar
                                                }
                                                disabled={
                                                    loadingId ===
                                                        item.idInscripcionMateria ||
                                                    loadingId === "all"
                                                }
                                                onClick={() =>
                                                    cambiarEstado(
                                                        item.idInscripcionMateria,
                                                        "en_espera",
                                                    )
                                                }
                                            >
                                                <Clock size={13} />
                                                {loadingId ===
                                                item.idInscripcionMateria
                                                    ? "Quitando..."
                                                    : "En espera"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: "#94a3b8", margin: "40px" }}>
                            {filtro
                                ? "No se encontraron coincidencias"
                                : "No hay estudiantes inscritos"}
                        </p>
                    )}
                </div>

                <div style={s.footerContainer}>
                    <p style={s.modalFooterText}>CÓDIGO: {code}</p>
                    <button onClick={handleClose} style={s.closeBtnCyber}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
};

const s = {
    modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(6,10,26,0.95)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2000,
        padding: "10px",
        backdropFilter: "blur(4px)",
    },
    cyberModal: {
        background: "#16265e",
        borderRadius: "24px",
        textAlign: "center",
        border: "2px solid #00d9ff",
        boxShadow: "0 0 40px rgba(0,217,255,0.3)",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px",
        maxHeight: "85vh",
    },
    sideGlowLeft: {
        position: "absolute",
        left: "-5px",
        top: "20%",
        bottom: "20%",
        width: "8px",
        background: "#ff0080",
        boxShadow: "0 0 15px #ff0080",
        borderRadius: "10px",
    },
    sideGlowRight: {
        position: "absolute",
        right: "-5px",
        top: "20%",
        bottom: "20%",
        width: "8px",
        background: "#ff0080",
        boxShadow: "0 0 15px #ff0080",
        borderRadius: "10px",
    },
    modalTitle: {
        color: "white",
        fontWeight: "bold",
        margin: "0",
        textTransform: "uppercase",
        letterSpacing: "1px",
    },
    modalSubtitle: {
        color: "#a5b4fc",
        fontSize: "16px",
        marginBottom: "5px",
    },

    // ✅ Fila buscador + botón aceptar todos
    searchRow: {
        marginTop: "15px",
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "0 10px",
        boxSizing: "border-box",
    },
    searchWrapper: {
        flex: 1,
    },
    btnAceptarTodos: {
        flexShrink: 0,
        padding: "8px 14px",
        borderRadius: "8px",
        background: "rgba(34,197,94,0.15)",
        color: "#86efac",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        border: "1px solid rgba(34,197,94,0.3)",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        whiteSpace: "nowrap",
    },
    btnAceptarTodosDisabled: {
        flexShrink: 0,
        padding: "8px 14px",
        borderRadius: "8px",
        background: "rgba(255,255,255,0.03)",
        color: "#475569",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "not-allowed",
        border: "1px solid #334155",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        whiteSpace: "nowrap",
    },

    scrollContainer: {
        width: "100%",
        overflowY: "auto",
        margin: "20px 0",
        padding: "0 10px",
        scrollbarWidth: "thin",
        scrollbarColor: "#00d9ff transparent",
    },
    studentGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: "15px",
        width: "100%",
    },
    studentCard: {
        background: "rgba(255,255,255,0.05)",
        padding: "15px",
        borderRadius: "12px",
        border: "1px solid rgba(0,217,255,0.2)",
        textAlign: "left",
    },
    cardTop: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "10px",
    },
    cardActions: {
        display: "flex",
        gap: "8px",
        marginTop: "8px",
    },
    studentName: {
        color: "#00d9ff",
        fontWeight: "bold",
        margin: 0,
        fontSize: "14px",
    },
    studentUser: {
        color: "#a5b4fc",
        fontSize: "12px",
        margin: "2px 0",
    },
    studentScore: {
        color: "white",
        fontSize: "12px",
        margin: 0,
    },
    badgeInscrito: {
        fontSize: "11px",
        padding: "3px 10px",
        borderRadius: "20px",
        background: "rgba(34,197,94,0.15)",
        border: "1px solid #22c55e",
        color: "#86efac",
        whiteSpace: "nowrap",
    },
    badgeEspera: {
        fontSize: "11px",
        padding: "3px 10px",
        borderRadius: "20px",
        background: "rgba(245,158,11,0.15)",
        border: "1px solid #f59e0b",
        color: "#fcd34d",
        whiteSpace: "nowrap",
    },
    badgeDefault: {
        fontSize: "11px",
        padding: "3px 10px",
        borderRadius: "20px",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid #475569",
        color: "#94a3b8",
        whiteSpace: "nowrap",
    },
    btnAceptar: {
        flex: 1,
        padding: "6px 12px",
        borderRadius: "6px",
        background: "rgba(34,197,94,0.15)",
        color: "#86efac",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        border: "1px solid rgba(34,197,94,0.3)",
        display: "flex",
        alignItems: "center",
        gap: "5px",
    },
    btnRechazar: {
        flex: 1,
        padding: "6px 12px",
        borderRadius: "6px",
        background: "rgba(245,158,11,0.15)",
        color: "#fcd34d",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        border: "1px solid rgba(245,158,11,0.3)",
        display: "flex",
        alignItems: "center",
        gap: "5px",
    },
    btnDisabled: {
        flex: 1,
        padding: "6px 12px",
        borderRadius: "6px",
        border: "1px solid #334155",
        background: "rgba(255,255,255,0.03)",
        color: "#475569",
        fontSize: "12px",
        cursor: "not-allowed",
        display: "flex",
        alignItems: "center",
        gap: "5px",
    },
    footerContainer: {
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: "auto",
    },
    modalFooterText: {
        color: "#94a3b8",
        fontSize: "12px",
        marginBottom: "10px",
        letterSpacing: "4px",
    },
    closeBtnCyber: {
        padding: "10px 40px",
        borderRadius: "50px",
        border: "none",
        background: "white",
        color: "#16265e",
        fontWeight: "bold",
        cursor: "pointer",
        fontSize: "14px",
        boxShadow: "0 0 15px rgba(255,255,255,0.4)",
    },
};

export default StudentsModal;
