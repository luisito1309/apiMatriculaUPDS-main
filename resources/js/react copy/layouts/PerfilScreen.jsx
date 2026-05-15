import { useEffect, useState } from "react";
import ToastAlert, {
    notifyError,
    notifySuccess,
} from "../components/common/other/ToastAlert";
import api from "../service/apiClient";

const PERFIL_ESTADO_CONFIG = {
    completo: { label: "Completo", color: "#238636", bg: "#23863622" },
    incompleto: { label: "Incompleto", color: "#c9a227", bg: "#c9a22722" },
    observado: { label: "Observado", color: "#f85149", bg: "#f8514922" },
};

export default function PerfilScreen() {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [nombreCompleto, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get("/user");
                if (res.data.status === "success") {
                    const u = res.data.data.user;
                    setUserData(u);
                    setNombre(u.nombreCompleto || "");
                    setCorreo(u.correo || "");
                }
            } catch {
                notifyError("No se pudieron cargar los datos del usuario.");
            }
        };
        fetchUser();
    }, []);

    const handleSave = async () => {
        setLoading(true);
        try {
            const payload = { nombreCompleto, correo };
            if (password) payload.password = password;

            const res = await api.put("/user/profile", payload);
            if (res.data.status === "success") {
                notifySuccess("Perfil actualizado correctamente.");
                setUserData(res.data.data);
                setEditMode(false);
                setPassword("");
            } else {
                notifyError(res.data.message || "Error al actualizar.");
            }
        } catch {
            notifyError("Error de conexión con el servidor.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setEditMode(false);
        setNombre(userData.nombreCompleto || "");
        setCorreo(userData.correo || "");
        setPassword("");
    };

    if (!userData)
        return (
            <div style={s.page}>
                <p style={{ color: "#8b949e" }}>Cargando perfil...</p>
            </div>
        );

    const perfilCfg =
        PERFIL_ESTADO_CONFIG[userData.perfilEstado] ??
        PERFIL_ESTADO_CONFIG.incompleto;
    const esCompleto = userData.perfilEstado === "completo";

    return (
        <div style={s.page}>
            <div style={s.card}>
                {/* ── Cabecera ── */}
                <div style={s.header}>
                    <div style={s.avatar}>
                        {(userData.nombreCompleto || userData.usuario)
                            .charAt(0)
                            .toUpperCase()}
                    </div>
                    <div style={s.headerInfo}>
                        <p style={s.nombre}>
                            {userData.nombreCompleto || userData.usuario}
                        </p>
                        <p style={s.rol}>{userData.roles?.join(", ")}</p>
                    </div>
                    <div
                        style={{
                            ...s.estadoBadge,
                            backgroundColor: perfilCfg.bg,
                            color: perfilCfg.color,
                        }}
                    >
                        {perfilCfg.label}
                    </div>
                </div>

                {/* ── Banner incompleto ── */}
                {!esCompleto && !editMode && (
                    <div style={s.banner}>
                        <span style={s.bannerIcon}>⚠</span>
                        <span style={s.bannerText}>
                            Completa tu perfil ingresando nombre y correo.
                        </span>
                        <button
                            style={s.bannerBtn}
                            onClick={() => setEditMode(true)}
                        >
                            Completar
                        </button>
                    </div>
                )}

                {/* ── Sección: cuenta ── */}
                <div style={s.section}>
                    <p style={s.sectionTitle}>Información de cuenta</p>

                    <Field label="Usuario">
                        <span style={s.val}>{userData.usuario}</span>
                    </Field>

                    <Field label="Nombre completo">
                        {editMode ? (
                            <input
                                style={s.input}
                                value={nombreCompleto}
                                onChange={(e) => setNombre(e.target.value)}
                                placeholder="Tu nombre completo"
                            />
                        ) : (
                            <span
                                style={{
                                    ...s.val,
                                    color: userData.nombreCompleto
                                        ? "#e5e5e5"
                                        : "#f85149",
                                }}
                            >
                                {userData.nombreCompleto || "Sin completar"}
                            </span>
                        )}
                    </Field>

                    <Field label="Correo">
                        {editMode ? (
                            <input
                                style={s.input}
                                type="email"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                placeholder="tu@correo.com"
                            />
                        ) : (
                            <span
                                style={{
                                    ...s.val,
                                    color: userData.correo
                                        ? "#e5e5e5"
                                        : "#f85149",
                                }}
                            >
                                {userData.correo || "Sin completar"}
                            </span>
                        )}
                    </Field>

                    {editMode && (
                        <Field label="Nueva contraseña">
                            <input
                                style={s.input}
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Opcional"
                            />
                        </Field>
                    )}
                </div>

                {/* ── Sección: estado ── */}
                <div style={s.section}>
                    <p style={s.sectionTitle}>Estado</p>

                    <Field label="Estado de cuenta">
                        <span style={s.val}>{userData.estado || "—"}</span>
                    </Field>

                    <Field label="Perfil">
                        <span style={{ ...s.val, color: perfilCfg.color }}>
                            {perfilCfg.label}
                        </span>
                    </Field>

                    <Field label="Conexión">
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                            }}
                        >
                            <div
                                style={{
                                    width: "8px",
                                    height: "8px",
                                    borderRadius: "50%",
                                    backgroundColor: userData.isOnline
                                        ? "#238636"
                                        : "#8b949e",
                                }}
                            />
                            <span style={s.val}>
                                {userData.isOnline
                                    ? "En línea"
                                    : "Desconectado"}
                            </span>
                        </div>
                    </Field>
                </div>

                {/* ── Sección: estadísticas ── */}
                <div style={s.section}>
                    <p style={s.sectionTitle}>Estadísticas</p>
                    <div style={s.statsRow}>
                        <StatCard
                            label="Puntaje global"
                            value={userData.puntajeGlobal ?? 0}
                            color="#c9a227"
                        />
                    </div>
                </div>

                {/* ── Botones ── */}
                <div style={s.actions}>
                    {editMode ? (
                        <>
                            <button
                                style={s.btnSave}
                                onClick={handleSave}
                                disabled={loading}
                            >
                                {loading ? "Guardando..." : "Guardar cambios"}
                            </button>
                            <button
                                style={s.btnCancel}
                                onClick={handleCancel}
                                disabled={loading}
                            >
                                Cancelar
                            </button>
                        </>
                    ) : (
                        <button
                            style={s.btnEdit}
                            onClick={() => setEditMode(true)}
                        >
                            Editar perfil
                        </button>
                    )}
                </div>
            </div>
            <ToastAlert />
        </div>
    );
}

