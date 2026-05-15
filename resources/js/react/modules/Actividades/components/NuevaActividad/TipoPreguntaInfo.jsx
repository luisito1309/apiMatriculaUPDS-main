import { Info } from "lucide-react";

const infoTipo = {
    opcion_multiple:
        "Agrega hasta 4 opciones. Puedes marcar un máximo de 2 correctas. Ideal para testear conocimientos puntuales.",
    verdadero_falso:
        "Solo dos opciones: Verdadero o Falso. Rápido y directo para evaluar conceptos concretos.",
    abierta:
        "Respuesta de texto libre. El sistema evaluará si el texto ingresado coincide exactamente con la respuesta esperada.",
    emparejar3D:
        "Carga un modelo 3D y marca pines sobre él. El estudiante deberá emparejar cada pin con su descripción correspondiente.",
};

const styles = {
    tipoInfoCard: {
        position: "absolute",
        top: "55px",
        right: "15px",
        zIndex: 10,
        backgroundColor: "#1a1a1a",
        border: "1px solid #00d1ff",
        borderRadius: "8px",
        padding: "12px",
        width: "280px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.4)",
    },
    tipoInfoHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "5px",
    },
    tipoInfoTitle: {
        color: "#00d1ff",
        fontSize: "0.85rem",
        fontWeight: "bold",
        textTransform: "uppercase",
    },
    tipoInfoText: {
        margin: 0,
        fontSize: "0.85rem",
        color: "#ccc",
        lineHeight: "1.4",
    },
};

export default function TipoPreguntaInfo({ tipo, show }) {
    if (!show || !tipo) return null;

    return (
        <div style={styles.tipoInfoCard}>
            <div style={styles.tipoInfoHeader}>
                <Info size={16} color="#00d1ff" />
                <span style={styles.tipoInfoTitle}>¿Cómo funciona?</span>
            </div>
            <p style={styles.tipoInfoText}>
                {infoTipo[tipo] || "Selecciona un tipo de pregunta válido."}
            </p>
        </div>
    );
}
