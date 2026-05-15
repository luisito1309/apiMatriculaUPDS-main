import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

const VARIANTS = {
    h1: {
        mobile: "1.8rem", // ✅ reducido en móvil
        tablet: "2rem",
        desktop: "2.5rem",
        weight: "800",
    },
    h2: {
        mobile: "1.4rem",
        tablet: "1.8rem",
        desktop: "2rem",
        weight: "600",
    },
    h3: {
        mobile: "1.1rem",
        tablet: "1.3rem",
        desktop: "1.5rem",
        weight: "600",
    },
    p: {
        // ✅ AGREGADO — faltaba y se usa en Login
        mobile: "0.85rem",
        tablet: "0.95rem",
        desktop: "1rem",
        weight: "400",
    },
    body: {
        mobile: "0.9rem",
        tablet: "1rem",
        desktop: "1.1rem",
        weight: "400",
    },
    small: {
        // ✅ AGREGADO — útil para textos secundarios
        mobile: "0.75rem",
        tablet: "0.8rem",
        desktop: "0.85rem",
        weight: "400",
    },
};

export default function Typography({
    children,
    variant = "body",
    className = "",
    htmlFor,
    style = {},
    ...props
}) {
    const { theme } = useTheme();
    const device = useDevice();

    const deviceType = device.isMobile
        ? "mobile"
        : device.isTablet
          ? "tablet"
          : "desktop";

    const config = VARIANTS[variant] || VARIANTS.body;

    const dynamicStyle = {
        fontSize: config[deviceType],
        fontWeight: config.weight,
        color: theme.text,
        margin: "0 0 0.5rem 0", // ✅ margen consistente entre variantes
        lineHeight: "1.4", // ✅ mejor legibilidad
        ...style, // ✅ el style del usuario siempre gana
    };

    // ✅ p y body renderizan como <p>, small como <span>, h1-h3 como su etiqueta
    const Component = variant.startsWith("h")
        ? variant
        : variant === "small"
          ? "span"
          : "p";

    return (
        <Component style={dynamicStyle} className={className} {...props}>
            {children}
        </Component>
    );
}
