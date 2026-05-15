import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('themeMode');
        // Por defecto true para cumplir con tu preferencia de tema oscuro
        return saved !== null ? saved === 'dark' : true;
    });

    const [primaryColor, setPrimaryColor] = useState('#2563eb');
    const [secondaryColor, setSecondaryColor] = useState('#0f172a');
    //const neonColors = ["#00e5ff", "#a855f7", "#22c55e", "#f59e0b", "#ef4444", '#00c6e941'];
    const neonColors = ["#00e5ff", "#a855f7", "#22c55e", "#f59e0b", "#ef4444"];
    useEffect(() => {
        localStorage.setItem('themeMode', darkMode ? 'dark' : 'light');
        const root = document.documentElement;

        if (darkMode) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }

        // Aplicamos Arial como tipografía predeterminada
        root.style.fontFamily = 'Arial';
    }, [darkMode]);

    const toggleTheme = () => setDarkMode(!darkMode);

    const value = {
        darkMode,
        toggleTheme,
        primaryColor,
        setPrimaryColor,
        secondaryColor,
        setSecondaryColor,
        neonColors,
        theme: {
            // Ahora es totalmente sin fondo
            transparent: 'transparent',
            background: darkMode ? '#1e293b' : '#ffffff',
            surface: darkMode ? '#1e293b' : '#f3f4f6',
            text: darkMode ? '#f8fafc' : '#0f172a',
            textMuted: darkMode ? '#94a3b8' : '#64748b',
            primary: primaryColor,
            secondary: secondaryColor,
        }
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        console.error("useTheme debe usarse dentro de un ThemeProvider");
        return {
            darkMode: true,
            toggleTheme: () => { },
            primaryColor: '#2563eb',
            secondaryColor: '#0f172a',
            //neonColors: ["#00e5ff", "#ef4444"],

            theme: {
                transparent: 'transparent',
                background: '#1e293b',
                surface: '#1e293b',
                text: '#f8fafc',
                textMuted: '#94a3b8',
                primary: '#2563eb',
                secondary: '#0f172a',
            }
        };
    }
    return context;
};