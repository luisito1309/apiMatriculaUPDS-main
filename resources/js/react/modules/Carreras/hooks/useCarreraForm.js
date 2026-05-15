import { useCrudForm } from "../../../hooks/useCrudForm";
import { carreraService } from "../services/carrera.service";

export const useCarreraForm = () => useCrudForm(carreraService);
