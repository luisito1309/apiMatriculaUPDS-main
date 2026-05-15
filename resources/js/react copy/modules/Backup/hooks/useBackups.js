import { useCrudList } from "../../../hooks/useCrudList";
import { backupService } from "../services/backup.service";

export const useBackups = () => useCrudList(backupService);
