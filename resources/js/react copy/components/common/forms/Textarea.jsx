import React from "react";
import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const SIZES = {
    sm: { fontSize: "0.9rem", padding: "8px" },
    md: { fontSize: "1rem", padding: "12px" },
    lg: { fontSize: "1.2rem", padding: "14px" },
};

export default function Textarea({
    label,
    name,
    value,
    onChange,
    rows = 4,
    placeholder = "",
    error = "",
    disabled = false,
    required = false,
    size = "auto", // Ahora sí está definido aquí
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();

    // Lógica de tamaño responsivo
    const responsiveSize =
        size !== "auto"
            ? size
            : isMobile
                ? "sm"
                : isTablet
                    ? "md"
                    : "lg";

    const sizeConfig = SIZES[responsiveSize];

    return (
        <div className="flex flex-col w-full mb-4">
            {label && (
                <label
                    htmlFor={name}
                    className="font-semibold mb-1.5"
                    style={{
                        color: theme.text,
                        fontSize: sizeConfig.fontSize, 
                    }}
                >
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <textarea
                id={name}
                name={name}
                rows={rows}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                style={{
                    fontSize: sizeConfig.fontSize,
                    padding: sizeConfig.padding,
                    borderRadius: "0.75rem",
                    border: `2px solid ${error ? "#ef4444" : theme.textMuted}`,
                    background: theme.surface,
                    color: theme.text,
                    width: "100%",
                    resize: "vertical",
                    transition: "all 0.2s ease-in-out", 
                }}
                className="focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />

            {error && (
                <span className="text-red-500 text-xs mt-1 ml-1 font-sans">
                    {error}
                </span>
            )}
        </div>
    );
}