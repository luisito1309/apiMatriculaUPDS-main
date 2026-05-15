import Button  from "../../../components/common/ui/Button";

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1100,
    },
    modal: {
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        width: "90%",
        maxWidth: 400,
    },
    title: { fontSize: 18, fontWeight: 600, marginBottom: 8 },
    msg: { fontSize: 14, color: "#444", marginBottom: 16 },
    actions: { display: "flex", gap: 8, justifyContent: "flex-end" },
};

const ModalConfirmacion = ({
    open,
    title,
    message,
    onConfirm,
    onCancel,
    loading,
}) => {
    if (!open) return null;

    return (
        <div style={styles.overlay} onClick={onCancel}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.title}>{title}</div>
                <div style={styles.msg}>{message}</div>
                <div style={styles.actions}>
                    <Button
                        variant="secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>
                    <Button onClick={onConfirm} disabled={loading}>
                        {loading ? "..." : "Confirmar"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ModalConfirmacion;
