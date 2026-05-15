import { Download } from "lucide-react";

export default function ButtonDescargar({
    children,
    showText = false, // 👈 opcional: mostrar texto o solo icono
    onClick,
    type = "button",
    style = {},
}) {
    const styles = {
        background: "rgb(59, 130, 246)", // 👈 azul (acción informativa/descarga)
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        border: "1px solid #2e3131",
        color: "#000",
        padding: "10px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: 700,
        fontSize: "1rem",
        ...style,
    };

    return (
        <button type={type} onClick={onClick} style={styles}>
            <Download size={18} />
            {showText && <span>{children}</span>}
        </button>
    );
}
