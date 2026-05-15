// modules/perfil/hooks/useMisCertificados.js
import { useEffect, useState } from "react";
import { notifyError } from "../../../components/common/other/ToastAlert";
import { adaptListaCertificados } from "../services/adapters/certificadoAdapter";
import { getMisCertificados } from "../services/certificado.service";

export default function useMisCertificados() {
    const [certificados, setCertificados] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await getMisCertificados();
                if (res.status === "success") {
                    setCertificados(adaptListaCertificados(res.data));
                }
            } catch {
                notifyError("No se pudieron cargar los certificados.");
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, []);

    return { certificados, loading };
}