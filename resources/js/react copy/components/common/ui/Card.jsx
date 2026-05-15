import React from "react";

const VARIANTS = {
    default: "bg-white",
    soft: "bg-gray-50",
    bordered: "bg-white border border-gray-200",
    // Cambio aquí: blanco muy transparente para el efecto cristal sobre fondo oscuro
    glass: "bg-white/5 backdrop-blur-md border border-white/10",
};

const SHADOWS = {
    none: "",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
};

const SIZES = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    full: "w-full",
};

const PADDING = {
    sm: "p-3",
    md: "p-5",
    lg: "p-7",
};

export default function Card({
    children,
    variant = "default",
    shadow = "sm",
    size = "full",
    padding = "md",
    hoverable = false,
    className = "",
    onClick
}) {
    return (
        <div
            onClick={onClick}
            className={`
        rounded-xl transition
        ${VARIANTS[variant]}
        ${SHADOWS[shadow]}
        ${SIZES[size]}
        ${PADDING[padding]}
        ${hoverable ? "hover:shadow-lg" : ""}
        ${className}
      `}
        >
            {children}
        </div>
    );
}
