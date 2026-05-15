import { useEffect, useState } from "react";
import Button from "../../../components/common/ui/Button";
import ButtonAceptar from "../../../components/common/ui/ButtonAceptar";
import ButtonCancelar from "../../../components/common/ui/ButtonCancelar";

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
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        width: "100%",
        maxWidth: 520,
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
    fileInput: { fontSize: 14 },
    warning: {
        background: "#fef3c7",
        border: "1px solid #fbbf24",
        color: "#78350f",
        padding: 12,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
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
    archivoInfo: {
        background: "#f3f4f6",
        padding: 10,
        borderRadius: 8,
        fontSize: 13,
        marginBottom: 12,
        wordBreak: "break-all",
        color: "black"
    },
};

const ModalRestaurar = ({
    open,
    onClose,
    onConfirm,
    loading,
    error,
    clearError,
    archivoSeleccionado,
}) => {
    const [archivo, setArchivo] = useState(null);
    const [password, setPassword] = useState("");
    const [claveMaestra, setClaveMaestra] = useState("");
    const [mostrarClave, setMostrarClave] = useState(false);
    const [forceReplace, setForceReplace] = useState(false);

    useEffect(() => {
        if (!open) {
            setArchivo(null);
            setPassword("");
            setClaveMaestra("");
            setMostrarClave(false);
            setForceReplace(false);
            clearError?.();
        }
    }, [open, clearError]);

    if (!open) return null;

    const handleSubmit = () => {
        if (!password) return;
        if (!archivoSeleccionado && !archivo) return;

        onConfirm({
            archivo: archivo || null,
            nombreArchivo: archivoSeleccionado || null,
            password,
            claveMaestra: mostrarClave ? claveMaestra : null,
            forceReplace,
        });
    };

    const necesitaClaveMaestra =
        error?.code === 403 || error?.message?.toLowerCase().includes("firma");

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.title}>Restaurar copia de seguridad</div>
                <div style={styles.subtitle}>
                    Esta acción modificará la base de datos
                </div>

                <div style={styles.warning}>
                    ⚠️ La restauración puede sobrescribir datos. Asegúrate de
                    tener un backup reciente antes de continuar.
                </div>

                {error && (
                    <div style={styles.error}>
                        <strong>Error:</strong> {error.message}
                        {necesitaClaveMaestra && (
                            <div style={{ marginTop: 8 }}>
                                Si el archivo proviene de fuera del sistema,
                                activa la clave maestra abajo.
                            </div>
                        )}
                    </div>
                )}

                {archivoSeleccionado ? (
                    <div style={styles.archivoInfo}>
                        📄 <strong>Archivo:</strong> {archivoSeleccionado}
                    </div>
                ) : (
                    <div style={styles.field}>
                        <label style={styles.label}>Archivo .sql</label>
                        <input
                            type="file"
                            accept=".sql"
                            style={styles.fileInput}
                            onChange={(e) => setArchivo(e.target.files[0])}
                        />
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

                <div
                    style={styles.toggle}
                    onClick={() => setMostrarClave(!mostrarClave)}
                >
                    <input type="checkbox" checked={mostrarClave} readOnly />
                    Restaurar archivo externo (requiere clave maestra)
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

                <div
                    style={styles.toggle}
                    onClick={() => setForceReplace(!forceReplace)}
                >
                    <input type="checkbox" checked={forceReplace} readOnly />
                    Forzar reemplazo (REPLACE INTO en lugar de INSERT)
                </div>

                <div style={styles.actions}>
                    <ButtonCancelar
                        showText 
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar
                    </ButtonCancelar>

                    <ButtonAceptar
                        showText
                        onClick={handleSubmit}
                        disabled={
                            loading ||
                            !password ||
                            (!archivo && !archivoSeleccionado) ||
                            (mostrarClave && !claveMaestra)
                        }
                    >
                        {loading ? "Restaurando..." : "Aceptar"}
                    </ButtonAceptar>
                </div>
            </div>
        </div>
    );
};

export default ModalRestaurar;
