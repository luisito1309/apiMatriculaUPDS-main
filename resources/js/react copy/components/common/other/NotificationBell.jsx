import {
    Activity,
    BarChart2,
    Bell,
    CheckCheck,
    Clock,
    Globe,
    Monitor,
    Settings,
    Shield,
    Trophy,
    User,
    X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNotificaciones } from "../../../context/NotificationContext";
import { useDevice } from "../../../hooks/useDevice";

// ─── CONFIG POR TIPO ──────────────────────────────────────────────────────────
const TIPO_CONFIG = {
    actividades: {
        iconBg: "#1e3a5f",
        pillBg: "#1e3a5f",
        pillColor: "#60a5fa",
        Icon: (props) => <Activity {...props} color="#60a5fa" />,
        label: "Actividad",
    },
    resultados: {
        iconBg: "#172554",
        pillBg: "#172554",
        pillColor: "#818cf8",
        Icon: (props) => <BarChart2 {...props} color="#818cf8" />,
        label: "Resultado",
    },
    logros: {
        iconBg: "#422006",
        pillBg: "#422006",
        pillColor: "#fbbf24",
        Icon: (props) => <Trophy {...props} color="#fbbf24" />,
        label: "Logro",
    },
    sistema: {
        iconBg: "#1e293b",
        pillBg: "#1e293b",
        pillColor: "#94a3b8",
        Icon: (props) => <Settings {...props} color="#94a3b8" />,
        label: "Sistema",
    },
    default: {
        iconBg: "#1e293b",
        pillBg: "#1e293b",
        pillColor: "#94a3b8",
        Icon: (props) => <Bell {...props} color="#94a3b8" />,
        label: "Info",
    },
};

const getTipoConfig = (tipo) =>
    TIPO_CONFIG[(tipo || "").toLowerCase()] ?? TIPO_CONFIG.default;

const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleString("es-BO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
};

// ─── DETALLE SEGÚN TIPO DE NOTIFICACIÓN ───────────────────────────────────────
// Renderiza los campos del infoGrid según qué datos trae el detalle
function DetalleNotificacion({ detalle }) {
    if (!detalle) return null;

    return (
        <>
            {/* 🔐 Login / dispositivo */}
            {detalle.ip && (
                <div style={styles.infoItem}>
                    <Globe size={13} />
                    <span>IP: {detalle.ip}</span>
                </div>
            )}
            {detalle.navegador && (
                <div style={styles.infoItem}>
                    <Monitor size={13} />
                    <span>
                        {detalle.navegador}
                        {detalle.device ? ` · ${detalle.device}` : ""}
                    </span>
                </div>
            )}

            {/* 👤 Bienvenida */}
            {detalle.usuario && (
                <div style={styles.infoItem}>
                    <User size={13} />
                    <span>Usuario: {detalle.usuario}</span>
                </div>
            )}
            {detalle.rol && (
                <div style={styles.infoItem}>
                    <Shield size={13} />
                    <span>Rol asignado: {detalle.rol}</span>
                </div>
            )}

            {/* ✏️ Completar perfil */}
            {detalle.porcentaje !== undefined &&
                detalle.porcentaje !== null && (
                    <div style={styles.infoItem}>
                        <span>Perfil completado: {detalle.porcentaje}%</span>
                    </div>
                )}
            {detalle.camposFaltantes?.length > 0 && (
                <div style={styles.infoItem}>
                    <span>Pendiente: {detalle.camposFaltantes.join(", ")}</span>
                </div>
            )}
            {detalle.nombreCompleto && (
                <div style={styles.infoItem}>
                    <User size={13} />
                    <span>Nombre: {detalle.nombreCompleto}</span>
                </div>
            )}
            {detalle.correo && (
                <div style={styles.infoItem}>
                    <span>✉ Correo: {detalle.correo}</span>
                </div>
            )}
        </>
    );
}

// ─── PREVIEW EN LA LISTA (navegador + device si los tiene) ────────────────────
function NotifMetaPreview({ detalle }) {
    if (!detalle) return null;

    // Bienvenida → mostrar usuario
    if (detalle.usuario && !detalle.ip) {
        return (
            <div style={styles.notifMeta}>
                <span>@{detalle.usuario}</span>
                {detalle.rol && <span> · {detalle.rol}</span>}
            </div>
        );
    }

    // Login → mostrar navegador + device
    if (detalle.navegador) {
        return (
            <div style={styles.notifMeta}>
                <span>{detalle.navegador}</span>
                {detalle.device && <span> · {detalle.device}</span>}
            </div>
        );
    }

    // Completar perfil → mostrar porcentaje
    if (detalle.porcentaje !== undefined && detalle.porcentaje !== null) {
        return (
            <div style={styles.notifMeta}>
                <span>Perfil al {detalle.porcentaje}%</span>
            </div>
        );
    }

    return null;
}

