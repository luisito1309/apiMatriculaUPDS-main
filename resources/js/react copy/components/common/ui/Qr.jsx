import React from "react";
import QRCode from "react-qr-code";

export default function Qr({
    value,
    title, // Ahora se recibe dinámicamente
    subtitle = "Escanea código QR", // Valor por defecto solicitado
    size = 250
}) {
    if (!value) return null;

    return (
        <div className="flex flex-col items-center justify-center p-4">
            {/* Contenedor Principal Azul (estilo imagen UPDS) */}
            <div className="bg-[#1e3a8a] p-8 rounded-3xl flex flex-col items-center w-full max-w-[350px] shadow-2xl">

                {/* Título Principal */}
                <h2 className="text-white text-3xl font-serif font-bold mb-1">
                    Código QR
                </h2>

                {/* Título dinámico (Nombre de la materia o sesión) */}
                <p className="text-white text-center text-sm font-medium mb-6 px-2 leading-tight">
                    {title}
                </p>

                {/* Recuadro Blanco para el QR */}
                <div className="bg-white p-5 rounded-2xl shadow-lg">
                    <QRCode
                        value={value}
                        size={size}
                        viewBox={`0 0 ${size} ${size}`}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                    />
                </div>

                {/* Subtítulo Inferior fijo/opcional */}
                <p className="text-white text-[11px] mt-6 uppercase tracking-[0.2em] font-light opacity-90">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}