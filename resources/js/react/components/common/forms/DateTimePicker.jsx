import React from "react";
import { useTheme } from "../../../context/ThemeContext";

export default function DatePicker({
    label,
    name,
    value,
    onChange,
    withTime = false
}) {

    const { theme } = useTheme();

    const handleChange = (e) => {

        let val = e.target.value.replace(/\D/g, "");

        if (val.length > 2) val = val.slice(0, 2) + "/" + val.slice(2);
        if (val.length > 5) val = val.slice(0, 5) + "/" + val.slice(5, 9);

        if (withTime && val.length > 10)
            val = val.slice(0, 10) + " " + val.slice(10);

        if (withTime && val.length > 13)
            val = val.slice(0, 13) + ":" + val.slice(13, 15);

        onChange(val);
    };

    return (

        <div className="flex flex-col w-full">

            {label && <label style={{ color: theme.text }}>{label}</label>}

            <input
                name={name}
                value={value}
                onChange={handleChange}
                placeholder={withTime ? "dd/MM/yyyy HH:mm" : "dd/MM/yyyy"}
                maxLength={withTime ? 16 : 10}
                style={{
                    padding: "10px",
                    borderRadius: "0.75rem",
                    border: `2px solid ${theme.textMuted}`,
                    background: theme.surface,
                    color: theme.text
                }}
            />

        </div>

    );
}