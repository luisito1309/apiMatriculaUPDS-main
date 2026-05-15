import { useState } from "react";
import ButtonAceptar from "../../../components/common/ui/ButtonAceptar";
import ButtonCancelar from "../../../components/common/ui/ButtonCancelar";
const MESES = [
    { value: 1, label: "Enero" },
    { value: 2, label: "Febrero" },
    { value: 3, label: "Marzo" },
    { value: 4, label: "Abril" },
    { value: 5, label: "Mayo" },
    { value: 6, label: "Junio" },
    { value: 7, label: "Julio" },
    { value: 8, label: "Agosto" },
    { value: 9, label: "Septiembre" },
    { value: 10, label: "Octubre" },
    { value: 11, label: "Noviembre" },
    { value: 12, label: "Diciembre" },
];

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
        maxWidth: 420,
    },
    title: { fontSize: 18, fontWeight: 600, marginBottom: 16 },
    select: {
        width: "100%",
        padding: "10px 12px",
        border: "1px solid #d1d5db",
        borderRadius: 8,
        fontSize: 14,
        marginBottom: 16,
    },
    actions: { display: "flex", gap: 8, justifyContent: "flex-end" },
};

const ModalGenerarMensual = ({ open, onClose, onConfirm, loading }) => {
    const [mes, setMes] = useState(new Date().getMonth() + 1);

    if (!open) return null;

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.title}>Generar backup mensual</div>

                <select
                    style={styles.select}
                    value={mes}
                    onChange={(e) => setMes(Number(e.target.value))}
                >
                    {MESES.map((m) => (
                        <option key={m.value} value={m.value}>
                            {m.label}
                        </option>
                    ))}
                </select>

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

export default ModalGenerarMensual;
