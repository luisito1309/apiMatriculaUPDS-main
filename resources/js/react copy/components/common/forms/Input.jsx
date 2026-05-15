import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const SIZES = {
    sm: { fontSize: "0.85rem", padding: "8px 10px" },
    md: { fontSize: "1rem", padding: "10px 12px" },
    lg: { fontSize: "1.1rem", padding: "12px 14px" },
};

export default function Input({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder = "",
    error = "",
    disabled = false,
    required = false,
    size = "auto",
    style = {},
    ...rest
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();

    const responsiveSize =
        size !== "auto" ? size : isMobile ? "sm" : isTablet ? "md" : "lg";

    const sizeConfig = SIZES[responsiveSize];

    const formatNumber = (val) => {
        if (!val && val !== 0) return "";
        const stringValue = val.toString().replace(/\D/g, "");
        return stringValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    const handleChange = (e) => {
        if (type === "number") {
            const rawValue = e.target.value.replace(/\./g, "");
            if (!isNaN(rawValue) || rawValue === "") {
                e.target.value = rawValue;
                onChange(e);
            }
        } else {
            onChange(e);
        }
    };

    const displayValue = type === "number" ? formatNumber(value) : value;

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                marginBottom: isMobile ? "12px" : "16px", // ✅ menos espacio en móvil
            }}
        >
            {label && (
                <label
                    htmlFor={name}
                    style={{
                        fontSize: sizeConfig.fontSize,
                        color: theme.text,
                        fontWeight: 600,
                        marginBottom: "8px",
                    }}
                >
                    {label}{" "}
                    {required && <span style={{ color: "#ef4444" }}>*</span>}
                </label>
            )}

            <input
                id={name}
                name={name}
                type={type === "number" ? "text" : type}
                value={displayValue}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={disabled}
                {...rest}
                style={{
                    fontSize: sizeConfig.fontSize,
                    padding: sizeConfig.padding,
                    borderRadius: "0.75rem",
                    border: `2px solid ${error ? "#ef4444" : theme.textMuted}`, // ✅ borde rojo si hay error
                    background: disabled ? theme.surface + "80" : theme.surface, // ✅ opaco si disabled
                    color: theme.text,
                    width: "100%", // ✅ antes era 95%, ahora ocupa todo
                    boxSizing: "border-box", // ✅ evita desborde
                    transition: "all 0.2s ease",
                    cursor: disabled ? "not-allowed" : "text", // ✅ cursor según estado
                    outline: "none",
                    ...style,
                }}
            />

            {error && (
                <span
                    style={{
                        color: "#ef4444",
                        fontSize: "12px",
                        marginTop: "4px",
                    }}
                >
                    {error}
                </span>
            )}
        </div>
    );
}
