import { useEffect, useRef, useState } from "react";
import { useDevice } from "../../../hooks/useDevice";

const TEXT_SIZES = {
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
};

const TEXT_COLORS = {
    black: "text-black",
    gray: "text-gray-600",
    blue: "text-blue-600",
    red: "text-red-600",
    green: "text-green-600",
};

export default function SearchableSelect({
    label,
    name,
    value,
    onChange,
    options = [],
    placeholder = "Buscar...",
    error = "",
    disabled = false,
    required = false,
    textSize = "auto",
    textColor = "black",
}) {
    const { isMobile, isTablet } = useDevice();
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    const responsiveSize =
        textSize !== "auto"
            ? textSize
            : isMobile
              ? "sm"
              : isTablet
                ? "base"
                : "lg";
    const textSizeClass = TEXT_SIZES[responsiveSize] ?? "text-base";
    const textColorClass = TEXT_COLORS[textColor] ?? "text-black";
    const inputPadding = isMobile ? "px-2 py-1.5" : "px-3 py-2";

    // Cerrar al hacer click afuera
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Detectar si el dropdown debe abrirse hacia arriba
    const handleOpen = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const dropdownHeight = 240; // max-h-60 = 240px

            // Si no hay espacio abajo pero sí arriba → abre hacia arriba
            setDropUp(
                spaceBelow < dropdownHeight && spaceAbove > dropdownHeight,
            );
        }
        setIsOpen(true);
    };

    const normalize = (text) =>
        text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const filteredOptions = options.filter((opt) =>
        normalize(opt.label).includes(normalize(search)),
    );

    const selectedOption = options.find((opt) => opt.value === value);

    return (
        <div className="flex flex-col gap-1 w-full" ref={containerRef}>
            {label && (
                <label
                    className={`font-medium text-gray-700 ${isMobile ? "text-xs" : "text-sm"}`}
                >
                    {label}{" "}
                    {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <div className="relative w-full">
                <input
                    ref={inputRef}
                    type="text"
                    value={isOpen ? search : selectedOption?.label || ""}
                    placeholder={placeholder}
                    disabled={disabled}
                    onFocus={handleOpen}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setIsOpen(true);
                    }}
                    className={`
                        w-full rounded-md border bg-white
                        ${inputPadding}
                        ${textSizeClass}
                        ${textColorClass}
                        focus:outline-none focus:ring-2
                        ${error ? "border-red-500 focus:ring-red-300" : "border-gray-300 focus:ring-blue-300"}
                        ${disabled ? "bg-gray-100 cursor-not-allowed" : ""}
                    `}
                />

                {/* DROPDOWN — arriba o abajo según espacio */}
                {isOpen && (
                    <div
                        className={`
                            absolute z-50 w-full bg-white border border-gray-300
                            rounded-md max-h-60 overflow-y-auto shadow-lg
                            ${dropUp ? "bottom-full mb-1" : "top-full mt-1"}
                        `}
                    >
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <div
                                    key={opt.value}
                                    onClick={() => {
                                        onChange({
                                            target: { name, value: opt.value },
                                        });
                                        setSearch("");
                                        setIsOpen(false);
                                    }}
                                    className={`
                                        cursor-pointer hover:bg-blue-100
                                        ${textSizeClass}
                                        ${textColorClass}
                                        ${isMobile ? "px-2 py-1.5" : "px-3 py-2"}
                                    `}
                                >
                                    {opt.label}
                                </div>
                            ))
                        ) : (
                            <div
                                className={`text-gray-400 ${isMobile ? "px-2 py-1.5 text-xs" : "px-3 py-2 text-sm"}`}
                            >
                                Sin resultados
                            </div>
                        )}
                    </div>
                )}
            </div>

            {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
    );
}
