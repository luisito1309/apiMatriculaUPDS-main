import { useState } from "react";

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
    },
    modal: {
        background: "#0a1337",
        borderRadius: 12,
        padding: 24,
        width: "90%",
        maxWidth: 480,
    },
    title: { fontSize: 18, fontWeight: 600, marginBottom: 16 },
    field: { marginBottom: 12 },
    label: { display: "block", fontSize: 13, marginBottom: 4, fontWeight: 500 },
    input: {
        width: "100%",
        padding: "10px 12px",
        border: "1px solid #d1d5db",
        borderRadius: 8,
        fontSize: 14,
    },
    actions: {
        display: "flex",
        gap: 8,
        justifyContent: "flex-end",
        marginTop: 16,
    },
};

const ModalGenerarRango = ({ open, onClose, onConfirm, loading }) => {
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");

    if (!open) return null;

    const handleSubmit = () => {
        if (!desde || !hasta) return;
        onConfirm({ desde, hasta });
    };

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.title}>Generar backup por rango</div>

                <div style={styles.field}>
                    <label style={styles.label}>Desde</label>
                    <input
                        type="date"
                        style={styles.input}
                        value={desde}
                        onChange={(e) => setDesde(e.target.value)}
                    />
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Hasta</label>
                    <input
                        type="date"
                        style={styles.input}
                        value={hasta}
                        onChange={(e) => setHasta(e.target.value)}
                        min={desde}
                    />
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
                        onClick={() => onConfirm(mes)}
                        disabled={loading}
                    >
                        {loading ? "Generando..." : "Aceptar"}
                    </ButtonAceptar>
                </div>
            </div>
        </div>
    );
};

export default ModalGenerarRango;
