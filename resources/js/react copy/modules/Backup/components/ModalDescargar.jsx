import { useEffect, useState } from "react";
import  Button  from "../../../components/common/ui/Button";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: 16,
    },
    modal: {
        background: "#0a1337",
        borderRadius: 12,
        padding: 24,
        width: "100%",
        maxWidth: 480,
        maxHeight: "90vh",
        overflowY: "auto", 
    },
    title: { fontSize: 18, fontWeight: 600, marginBottom: 4 },
    subtitle: { fontSize: 13, color: "#666", marginBottom: 16 },
    field: { marginBottom: 14 },
    label: { display: "block", fontSize: 13, marginBottom: 4, fontWeight: 500 },
    input: {
        width: "100%",
        padding: "10px 12px",
        border: "1px solid #d1d5db",
        borderRadius: 8,
        fontSize: 14,
        boxSizing: "border-box",
    },
    archivoInfo: {
        background: "#f3f4f6ab",
        padding: 10,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 16,
        wordBreak: "break-all",
        color: "black"
    },
    error: {
        background: "#fee2e2",
        border: "1px solid #fca5a5",
        color: "#991b1b",
        padding: 12,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
    },
    info: {
        background: "#eff6ff",
        border: "1px solid #93c5fd",
        color: "#1e40af",
        padding: 12,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
    },
    toggle: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        color: "#4f46e5",
        cursor: "pointer",
        marginBottom: 8,
        userSelect: "none",
    },
    actions: {
        display: "flex",
        gap: 8,
        justifyContent: "flex-end",
        marginTop: 16,
    },
};

const ModalDescargar = ({ open, onClose, onConfirm, loading, error, clearError, archivo }) => {
    const [password, setPassword] = useState("");
    const [claveMaestra, setClaveMaestra] = useState("");
    const [mostrarClave, setMostrarClave] = useState(false);

    useEffect(() => {
        if (!open) {
            setPassword("");
            setClaveMaestra("");
            setMostrarClave(false);
            clearError?.();
        }
    }, [open, clearError]);

    // Detecta si el backend pidió clave maestra
    useEffect(() => {
        if (error?.message?.toLowerCase().includes("firma") ||
            error?.message?.toLowerCase().includes("clave maestra")) {
            setMostrarClave(true);
        }
    }, [error]);

    if (!open || !archivo) return null;

    const handleSubmit = () => {
        if (!password) return;
        onConfirm({
            nombreArchivo: archivo.nombre,
            password,
            claveMaestra: mostrarClave ? claveMaestra : null,
        });
    };

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.title}>Descargar copia de seguridad</div>
                <div style={styles.subtitle}>Confirma tu identidad para descargar el archivo</div>

                <div style={styles.archivoInfo}>
                    📄 <strong>{archivo.nombre}</strong>
                    <div style={{ marginTop: 4, color: "#666" }}>
                        {archivo.tamaño} • {archivo.fechaCreacion}
                    </div>
                </div>

                {error && <div style={styles.error}><strong>Error:</strong> {error.message}</div>}

                {mostrarClave && !error && (
                    <div style={styles.info}>
                        Este archivo no tiene firma válida del sistema. Ingresa la clave maestra para descargarlo.
                    </div>
                )}

                <div style={styles.field}>
                    <label style={styles.label}>Tu contraseña actual *</label>
                    <input
                        type="password"
                        style={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="current-password"
                    />
                </div>

                <div style={styles.toggle} onClick={() => setMostrarClave(!mostrarClave)}>
                    <input type="checkbox" checked={mostrarClave} readOnly />
                    El archivo es externo (requiere clave maestra)
                </div>

                {mostrarClave && (
                    <div style={styles.field}>
                        <label style={styles.label}>Clave maestra *</label>
                        <input
                            type="password"
                            style={styles.input}
                            value={claveMaestra}
                            onChange={(e) => setClaveMaestra(e.target.value)}
                            placeholder="••••••••"
                            autoComplete="off"
                        />
                    </div>
                )}

                <div style={styles.actions}>
                    <Button variant="secondary" onClick={onClose} disabled={loading}>Cancelar</Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={loading || !password || (mostrarClave && !claveMaestra)}
                    >
                        {loading ? "Descargando..." : "Descargar"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ModalDescargar;