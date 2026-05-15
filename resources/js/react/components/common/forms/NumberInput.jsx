import React from "react";
import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const SIZES = {
    sm: { fontSize: "0.85rem", padding: "8px" },
    md: { fontSize: "0.95rem", padding: "10px" },
    lg: { fontSize: "1.1rem", padding: "12px" },
};

export default function NumberInput({
    label,
    name,
    value,
    onChange,
    min,
    max,
    step = 1,
    size = "auto"
}) {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();

    const responsiveSize = size !== "auto" ? size : isMobile ? "sm" : isTablet ? "md" : "lg";
    const sizeConfig = SIZES[responsiveSize];

    return (
        <div className="w-full group"> {/* QUITAR flex-col */}
            {label && (
                <label
                    htmlFor={name}
                    className="font-semibold mb-1.5 transition-colors group-focus-within:text-blue-400"
                    style={{ color: theme.text, fontSize: sizeConfig.fontSize }}
                >
                    {label}
                </label>
            )}

            <input
                id={name}
                type="number"
                name={name}
                value={value}
                min={min}
                max={max}
                step={step}
                onFocus={(e) => e.target.select()}
                onChange={(e) => onChange(Number(e.target.value))}
                style={{
                    fontSize: sizeConfig.fontSize,
                    padding: sizeConfig.padding,
                    borderRadius: "0.75rem",
                    border: `2px solid ${theme.textMuted}`,
                    background: theme.surface,
                    color: theme.text,
                    width: "15vh",  // <- crucial para que ocupe la columna
                    transition: "all 0.2s ease-in-out", 
                }}
                className="focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
        </div>
    );
}