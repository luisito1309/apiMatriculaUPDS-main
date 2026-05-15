import { useEffect, useRef, useState } from "react";
import { useCrearMateriaOfertada } from "../hooks/useCrearMateriaOfertada";

const TURNOS = ["mañana", "medio_dia", "tarde", "noche"];
const TURNO_LABELS = {
    mañana: "Mañana",
    medio_dia: "Medio día",
    tarde: "Tarde",
    noche: "Noche",
};
const SISTEMAS = ["modular", "semestral"];

const ModalCrearMateriaOfertada = ({ visible, onClose, onCreated }) => {
    const [sistema, setSistema] = useState("modular");
    const [busquedaMateria, setBusquedaMateria] = useState("");
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    const inputMateriaRef = useRef(null);

    const {
        form,
        materias,
        periodos,
        loading,
        errors,
        handleChange,
        handleSubmit,
        cargarMaterias,
        cargarPeriodos,
        reset,
    } = useCrearMateriaOfertada(() => {
        onCreated?.();
        onClose();
    });

    // Cargar al abrir
    useEffect(() => {
        if (visible) {
            cargarMaterias();
            cargarPeriodos(sistema);
        }
    }, [visible]);

    // Recargar periodos al cambiar sistema
    useEffect(() => {
        if (visible) {
            cargarPeriodos(sistema);
            handleChange("idPeriodo", "");
        }
    }, [sistema]);

    // Auto-seleccionar periodo si solo hay uno
    useEffect(() => {
        if (periodos.length === 1) {
            handleChange("idPeriodo", periodos[0].id);
        }
    }, [periodos]);

    // Buscar materias con debounce
    useEffect(() => {
        const t = setTimeout(() => cargarMaterias(busquedaMateria), 300);
        return () => clearTimeout(t);
    }, [busquedaMateria]);

    if (!visible) return null;

    const handleClose = () => {
        reset();
        setBusquedaMateria("");
        setMostrarSugerencias(false);
        onClose();
    };

    const seleccionarMateria = (materia) => {
        handleChange("idMateria", materia.id);
        setBusquedaMateria(materia.nombreMateria);
        setMostrarSugerencias(false);
    };

    const field = (label, content, error) => (
        <div style={s.fieldWrap}>
            <label style={s.label}>{label}</label>
            {content}
            {error && (
                <span style={s.errMsg}>
                    {Array.isArray(error) ? error[0] : error}
                </span>
            )}
        </div>
    );

    return (
        <div style={s.overlay} onClick={handleClose}>
            <div style={s.modal} onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div style={s.header}>
                    <span style={s.title}>➕ Nueva Materia Ofertada</span>
                    <button style={s.closeBtn} onClick={handleClose}>
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div style={s.body}>
                    {/* Sistema */}
                    {field(
                        "Sistema académico",
                        <div style={s.btnGroup}>
                            {SISTEMAS.map((sis) => (
                                <button
                                    key={sis}
                                    style={
                                        sistema === sis
                                            ? s.btnActive
                                            : s.btnInactive
                                    }
                                    onClick={() => setSistema(sis)}
                                >
                                    {sis.charAt(0).toUpperCase() + sis.slice(1)}
                                </button>
                            ))}
                        </div>,
                    )}

                    {/* Materia — input con sugerencias */}
                    {field(
                        "Materia *",
                        <div style={{ position: "relative" }}>
                            <input
                                ref={inputMateriaRef}
                                style={s.input}
                                placeholder="Buscar materia..."
                                value={busquedaMateria}
                                onChange={(e) => {
                                    setBusquedaMateria(e.target.value);
                                    setMostrarSugerencias(true);
                                    if (!e.target.value)
                                        handleChange("idMateria", "");
                                }}
                                onFocus={() => setMostrarSugerencias(true)}
                                onBlur={() =>
                                    setTimeout(
                                        () => setMostrarSugerencias(false),
                                        150,
                                    )
                                }
                                autoComplete="off"
                            />
                            {/* Indicador de seleccionado */}
                            {form.idMateria && (
                                <span style={s.checkIcon}>✓</span>
                            )}
                            {/* Dropdown sugerencias */}
                            {mostrarSugerencias && materias.length > 0 && (
                                <div style={s.dropdown}>
                                    {materias.map((m) => (
                                        <div
                                            key={m.id}
                                            style={{
                                                ...s.dropdownItem,
                                                ...(form.idMateria === m.id
                                                    ? s.dropdownItemActive
                                                    : {}),
                                            }}
                                            onMouseDown={() =>
                                                seleccionarMateria(m)
                                            }
                                        >
                                            {m.nombreMateria}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>,
                        errors.idMateria,
                    )}

                    {/* Periodo — auto-marcado */}
                    {field(
                        "Período académico *",
                        periodos.length === 0 ? (
                            <div style={s.emptyPeriodo}>
                                ⚠️ No hay períodos activos para este mes
                            </div>
                        ) : (
                            <div style={s.periodoGroup}>
                                {periodos.map((p) => (
                                    <button
                                        key={p.id}
                                        style={
                                            form.idPeriodo == p.id
                                                ? s.periodoActive
                                                : s.periodoInactive
                                        }
                                        onClick={() =>
                                            handleChange("idPeriodo", p.id)
                                        }
                                    >
                                        <span style={s.periodoNombre}>
                                            {p.nombrePeriodo}
                                        </span>
                                        {p.temporada && (
                                            <span style={s.periodoTag}>
                                                {p.temporada}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        ),
                        errors.idPeriodo,
                    )}

                    {/* Turno */}
                    {field(
                        "Turno *",
                        <div style={s.btnGroup}>
                            {TURNOS.map((t) => (
                                <button
                                    key={t}
                                    style={
                                        form.turno === t
                                            ? s.btnActive
                                            : s.btnInactive
                                    }
                                    onClick={() => handleChange("turno", t)}
                                >
                                    {TURNO_LABELS[t]}
                                </button>
                            ))}
                        </div>,
                        errors.turno,
                    )}

                    {/* Fechas */}
                    <div style={s.row}>
                        {field(
                            "Fecha inicio *",
                            <input
                                style={s.input}
                                type="date"
                                value={
                                    form.fechaInicio ||
                                    new Date().toISOString().split("T")[0]
                                }
                                min={new Date().toISOString().split("T")[0]}
                                onChange={(e) =>
                                    handleChange("fechaInicio", e.target.value)
                                }
                            />,
                            errors.fechaInicio,
                        )}
                        {field(
                            "Fecha fin *",
                            <input
                                style={s.input}
                                type="date"
                                value={form.fechaFin}
                                onChange={(e) =>
                                    handleChange("fechaFin", e.target.value)
                                }
                            />,
                            errors.fechaFin,
                        )}
                    </div>

                    {/* Capacidad */}
                    {field(
                        "Capacidad *",
                        <input
                            style={s.input}
                            type="number"
                            min={1}
                            placeholder="Ej: 30"
                            value={form.capacidad}
                            onChange={(e) =>
                                handleChange("capacidad", e.target.value)
                            }
                        />,
                        errors.capacidad,
                    )}
                </div>

                {/* Footer */}
                <div style={s.footer}>
                    <button
                        style={s.cancelBtn}
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Cancelar
                    </button>
                    <button
                        style={loading ? s.submitBtnDisabled : s.submitBtn}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Guardando..." : "✓ Crear materia"}
                    </button>
                </div>
            </div>
        </div>
    );
};

const s = {
    overlay: {
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    modal: {
        background: "#0f172a",
        border: "1px solid rgba(0,229,255,0.25)",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "560px",
        maxHeight: "90vh",
        overflowY: "auto",
        boxShadow: "0 0 40px rgba(0,229,255,0.15)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 24px",
        borderBottom: "1px solid rgba(0,229,255,0.15)",
    },
    title: { color: "#00e5ff", fontWeight: 700, fontSize: "16px" },
    closeBtn: {
        background: "none",
        border: "none",
        color: "#94a3b8",
        fontSize: "18px",
        cursor: "pointer",
    },
    body: {
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },
    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "12px",
        padding: "16px 24px",
        borderTop: "1px solid rgba(0,229,255,0.1)",
    },
    row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
    fieldWrap: { display: "flex", flexDirection: "column", gap: "6px" },
    label: { color: "#94a3b8", fontSize: "13px", fontWeight: 500 },
    input: {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(0,229,255,0.2)",
        borderRadius: "8px",
        color: "#e2e8f0",
        padding: "10px 12px",
        fontSize: "14px",
        outline: "none",
        width: "100%",
        boxSizing: "border-box",
        colorScheme: "dark", // ✅ esto hace que el dropdown del select sea oscuro
    },
    errMsg: { color: "#f87171", fontSize: "12px" },
    btnGroup: { display: "flex", gap: "8px" },
    btnActive: {
        flex: 1,
        padding: "8px",
        borderRadius: "8px",
        cursor: "pointer",
        background: "rgba(0,229,255,0.15)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        fontWeight: 600,
        fontSize: "13px",
    },
    btnInactive: {
        flex: 1,
        padding: "8px",
        borderRadius: "8px",
        cursor: "pointer",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#64748b",
        fontSize: "13px",
    },
    // Periodo como botones seleccionables
    periodoGroup: { display: "flex", flexDirection: "column", gap: "8px" },
    periodoActive: {
        padding: "10px 14px",
        borderRadius: "8px",
        cursor: "pointer",
        textAlign: "left",
        background: "rgba(0,229,255,0.12)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        fontWeight: 600,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    periodoInactive: {
        padding: "10px 14px",
        borderRadius: "8px",
        cursor: "pointer",
        textAlign: "left",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#94a3b8",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    periodoNombre: { fontSize: "13px", fontWeight: 500 },
    periodoTag: {
        fontSize: "11px",
        padding: "2px 8px",
        borderRadius: "20px",
        background: "rgba(255,255,255,0.08)",
        color: "#64748b",
        textTransform: "capitalize",
    },
    emptyPeriodo: {
        color: "#f59e0b",
        fontSize: "13px",
        padding: "10px",
        background: "rgba(245,158,11,0.08)",
        borderRadius: "8px",
        border: "1px solid rgba(245,158,11,0.2)",
    },
    // Autocomplete materia
    checkIcon: {
        position: "absolute",
        right: "12px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#00e5ff",
        fontSize: "14px",
    },
    dropdown: {
        position: "absolute",
        top: "calc(100% + 4px)",
        left: 0,
        right: 0,
        background: "#1e293b",
        border: "1px solid rgba(0,229,255,0.2)",
        borderRadius: "8px",
        zIndex: 100,
        maxHeight: "180px",
        overflowY: "auto",
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
    },
    dropdownItem: {
        padding: "10px 14px",
        cursor: "pointer",
        fontSize: "13px",
        color: "#e2e8f0",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        transition: "background 0.15s",
    },
    dropdownItemActive: {
        background: "rgba(0,229,255,0.1)",
        color: "#00e5ff",
    },
    cancelBtn: {
        padding: "10px 20px",
        borderRadius: "8px",
        cursor: "pointer",
        background: "transparent",
        border: "1px solid #334155",
        color: "#94a3b8",
    },
    submitBtn: {
        padding: "10px 24px",
        borderRadius: "8px",
        cursor: "pointer",
        background: "rgba(0,229,255,0.15)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        fontWeight: 700,
        boxShadow: "0 0 12px rgba(0,229,255,0.2)",
    },
    submitBtnDisabled: {
        padding: "10px 24px",
        borderRadius: "8px",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid #334155",
        color: "#475569",
        cursor: "not-allowed",
    },
};

export default ModalCrearMateriaOfertada;