// ── Subcomponentes ────────────────────────────────────────────

function Field({ label, children }) {
    return (
        <div style={sf.field}>
            <span style={sf.label}>{label}</span>
            <div style={sf.value}>{children}</div>
        </div>
    );
}

function StatCard({ label, value, color }) {
    return (
        <div style={sf.statCard}>
            <p style={{ ...sf.statValue, color }}>{value}</p>
            <p style={sf.statLabel}>{label}</p>
        </div>
    );
}

// ── Estilos ──────────────────────────────────────────────────

const s = {
    page: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
    },
    card: {
        background: "#0a1337",
        width: "100%",
        maxWidth: "480px",
        borderRadius: "16px",
        border: "1px solid #30363d",
        overflow: "hidden",
    },
    header: {
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        padding: "1.5rem",
        borderBottom: "1px solid #21262d",
        background: "#0a1337",
    },
    avatar: {
        width: "56px",
        height: "56px",
        borderRadius: "50%",
        backgroundColor: "#ac8b20",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "1.4rem",
        fontWeight: "bold",
        color: "#0a1337",
        flexShrink: 0,
    },
    headerInfo: { flex: 1 },
    nombre: {
        color: "#e5e5e5",
        fontSize: "1rem",
        fontWeight: "bold",
        margin: 0,
    },
    rol: { color: "#8b949e", fontSize: "0.8rem", margin: "2px 0 0" },
    estadoBadge: {
        fontSize: "0.72rem",
        padding: "3px 10px",
        borderRadius: "20px",
        fontWeight: "500",
        flexShrink: 0,
    },
    banner: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "10px 1.5rem",
        background: "#c9a22712",
        borderBottom: "1px solid #c9a22733",
    },
    bannerIcon: { fontSize: "14px", color: "#c9a227", flexShrink: 0 },
    bannerText: {
        flex: 1,
        fontSize: "0.82rem",
        color: "#c9a227",
        lineHeight: 1.4,
    },
    bannerBtn: {
        padding: "4px 12px",
        background: "#c9a22722",
        color: "#c9a227",
        border: "1px solid #c9a22755",
        borderRadius: "6px",
        fontSize: "0.78rem",
        fontWeight: "500",
        cursor: "pointer",
        flexShrink: 0,
    },
    section: {
        padding: "1.25rem 1.5rem",
        borderBottom: "1px solid #21262d",
    },
    sectionTitle: {
        fontSize: "0.72rem",
        color: "#8b949e",
        textTransform: "uppercase",
        letterSpacing: "1px",
        fontWeight: "500",
        margin: "0 0 10px",
    },
    val: { color: "#e5e5e5", fontSize: "0.9rem" },
    input: {
        padding: "0.4rem 0.6rem",
        borderRadius: "6px",
        border: "1px solid #30363d",
        backgroundColor: "#0d0d0d",
        color: "white",
        fontSize: "0.88rem",
        outline: "none",
        width: "100%",
    },
    statsRow: { display: "flex", gap: "10px" },
    actions: {
        padding: "1.25rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    btnEdit: {
        padding: "0.65rem",
        backgroundColor: "#58a6ff22",
        color: "#58a6ff",
        border: "1px solid #58a6ff44",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
    },
    btnSave: {
        padding: "0.65rem",
        backgroundColor: "#238636",
        color: "white",
        border: "none",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
    },
    btnCancel: {
        padding: "0.65rem",
        backgroundColor: "transparent",
        color: "#f85149",
        border: "1px solid #f8514944",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
    },
};

const sf = {
    field: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "8px 0",
        borderBottom: "1px solid #1a1a1a",
    },
    label: { fontSize: "0.82rem", color: "#8b949e" },
    value: {
        fontSize: "0.9rem",
        textAlign: "right",
        flex: 1,
        marginLeft: "1rem",
    },
    statCard: {
        flex: 1,
        background: "#1c1c1c",
        border: "1px solid #30363d",
        borderRadius: "10px",
        padding: "12px",
        textAlign: "center",
    },
    statValue: { fontSize: "1.4rem", fontWeight: "bold", margin: 0 },
    statLabel: { color: "#8b949e", fontSize: "0.75rem", margin: "4px 0 0" },
};
