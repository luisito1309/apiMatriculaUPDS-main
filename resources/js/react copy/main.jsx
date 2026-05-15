import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { FontProvider } from "./context/FontContext";
import { LoadingProvider } from "./context/LoadingContext";
import { NotificationProvider } from "./context/NotificationContext";


ReactDOM.createRoot(document.getElementById("app")).render(
    <React.StrictMode>
        <LoadingProvider>
            <ThemeProvider>
                <FontProvider>
                    <AuthProvider>
                        <NotificationProvider>
                            <App />

                        </NotificationProvider>
                    </AuthProvider>
                </FontProvider>
            </ThemeProvider>
        </LoadingProvider>

    </React.StrictMode>
);