// ─── PILL DE TIPO ─────────────────────────────────────────────────────────────
function TypePill({ tipo }) {
    const cfg = getTipoConfig(tipo);
    return (
        <span
            style={{
                fontSize: "9px",
                fontWeight: "700",
                padding: "2px 6px",
                borderRadius: "4px",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                display: "inline-block",
                marginBottom: "3px",
                background: cfg.pillBg,
                color: cfg.pillColor,
            }}
        >
            {cfg.label}
        </span>
    );
}

// ─── ITEM DE LISTA ────────────────────────────────────────────────────────────
function NotificationItem({ n, onClick }) {
    const cfg = getTipoConfig(n.tipo);
    const isUnread = !n.is_leido;

    return (
        <div
            style={{
                ...styles.notificationItem,
                backgroundColor: isUnread ? "#1e293b" : "transparent",
            }}
            onClick={() => onClick(n)}
        >
            <div style={{ ...styles.iconCircle, backgroundColor: cfg.iconBg }}>
                <cfg.Icon size={15} />
            </div>

            <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={styles.notifTime}>
                    <TypePill tipo={n.tipo} />
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <Clock size={10} style={{ marginRight: 4 }} />
                        {formatTime(n.fechaHoraEnvio)}
                    </div>
                </div>

                <div
                    style={{
                        ...styles.notifTitle,
                        color: isUnread ? "#f8fafc" : "#94a3b8",
                        fontWeight: isUnread ? "600" : "400",
                    }}
                >
                    {n.titulo}
                </div>

                {n.mensaje && (
                    <div style={styles.notifPreview}>{n.mensaje}</div>
                )}

                <NotifMetaPreview detalle={n.detalle} />
            </div>

            {isUnread && <div style={styles.unreadDot} />}
        </div>
    );
}

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
export default function NotificationBell({ isOpen, onToggle, onClose }) {
    const {
        notificaciones = [],
        noLeidas = 0,
        marcarLeida,
        marcarTodasLeidas,
    } = useNotificaciones();

    const { isMobile, isTablet } = useDevice();
    const [selectedNotif, setSelectedNotif] = useState(null);
    const dropdownRef = useRef(null);

    const cfg = selectedNotif ? getTipoConfig(selectedNotif.tipo) : null;

    useEffect(() => {
        const handler = (e) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                onClose?.();
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [onClose]);

    useEffect(() => {
        if (!selectedNotif || selectedNotif.is_leido) return;
        marcarLeida(selectedNotif.id);
        setSelectedNotif((prev) => ({ ...prev, is_leido: true }));
    }, [selectedNotif]);

    const handleNotificationClick = (n) => {
        setSelectedNotif(n);
        onClose?.();
    };

    const dropdownStyle = {
        ...styles.dropdown,
        width: isMobile ? "calc(100vw - 32px)" : isTablet ? "300px" : "320px",
        position: isMobile || isTablet ? "fixed" : "absolute",
        top: isMobile ? "70px" : isTablet ? "80px" : "48px",
        right: isMobile || isTablet ? "auto" : 0,
        left: isMobile || isTablet ? "50%" : "auto",
        transform: isMobile || isTablet ? "translateX(-50%)" : "none",
    };

    return (
        <div style={styles.wrapper} ref={dropdownRef}>
            {/* Campana */}
            <button
                style={{
                    ...styles.bellButton,
                    backgroundColor: isOpen ? "#334155" : "#1e293b",
                }}
                onClick={onToggle}
            >
                <Bell size={20} color={noLeidas > 0 ? "#f8fafc" : "#94a3b8"} />
                {noLeidas > 0 && (
                    <span style={styles.badge}>
                        {noLeidas > 9 ? "+9" : noLeidas}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div style={dropdownStyle}>
                    <div style={styles.dropdownHeader}>
                        <h3 style={styles.headerTitle}>Notificaciones</h3>
                        {notificaciones.length > 0 && (
                            <button
                                style={styles.markAllBtn}
                                onClick={marcarTodasLeidas}
                            >
                                <CheckCheck
                                    size={13}
                                    style={{ marginRight: 4 }}
                                />
                                Marcar leídas
                            </button>
                        )}
                    </div>

                    <div style={styles.notificationList}>
                        {notificaciones.length === 0 ? (
                            <div style={styles.emptyState}>
                                <Bell
                                    size={32}
                                    color="#475569"
                                    style={{ marginBottom: 10 }}
                                />
                                <p>No hay novedades por aquí</p>
                            </div>
                        ) : (
                            notificaciones.map((n) => (
                                <NotificationItem
                                    key={n.id}
                                    n={n}
                                    onClick={handleNotificationClick}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Modal detalle */}
            {selectedNotif && cfg && (
                <div
                    style={styles.modalOverlay}
                    onClick={() => setSelectedNotif(null)}
                >
                    <div
                        style={styles.modalContent}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            style={styles.closeModal}
                            onClick={() => setSelectedNotif(null)}
                        >
                            <X size={18} color="#94a3b8" />
                        </button>

                        <div
                            style={{
                                ...styles.modalIconBig,
                                backgroundColor: cfg.iconBg,
                            }}
                        >
                            <cfg.Icon size={28} />
                        </div>

                        <TypePill tipo={selectedNotif.tipo} />
                        <h2 style={styles.modalTitle}>
                            {selectedNotif.detalle?.usuario
                                ? `¡Bienvenido, ${selectedNotif.detalle.usuario}!`
                                : selectedNotif.titulo}
                        </h2>
                        <p style={styles.modalMessage}>
                            {selectedNotif.mensaje}
                        </p>

                        <div style={styles.infoGrid}>
                            <DetalleNotificacion
                                detalle={selectedNotif.detalle}
                            />
                        </div>

                        <button
                            style={styles.modalActionBtn}
                            onClick={() => setSelectedNotif(null)}
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = {
    wrapper: { position: "relative", marginRight: "10px", zIndex: 9999 },
    bellButton: {
        border: "none",
        padding: "10px",
        borderRadius: "10px",
        cursor: "pointer",
        position: "relative",
        display: "flex",
        alignItems: "center",
        transition: "all 0.2s ease",
    },
    badge: {
        position: "absolute",
        top: "-2px",
        right: "-2px",
        background: "#ef4444",
        color: "white",
        fontSize: "9px",
        borderRadius: "6px",
        minWidth: "16px",
        height: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "800",
        border: "2px solid #0f172a",
    },
    dropdown: {
        background: "#0f172a",
        borderRadius: "12px",
        boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
        zIndex: 9999,
        overflow: "hidden",
        border: "1px solid #334155",
    },
    dropdownHeader: {
        padding: "14px 16px",
        borderBottom: "1px solid #334155",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerTitle: {
        margin: 0,
        fontSize: "14px",
        fontWeight: "600",
        color: "#f8fafc",
    },
    markAllBtn: {
        background: "none",
        border: "none",
        color: "#3b82f6",
        fontSize: "11px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        padding: "4px 8px",
        borderRadius: "6px",
    },
    notificationList: { maxHeight: "400px", overflowY: "auto" },
    notificationItem: {
        padding: "12px 16px",
        display: "flex",
        gap: "12px",
        cursor: "pointer",
        borderBottom: "1px solid #1a2540",
        alignItems: "flex-start",
        transition: "background 0.15s",
    },
    iconCircle: {
        width: "34px",
        height: "34px",
        borderRadius: "9px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        marginTop: "2px",
    },
    notifTitle: { fontSize: "13px", lineHeight: "1.4", marginBottom: "2px" },
    notifPreview: {
        fontSize: "11px",
        color: "#64748b",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        marginBottom: "2px",
    },
    notifMeta: { fontSize: "11px", color: "#475569", marginBottom: "2px" },
    notifTime: {
        fontSize: "11px",
        color: "#475569",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "3px",
    },
    unreadDot: {
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        background: "#3b82f6",
        marginTop: "6px",
        flexShrink: 0,
    },
    emptyState: {
        padding: "40px 20px",
        textAlign: "center",
        color: "#64748b",
        fontSize: "13px",
    },
    modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(2,6,23,0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(4px)",
        padding: "16px",
        boxSizing: "border-box",
    },
    modalContent: {
        background: "#1e293b",
        width: "100%",
        maxWidth: "400px",
        borderRadius: "20px",
        padding: "32px 24px",
        position: "relative",
        textAlign: "center",
        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
        border: "1px solid #334155",
        boxSizing: "border-box",
    },
    closeModal: {
        position: "absolute",
        top: "14px",
        right: "14px",
        background: "#0f172a",
        border: "none",
        borderRadius: "8px",
        width: "30px",
        height: "30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
    },
    modalIconBig: {
        width: "60px",
        height: "60px",
        borderRadius: "16px",
        margin: "0 auto 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    modalTitle: {
        margin: "8px 0 10px",
        fontSize: "18px",
        color: "#f8fafc",
        fontWeight: "700",
    },
    modalMessage: {
        fontSize: "14px",
        color: "#94a3b8",
        lineHeight: "1.6",
        marginBottom: "20px",
    },
    infoGrid: {
        background: "#0f172a",
        borderRadius: "12px",
        padding: "14px 16px",
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    infoItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "12px",
        color: "#64748b",
    },
    modalActionBtn: {
        marginTop: "20px",
        width: "100%",
        padding: "12px",
        borderRadius: "10px",
        border: "none",
        background: "#3b82f6",
        color: "white",
        fontWeight: "600",
        cursor: "pointer",
        fontSize: "14px",
    },
};
