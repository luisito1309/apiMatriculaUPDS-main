import { useCrudList } from "../../../hooks/useCrudList";
import { carreraService } from "../services/carrera.service";

export const useCarreras = (initialFilters = {}) =>
    useCrudList(carreraService, initialFilters);
