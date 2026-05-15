import React, { useState } from "react";
import { Crown, Users, Check, Pencil, MapPin } from "lucide-react";
import { useIslas } from "../../../Isla/hooks/useIslas";
import { useConfigurarEquipo } from "../../../Equipo/hooks/useConfigurarEquipo";
import { getImagenIslaUrl } from "../../../../service/file.service";

const ConfiguracionEquipo = ({ equipo, onUpdated, onConfirmado }) => {
    const [nombre, setNombre] = useState(equipo.nombre ?? "");
    const [islaSeleccionada, setIslaSeleccionada] = useState(
        equipo.isla?.id ? Number(equipo.isla.id) : null  // ✓ ya convierte
    );
            const [error, setError] = useState(null);
    const [saved, setSaved] = useState(false);
    const [hoveredIsla, setHoveredIsla] = useState(null);

    const { islas, loading: loadingIslas } = useIslas();
    const { configurarEquipo, loading: saving } = useConfigurarEquipo();

    const islaActual = islas.find((i) => i.id === islaSeleccionada) ?? null;

    const handleGuardar = async () => {
        if (!nombre.trim()) return setError("El nombre no puede estar vacío");
        if (!islaSeleccionada) return setError("Selecciona una isla");
        setError(null);
        try {
            const actualizado = await configurarEquipo(equipo.codigo, {
                nombre: nombre.trim(),
                idIsla: islaSeleccionada,
            });

            onUpdated(actualizado);
            setSaved(true);
            setTimeout(() => {
                setSaved(false);
                onConfirmado(); // ✅ redirige al panel de grupos
            }, 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={styles.wrapper}>
            {/* Header */}
            <div style={styles.header}>
                <Crown size={20} color="#fbbf24" />
                <h2 style={styles.headerTitle}>Configura tu equipo</h2>
                <span style={styles.grupoBadge}>Isla {equipo.grupo?.numero}</span>
            </div>

            {/* Nombre */}
            <div style={styles.section}>
                <label style={styles.label}>
                    <Pencil size={13} style={{ marginRight: 5 }} />
                    Nombre del equipo
                </label>
                <input
                    style={styles.input}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    maxLength={50}
                    placeholder="Ej: Los Tiburones"
                    onFocus={(e) => (e.target.style.borderColor = "#38bdf8")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.15)")}
                />
                <div style={styles.charCount}>{nombre.length}/50</div>
            </div>

            {/* Selector de isla */}
            <div style={styles.section}>
                <label style={styles.label}>
                    <MapPin size={13} style={{ marginRight: 5 }} />
                    Elige tu isla
                </label>

                {loadingIslas ? (
                    <div style={styles.skeletonGrid}>
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} style={styles.skeletonCard} />
                        ))}
                    </div>
                ) : (
                    <div style={styles.islaLayout}>
                        {/* Preview grande */}
                        <div style={styles.islaPreview}>
                            {islaActual ? (
                                <>
                                    <div style={{
                                        ...styles.previewImg,
                                        backgroundImage: `url("${getImagenIslaUrl(islaActual.codigo)}")`,
                                        backgroundSize: "contain",
                                        backgroundRepeat: "no-repeat",
                                        backgroundPosition: "center",
                                    }} />
                                    <div style={styles.previewNombre}>{islaActual.nombre}</div>
                                </>
                            ) : (
                                <div style={styles.previewEmpty}>
                                    <div style={{ fontSize: 32, lineHeight: 1 }}>🏝️</div>
                                    <div style={styles.previewEmptyText}>Elige una isla</div>
                                </div>
                            )}
                        </div>

                        {/* Miniaturas */}
                        <div style={styles.islasGrid}>
                            {islas.map((isla) => {
                                const selected = islaSeleccionada === isla.id;
                                const hovered = hoveredIsla === isla.id;
                                return (
                                    <button
                                        key={isla.id}
                                        style={{
                                            ...styles.islaThumb,
                                            ...(selected ? styles.islaThumbSelected : hovered ? styles.islaThumbHover : {}),
                                        }}
                                        onClick={() => setIslaSeleccionada(Number(isla.id))}
                                        onMouseEnter={() => setHoveredIsla(isla.id)}
                                        onMouseLeave={() => setHoveredIsla(null)}
                                        title={isla.nombre}
                                    >
                                        <div style={{
                                            ...styles.thumbImg,
                                            backgroundImage: `url("${getImagenIslaUrl(isla.codigo)}")`,
                                            backgroundSize: "contain",
                                            backgroundRepeat: "no-repeat",
                                            backgroundPosition: "center",
                                        }} />
                                        {selected && (
                                            <div style={styles.thumbCheck}>
                                                <Check size={10} color="white" strokeWidth={3} />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {error && <div style={styles.errorMsg}>{error}</div>}

            <button
                style={{
                    ...styles.saveBtn,
                    ...(saving || saved ? styles.saveBtnDisabled : {}),
                    ...(saved ? styles.saveBtnSuccess : {}),
                }}
                onClick={handleGuardar}
                disabled={saving || saved}
            >
                {saving ? "Guardando..." : saved ? "✓ ¡Guardado!" : "Confirmar equipo"}
            </button>

            <div style={styles.infoRow}>
                <Users size={13} color="#64748b" />
                <span style={styles.infoText}>{equipo.totalJugadores} jugadores en tu equipo</span>
                <span style={styles.codigoBadge}>#{equipo.codigo}</span>
            </div>

            <style>{pulseAnimation}</style>
        </div>
    );
};

const styles = {
    wrapper: { display: "flex", flexDirection: "column", gap: 22, maxWidth: 600, margin: "0 auto" },
    header: { display: "flex", alignItems: "center", gap: 10 },
    headerTitle: { color: "white", fontSize: 19, fontWeight: "700", flex: 1, margin: 0 },
    grupoBadge: { background: "rgba(56,189,248,0.12)", color: "#38bdf8", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: "600" },
    section: { display: "flex", flexDirection: "column", gap: 8 },
    label: { color: "#94a3b8", fontSize: 12, fontWeight: "600", display: "flex", alignItems: "center", textTransform: "uppercase", letterSpacing: 0.8 },
    input: { background: "rgba(255,255,255,0.07)", border: "1.5px solid rgba(255,255,255,0.15)", borderRadius: 12, padding: "12px 16px", color: "white", fontSize: 15, fontWeight: "600", outline: "none", transition: "border-color 0.2s", width: "100%", boxSizing: "border-box" },
    charCount: { color: "#475569", fontSize: 11, textAlign: "right" },

    islaLayout: { display: "flex", gap: 14, alignItems: "flex-start" },
    islaPreview: {
        flexShrink: 0, width: 300,
        background: "rgba(255,255,255,0.05)",
        border: "2px solid rgba(56,189,248,0.25)",
        borderRadius: 16, padding: "14px 10px",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        minHeight: 230, justifyContent: "center",
    },
    previewImg: { width: 280, height: 280, borderRadius: 10 },
    previewNombre: { color: "white", fontSize: 18, fontWeight: "600", textAlign: "center", lineHeight: 1.3 },
    previewEmpty: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8 },
    previewEmptyText: { color: "#475569", fontSize: 12, textAlign: "center" },

    islasGrid: { flex: 1, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 8 },
    islaThumb: {
        position: "relative", aspectRatio: "1",
        background: "rgba(255,255,255,0.05)",
        border: "2px solid rgba(255,255,255,0.08)",
        borderRadius: 12, padding: 7,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "all 0.15s ease", outline: "none",
    },
    islaThumbHover: { border: "2px solid rgba(56,189,248,0.45)", background: "rgba(56,189,248,0.06)", transform: "scale(1.06)" },
    islaThumbSelected: { border: "2px solid #38bdf8", background: "rgba(56,189,248,0.14)", boxShadow: "0 0 10px rgba(56,189,248,0.22)", transform: "scale(1.06)" },
    thumbImg: { width: "100%", height: "100%", borderRadius: 9, minHeight: 70 },
    thumbCheck: { position: "absolute", top: 3, right: 3, background: "#38bdf8", borderRadius: "50%", width: 15, height: 15, display: "flex", alignItems: "center", justifyContent: "center" },

    skeletonGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 8 },
    skeletonCard: { height: 90, borderRadius: 12, background: "rgba(255,255,255,0.06)", animation: "pulse 1.5s ease infinite" },

    saveBtn: { background: "linear-gradient(135deg, #0ea5e9, #6366f1)", color: "white", border: "none", borderRadius: 14, padding: "13px 28px", fontSize: 15, fontWeight: "700", cursor: "pointer", letterSpacing: 0.4, transition: "opacity 0.2s", width: "100%" },
    saveBtnDisabled: { opacity: 0.6, cursor: "not-allowed" },
    saveBtnSuccess: { background: "linear-gradient(135deg, #22c55e, #16a34a)" },
    errorMsg: { background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "10px 14px", color: "#fca5a5", fontSize: 13 },
    infoRow: { display: "flex", alignItems: "center", gap: 8, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.07)" },
    infoText: { color: "#475569", fontSize: 13, flex: 1 },
    codigoBadge: { color: "#334155", fontSize: 12,   },
};

const pulseAnimation = `
@keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 0.8; }
}
`;

export default ConfiguracionEquipo;