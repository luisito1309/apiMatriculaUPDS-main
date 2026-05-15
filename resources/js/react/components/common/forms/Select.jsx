import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const SIZES = {
    sm: { fontSize: "0.85rem", padding: "8px" },
    md: { fontSize: "0.95rem", padding: "10px" },
    lg: { fontSize: "1.1rem", padding: "12px" },
};

export default function Select({
    label,
    name,
    value,
    onChange,
    options = [],
    placeholder = "Seleccione una opción",
    size = "auto",
    required = false,
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();

    const responsiveSize =
        size !== "auto" ? size : isMobile ? "sm" : isTablet ? "md" : "lg";
    const sizeConfig = SIZES[responsiveSize];

    return (
        <div className="w-full group">
            {label && (
                <label
                    htmlFor={name}
                    className="font-semibold mb-1.5 transition-colors group-focus-within:text-blue-400"
                    style={{
                        color: theme.text,
                        fontSize: sizeConfig.fontSize, 
                    }}
                >
                    {label}{" "}
                    {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <div className="relative w-full">
                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    style={{
                        fontSize: sizeConfig.fontSize,
                        padding: sizeConfig.padding,
                        borderRadius: "0.75rem",
                        border: `2px solid ${theme.textMuted}`,
                        background: theme.surface,
                        color: theme.text,
                        width: "100%", // ← ocupa el contenedor padre
                        appearance: "none",
                        transition: "all 0.2s ease-in-out",
                        cursor: "pointer",
                    }}
                    className="focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                >
                    <option value="" disabled>
                        {placeholder}
                    </option>
                    {options.map((o) => (
                        <option
                            key={o.value}
                            value={o.value}
                            style={{
                                background: theme.surface,
                                color: theme.text,
                            }}
                        >
                            {o.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
