import { useState } from "react";
import { useDevice } from "../../../hooks/useDevice";

const SIZE_SEARCH = {
    sm: { width: "150px", height: "35px" },
    base: { width: "200px", height: "38px" },
    lg: { width: "100%", height: "42px" },   // ✅ antes era 60vh
    xl: { width: "400px", height: "40px" },
    xxl: { width: "600px", height: "50px" },
};

const FONT_SIZE = {
    sm: "12px",
    base: "14px",
    lg: "16px",
    xl: "18px",
};

const SearchInput = ({
    onSearch,
    placeholder = "Buscar...",
    size = "base",
    fontSize = "base",
    showButton = true,
    suggestions = [],
    onFocus, // ✅ AGREGAR prop
    onClear,
}) => {
    const [value, setValue] = useState("");
    const { isMobile } = useDevice();

    // ✅ En móvil siempre ocupa todo el ancho disponible
    const selectedSize = isMobile
        ? { width: "100%", height: "38px" }
        : SIZE_SEARCH[size] || SIZE_SEARCH.base;

    const selectedFontSize = FONT_SIZE[fontSize] || FONT_SIZE.base;

    const handleSearch = () => {
        if (onSearch) onSearch(value);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSearch();
    };

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                width: isMobile ? "100%" : "auto", // ✅ ocupa todo en móvil
            }}
        >
            <input
                type="text"
                value={value}
                placeholder={placeholder}
                 onFocus={onFocus}
                onChange={(e) => {
                    const newValue = e.target.value;
                    setValue(newValue);
                    if (onSearch) onSearch(newValue);
                }}
                

                onKeyDown={handleKeyDown}
                style={{
                    ...selectedSize,
                    fontSize: selectedFontSize,
                    padding: "0 10px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                    outline: "none",
                    flexShrink: isMobile ? 1 : 0, // ✅ se encoge si no hay espacio
                }}
            />

            {showButton && (
                <button
                    onClick={handleSearch}
                    style={{
                        height: selectedSize.height,
                        width: selectedSize.height,
                        minWidth: selectedSize.height, // ✅ no se aplasta
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        backgroundColor: "transparent",
                        fontSize: `${parseInt(selectedFontSize) + 10}px`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginLeft: "5px",
                        flexShrink: 0, // ✅ el botón nunca se encoge
                    }}
                >
                    🔍
                </button>
            )}
        </div>
    );
};

export default SearchInput;