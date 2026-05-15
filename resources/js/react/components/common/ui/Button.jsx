import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const SIZES = {
    sm: { padding: "6px 12px", fontSize: "0.8rem" },
    md: { padding: "10px 18px", fontSize: "1rem" },
    lg: { padding: "14px 24px", fontSize: "1.2rem" },
};

// ✅ Tamaños reducidos para móvil
const SIZES_MOBILE = {
    sm: { padding: "5px 10px", fontSize: "0.75rem" },
    md: { padding: "8px 14px", fontSize: "0.9rem" },
    lg: { padding: "10px 18px", fontSize: "1rem" },
};

// ✅ Tamaños intermedios para tablet
const SIZES_TABLET = {
    sm: { padding: "6px 11px", fontSize: "0.78rem" },
    md: { padding: "9px 16px", fontSize: "0.95rem" },
    lg: { padding: "12px 20px", fontSize: "1.1rem" },
};

export default function Button({
    children,
    variant = "primary",
    size = "md", // ✅ default md en lugar de "auto"
    fullWidth = false,
    onClick,
    type = "button",
    disabled = false, // ✅ AGREGADO — faltaba
    style = {},
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();

    // ✅ Selecciona tabla de tamaños según dispositivo
    const sizeTable = isMobile ? SIZES_MOBILE : isTablet ? SIZES_TABLET : SIZES;

    const sizeConfig = sizeTable[size] || sizeTable.md;

    const buttonStyle = {
        width: fullWidth ? "100%" : "auto",
        padding: sizeConfig.padding,
        fontSize: sizeConfig.fontSize,
        borderRadius: "0.75rem",
        cursor: disabled ? "not-allowed" : "pointer", // ✅
        opacity: disabled ? 0.6 : 1, // ✅
        border: variant === "ghost" ? `1px solid ${theme.text}` : "none",
        backgroundColor: theme.transparent,
        color: theme.text,
        boxShadow: variant === "primary" ? `0 0 10px ${theme.text}66` : "none",
        transition: "all 0.3s ease",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
    };

    return (
        <button
            type={type}
            onClick={disabled ? undefined : onClick} // ✅ no dispara si disabled
            disabled={disabled}
            style={buttonStyle}
            className="hover:opacity-80 active:scale-95"
        >
            {children}
        </button>
    );
}
