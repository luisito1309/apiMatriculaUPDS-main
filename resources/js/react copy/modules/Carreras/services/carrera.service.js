import { createCrudService } from "../../../service/baseService";
import { carreraAdapter } from "./adapters/carrera.adapter";

export const carreraService = createCrudService("/carreras", carreraAdapter);
