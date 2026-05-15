import React, { createContext, useContext, useState } from 'react';

const FontContext = createContext();

const AVAILABLE_FONTS = [
    'Arial',
    'Times New Roman',
    'Georgia',
    'Courier New',
    'Verdana',
    'Trebuchet MS',
];

export const FontProvider = ({ children }) => {
    const [fontFamily, setFontFamily] = useState(() => {
        return localStorage.getItem('fontFamily') || 'Arial';
        //return localStorage.getItem('fontFamily') || 'Times New Roman';

    });

    const changeFont = (newFont) => {
        setFontFamily(newFont);
        localStorage.setItem('fontFamily', newFont);
    };

    const value = {
        fontFamily,
        changeFont,
        availableFonts: AVAILABLE_FONTS,
    };

    return (
        <FontContext.Provider value={value}>
            <div style={{ fontFamily }}>
                {children}
            </div>
        </FontContext.Provider>
    );
};

export const useFont = () => {
    const context = useContext(FontContext);
    if (!context) {
        console.error("useFont debe usarse dentro de un FontProvider");
        return {
            fontFamily: 'Arial',
            changeFont: () => { },
            availableFonts: [],
        };
    }
    return context;
};