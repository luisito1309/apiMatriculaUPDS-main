import { Trash2 } from "lucide-react";
import { usePermission } from "../../../hooks/usePermission";

export default function ButtonEliminar({
    children,
    showText = false,
    onClick,
    type = "button",
    permission = "",
    role = "",
    style = {},
}) {
    const { hasPermission, hasRole } = usePermission();

    if (permission && !hasPermission(permission)) return null;
    if (role && !hasRole(role)) return null;

    const styles = {
        background: "#ff4d4f",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        border: "1px solid #b71c1c",
        color: "#fff",
        padding: "10px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: 700,
        fontSize: "1rem",
        transition: "all 0.2s ease",
        ...style,
    };

    return (
        <button
            type={type}
            onClick={onClick}
            style={styles}
            className="hover:opacity-80 active:scale-95"
        >
            <Trash2 size={18} />
            {showText && <span>{children}</span>}
        </button>
    );
}
