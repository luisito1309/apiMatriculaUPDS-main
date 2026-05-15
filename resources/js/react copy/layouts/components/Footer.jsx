import React from "react";
import { useDevice } from "../../hooks/useDevice";

const Footer = ({
    logoUrl = "/image/logoUpdsSF.png",
    companyName = "UPDS - Todos los derechos reservados.",
    year = "2026",
}) => {
    const { isMobile, isTablet } = useDevice();
    const isSmall = isMobile || isTablet;
    return (
        <footer className="w-full bg-[#0f111a] text-gray-400 border-t border-gray-800">
            {/* Cambiamos Grid por Flex-Col e items-center. 
                Esto fuerza a que todo el contenido se alinee al centro horizontal.
            */}
            <div
                className="w-full flex flex-col items-center justify-center p-8 gap-4"
            >

                {/* 🟦 LOGO - Ahora simplemente se centra en su contenedor flex */}
                {/*
                <div className="flex justify-center w-full">
                    <img
                        src={logoUrl}
                        alt="Logo"
                        className="object-contain opacity-90"
                        style={{
                            height: isSmall ? "50px" : "65px",
                        }}
                    />
                </div>
                */}
                {/* 🟩 TEXTOS Y DETALLES */}
                <div className="flex flex-col items-center text-center w-full">

                    {/* Copyright centrado */}
                    <p className="text-sm m-0" style={{ fontSize: isSmall ? "12px" : "14px" }}>
                        © {year} {companyName}
                    </p>

                    {/* Badge de Idioma centrado */}
                    {/* 
                    <div className="flex items-center gap-2 mt-4 px-4 py-1.5 bg-[#1c1f2e] rounded-full border border-gray-800">
                        <span className="text-gray-500 uppercase font-bold text-[10px] tracking-widest">
                            Idioma:
                        </span>
                        <span className="text-white text-xs font-medium">Español</span>
                    </div>
                    */}

                </div>
            </div>
        </footer>
    );
};

export default Footer;