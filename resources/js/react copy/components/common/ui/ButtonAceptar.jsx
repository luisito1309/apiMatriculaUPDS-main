import { Check } from "lucide-react";

export default function ButtonAceptar({
    children,
    showText = false, // 👈 opcional: mostrar texto o solo icono
    onClick,
    type = "button",
    style = {},
}) {
    const styles = {
        background: "rgb(34, 197, 94)", // 👈 verde más fuerte (acción positiva)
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
            <Check size={18} />
            {showText && <span>{children}</span>}
             
        </button>
    );
}