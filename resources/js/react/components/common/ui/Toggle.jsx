import React from "react";

export default function ToggleButton({
    isOpen = false,
    onClick,
    size = "40px",
    variant = "ghost",
    customFontSize = "22px",
    style = {
        paddingTop: "-300px",
    },
}) {


    const styles = {
        width: size,
        height: size,
         
        borderRadius: "0.75rem",
        cursor: "pointer",
        fontSize: customFontSize,
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        outline: "none",
        backgroundColor:
            variant === "primary",
        color:
            variant === "primary",
        transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
        ...style
    };

    return (
        <button
            onClick={onClick}
            style={styles}
            className="hover:opacity-80 active:scale-95"
        >
            ☰
        </button>
    );
}
