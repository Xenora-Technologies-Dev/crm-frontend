import { create } from 'zustand';
import type { CrmModule } from '@/types/permissions.types';

interface PermissionsState {
  modules: CrmModule[];
  role: string | null;
  setPermissions: (modules: CrmModule[], role: string) => void;
  clear: () => void;
  canAccess: (module: CrmModule) => boolean;
}

export const usePermissionsStore = create<PermissionsState>((set, get) => ({
  modules: [],
  role: null,
  setPermissions: (modules, role) => set({ modules, role }),
  clear: () => set({ modules: [], role: null }),
  canAccess: (module) => get().modules.includes(module),
}));
