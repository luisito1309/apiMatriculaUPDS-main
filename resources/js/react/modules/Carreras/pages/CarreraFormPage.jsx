import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFacultades } from "../../Facultad/hooks/useFacultades";
import CarreraForm from "../components/CarreraForm";
import { useCarreraForm } from "../hooks/useCarreraForm";

export default function CarreraFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { store, update, show, loading, error } = useCarreraForm();
    const { facultades, loading: loadingFacultades } = useFacultades();
    const [initial, setInitial] = useState(null);

    useEffect(() => {
        if (id) show(id).then(setInitial);
    }, [id]);

    const handleSubmit = async (form) => {
        if (id) await update(id, form);
        else await store(form);
        navigate("/carreras");
    };

    if (loadingFacultades) return <p>Cargando...</p>;

    return (
        <CarreraForm
            initial={initial}
            facultades={facultades}
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
        />
    );
}
