import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useDevice } from "../hooks/useDevice"; // 👈 importar
import Footer from "./components/Footer";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";

export default function MainLayout() {
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice(); // 👈 usar

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // 👈 Misma lógica de alturas que el Header
    const headerHeight = isMobile ? 70 : isTablet ? 80 : 100;

    return (
        <>
            <div className="layout-container">
                <Sidebar
                    isOpen={isMenuOpen}
                    onClose={() => setIsMenuOpen(false)}
                />

                <div
                    className="layout-content"
                    style={{ marginLeft: isMenuOpen ? 260 : 0 }}
                >
                    <Header
                        isMenuOpen={isMenuOpen}
                        setIsMenuOpen={setIsMenuOpen}
                    />

                    {/* 👈 marginTop dinámico según el dispositivo */}
                    <main
                        className="layout-main"
                        style={{ marginTop: headerHeight }}
                    >
                        <div className="content-wrapper">
                            <Outlet />
                        </div>
                    </main>

                    <div className="footer-wrapper">
                        <Footer />
                    </div>
                </div>
            </div>

            <style>{`
                * { box-sizing: border-box; }

                ::-webkit-scrollbar { width: 5px; }
                ::-webkit-scrollbar-thumb { border-radius: 10px; }

                body {
                    margin: 0;
                    color: white;
                    overflow-x: hidden;
                    background-color: ${theme.background};
                }

                .layout-container {
                    display: flex;
                    min-height: 100vh;
                }

                .layout-content {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    transition: margin-left 0.3s ease;
                    width: 100%;
                }

                .layout-main {
                    flex: 1;
                    padding: 1vh;
                    /* ❌ Eliminado: margin-top: 50px hardcodeado */
                }

                .content-wrapper {
                    max-width: 1280px;
                    margin: 0 auto;
                    width: 100%;
                }

                .footer-wrapper {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    background: #0f111a;
                }

                @media (max-width: 768px) {
                    .layout-content {
                        margin-left: 0 !important;
                    }
                }
            `}</style>
        </>
    );
}
