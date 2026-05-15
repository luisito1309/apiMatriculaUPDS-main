import React from "react";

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

function formatTime(value) {
    // solo números
    const numbers = value.replace(/\D/g, "");

    let formatted = "";

    if (numbers.length <= 2) {
        formatted = numbers;
    } else {
        formatted = `${numbers.slice(0, 2)}:${numbers.slice(2, 4)}`;
    }

    return formatted;
}

export default function TimePicker({
    label,
    name,
    value,
    onChange,
    placeholder = "HH:mm",
    error = "",
    required = false,
    disabled = false,

    // estilos
    textSize = "base",
    textColor = "black",
}) {
    const handleChange = (e) => {
        const formattedValue = formatTime(e.target.value);

        onChange({
            target: {
                name,
                value: formattedValue,
            },
        });
    };

    return (
        <div className="flex flex-col gap-1 w-full">
            {label && (
                <label
                    htmlFor={name}
                    className="text-sm font-medium text-gray-700"
                >
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <input
                type="text"
                id={name}
                name={name}
                value={value}
                onChange={handleChange}
                placeholder={placeholder}
                maxLength={5}
                disabled={disabled}
                className={`
          px-3 py-2 rounded-md border
          ${TEXT_SIZES[textSize]}
          ${TEXT_COLORS[textColor]}
          focus:outline-none focus:ring-2
          ${error
                        ? "border-red-500 focus:ring-red-300"
                        : "border-gray-300 focus:ring-blue-300"
                    }
          ${disabled ? "bg-gray-100 cursor-not-allowed" : ""}
        `}
            />

            {error && (
                <span className="text-xs text-red-500">{error}</span>
            )}
        </div>
    );
}
