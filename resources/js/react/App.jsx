import React, { useContext } from "react";
import AppRouter from "./routes/AppRouter";
import { AuthContext } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";
import { useFont } from "./context/FontContext";
import { useGlobalLoading } from "./context/LoadingContext";
import Loader from "./components/common/ui/Loader";
import { NotificationProvider } from "./context/NotificationContext";


export default function App() {
  const { theme } = useTheme();
  const { fontFamily } = useFont();
  const { loading: authLoading, user } = useContext(AuthContext);
  const { isGlobalLoading } = useGlobalLoading();

  if (authLoading || isGlobalLoading) {
    return <Loader theme={theme} fontFamily={fontFamily} />;
  }

  return (

    <NotificationProvider user={user}>
      <AppRouter />
    </NotificationProvider>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
  },
  spinner: {
    width: "60px",
    height: "60px",
    border: "6px solid #333",
    borderTop: "6px solid #007bff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginBottom: "20px",
  },
  text: {
    fontSize: "20px",
    fontWeight: "600",
  },
  dots: {
    display: "inline-block",
    animation: "dots 1s steps(3, end) infinite",
  },
};