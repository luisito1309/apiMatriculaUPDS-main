import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";
import { usePermission } from "../../../hooks/usePermission";

const SIZES = {
    sm: { padding: "6px 12px", fontSize: "0.8rem" },
    md: { padding: "10px 18px", fontSize: "1rem" },
    lg: { padding: "14px 24px", fontSize: "1.2rem" },
};
const SIZES_MOBILE = {
    sm: { padding: "5px 10px", fontSize: "0.75rem" },
    md: { padding: "8px 14px", fontSize: "0.9rem" },
    lg: { padding: "10px 18px", fontSize: "1rem" },
};
const SIZES_TABLET = {
    sm: { padding: "6px 11px", fontSize: "0.78rem" },
    md: { padding: "9px 16px", fontSize: "0.95rem" },
    lg: { padding: "12px 20px", fontSize: "1.1rem" },
};

export default function ButtonNuevo({
    children,
    size = "md",
    fullWidth = false,
    onClick,
    type = "button",
    disabled = false,
    permission = "", // ✅ permiso requerido
    role = "", // ✅ rol requerido (opcional)
    style = {},
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();
    const { hasPermission, hasRole } = usePermission();

    // ✅ Si no cumple permiso o rol → no renderizar
    if (permission && !hasPermission(permission)) return null;
    if (role && !hasRole(role)) return null;

    const sizeTable = isMobile ? SIZES_MOBILE : isTablet ? SIZES_TABLET : SIZES;
    const sizeConfig = sizeTable[size] || sizeTable.md;

    const styles = {
        width: fullWidth ? "100%" : "auto",
        background: "rgba(0,229,255,0.1)",
        transition: "all 0.3s ease",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        padding: sizeConfig.padding,
        fontSize: sizeConfig.fontSize,
        borderRadius: "10px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        fontWeight: 700,
        boxShadow: "0 0 12px rgba(0,229,255,0.2)",
        margin: "2vh",
        ...style,
    };

    return (
        <button
            type={type}
            onClick={disabled ? undefined : onClick}
            disabled={disabled}
            style={styles}
            className="hover:opacity-80 active:scale-95"
        >
            {children}
        </button>
    );
}
