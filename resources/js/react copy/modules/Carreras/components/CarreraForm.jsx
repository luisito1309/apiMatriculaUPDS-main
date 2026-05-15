import { useEffect, useState } from "react";
import {
    Checkbox,
    Input,
    Select,
    Textarea,
} from "../../../components/common/forms";
import { Button } from "../../../components/common/ui";

const initialState = {
    idFacultad: "",
    nombreCarrera: "",
    descripcion: "",
    estado: true,
};

export default function CarreraForm({
    initial,
    facultades = [],
    onSubmit,
    loading,
    error,
}) {
    const [form, setForm] = useState(initialState);

    useEffect(() => {
        if (initial) setForm({ ...initialState, ...initial });
    }, [initial]);

    const handleChange = (field) => (value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(form);
    };

    return (
        <form onSubmit={handleSubmit}>
            <Select
                label="Facultad"
                value={form.idFacultad}
                onChange={handleChange("idFacultad")}
                options={facultades.map((f) => ({
                    value: f.idFacultad,
                    label: f.nombreFacultad,
                }))}
                required
            />

            <Input
                label="Nombre de la carrera"
                value={form.nombreCarrera}
                onChange={handleChange("nombreCarrera")}
                required
            />

            <Textarea
                label="Descripción"
                value={form.descripcion}
                onChange={handleChange("descripcion")}
            />

            <Checkbox
                label="Activo"
                checked={form.estado}
                onChange={handleChange("estado")}
            />

            {error && <p className="text-red-500">{error}</p>}

            <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Guardar"}
            </Button>
        </form>
    );
}
