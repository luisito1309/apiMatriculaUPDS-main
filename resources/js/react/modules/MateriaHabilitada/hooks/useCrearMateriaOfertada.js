import { useState } from "react";
import { buscarMaterias } from "../../Materia/services/materia.service";
import { obtenerPeriodosPorSistema } from "../../PeriodoAcademico/services/periodo.service";
import {
    adaptMaterias,
    adaptPeriodos,
    toCrearMateriaOfertadaPayload,
} from "../services/adapters/materiaOfertadaAdapter";
import { crearMateriaOfertada } from "../services/materiaHabilitada.service";

const FORM_INICIAL = {
    idMateria: "",
    idPeriodo: "",
    gestion: new Date().getFullYear().toString(),
    turno: "",
    fechaInicio: new Date().toISOString().split("T")[0],
    fechaFin: "",
    capacidad: "",
    estado: true,
};

export const useCrearMateriaOfertada = (onSuccess) => {
    const [form, setForm] = useState(FORM_INICIAL);
    const [materias, setMaterias] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const cargarMaterias = async (search = "") => {
        try {
            const { data } = await buscarMaterias(search);
            setMaterias(adaptMaterias(data.data ?? [])); // ✅
        } catch {
            setMaterias([]);
        }
    };

    const cargarPeriodos = async (sistema) => {
        try {
            const { data } = await obtenerPeriodosPorSistema(sistema);
            console.log("RAW periodos:", data); // ← ver qué llega
            setPeriodos(adaptPeriodos(data.data ?? []));
        } catch (e) {
            console.error("Error periodos:", e);
            setPeriodos([]);
        }
    };

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: null }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setErrors({});
        try {
            await crearMateriaOfertada(toCrearMateriaOfertadaPayload(form));
            setForm(FORM_INICIAL);
            onSuccess?.();
        } catch (err) {
            const apiErrors = err.response?.data?.errors ?? {};
            setErrors(apiErrors);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setForm(FORM_INICIAL);
        setErrors({});
    };

    return {
        form,
        materias,
        periodos,
        loading,
        errors,
        handleChange,
        handleSubmit,
        cargarMaterias,
        cargarPeriodos,
        reset,
    };
};
