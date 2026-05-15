import { useState } from "react";
import { useDevice } from "../../../hooks/useDevice"; // ✅ AGREGADO

const SIZE_LOGO = {
    sm: { width: "50px", height: "50px" },
    base: { width: "80px", height: "80px" },
    lg: { width: "120px", height: "120px" },
    xl: { width: "220px", height: "220px" },
};

// ✅ Tamaños reducidos para móvil
const SIZE_LOGO_MOBILE = {
    sm: { width: "30px", height: "30px" },
    base: { width: "50px", height: "50px" },
    lg: { width: "70px", height: "70px" },
    xl: { width: "120px", height: "120px" },
};

// ✅ Tamaños reducidos para tablet
const SIZE_LOGO_TABLET = {
    sm: { width: "35px", height: "35px" },
    base: { width: "60px", height: "60px" },
    lg: { width: "90px", height: "90px" },
    xl: { width: "160px", height: "160px" },
};

const FONT_SIZE = {
    sm: "14px",
    base: "18px",
    lg: "24px",
    xl: "32px",
};

// ✅ Fuentes reducidas para móvil
const FONT_SIZE_MOBILE = {
    sm: "10px",
    base: "13px",
    lg: "16px",
    xl: "22px",
};

const SHAPE_LOGO = {
    square: "0px",
    rounded: "12px",
    circle: "50%",
};

const Logo = ({
    size = "base",
    shape = "rounded",
    src = "/image/logoUpdsSFa.png",
    text = "UPDS",
    background = "#2563eb",
    color = "#ffffff",
}) => {
    const [imageError, setImageError] = useState(false);
    const { isMobile, isTablet } = useDevice(); // ✅ AGREGADO

    // ✅ Selecciona tamaño según dispositivo
    const selectedSize = isMobile
        ? SIZE_LOGO_MOBILE[size] || SIZE_LOGO_MOBILE.base
        : isTablet
          ? SIZE_LOGO_TABLET[size] || SIZE_LOGO_TABLET.base
          : SIZE_LOGO[size] || SIZE_LOGO.base;

    // ✅ Selecciona fuente según dispositivo
    const selectedFontSize = isMobile
        ? FONT_SIZE_MOBILE[size] || FONT_SIZE_MOBILE.base
        : FONT_SIZE[size] || FONT_SIZE.base;

    const selectedShape = SHAPE_LOGO[shape] || SHAPE_LOGO.rounded;

    return (
        <div
            style={{
                ...selectedSize,
                borderRadius: selectedShape,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                backgroundColor: imageError ? background : "transparent",
                color: color,
                fontSize: selectedFontSize,
                fontWeight: "bold",
                flexShrink: 0, // ✅ no se aplasta dentro del header
            }}
        >
            {!imageError ? (
                <img
                    src={src}
                    alt="logo"
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                    }}
                    onError={() => setImageError(true)}
                />
            ) : (
                text
            )}
        </div>
    );
};

export default Logo;
