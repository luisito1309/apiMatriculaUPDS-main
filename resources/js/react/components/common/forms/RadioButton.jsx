import React from "react";
import { useTheme } from "../../../context/ThemeContext";

export default function RadioButton({
    label,
    name,
    value,
    options = [],
    onChange
}) {

    const { theme } = useTheme();

    return (
        <div className="flex flex-col gap-2">

            {label && <span style={{ color: theme.text }}>{label}</span>}

            <div className="flex gap-4">

                {options.map((opt) => (
                    <label
                        key={opt.value}
                        style={{ color: theme.text }}
                        className="flex gap-2 items-center"
                    >
                        <input
                            type="radio"
                            name={name}
                            checked={value === opt.value}
                            onChange={() => onChange(opt.value)}
                        />

                        {opt.label}

                    </label>
                ))}

            </div>

        </div>
    );
}