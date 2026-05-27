import { create } from 'zustand';
import { applicationsApi } from '@/services/applications';
import type { Application } from '@/types';

interface ApplicationState {
  applications: Application[];
  total: number;
  loading: boolean;
  filters: { page: number; pageSize: number; status?: string };
  fetchMy(): Promise<void>;
  setFilters(filters: Partial<ApplicationState['filters']>): Promise<void>;
}

export const useApplicationStore = create<ApplicationState>((set, get) => ({
  applications: [],
  total: 0,
  loading: false,
  filters: { page: 1, pageSize: 10 },

  fetchMy: async () => {
    set({ loading: true });
    try {
      const { filters } = get();
      const res = await applicationsApi.getMy(filters);
      set({
        applications: res.data.items,
        total: res.data.total,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  setFilters: async (partial) => {
    set((state) => ({
      filters: { ...state.filters, ...partial },
    }));
    await get().fetchMy();
  },
}));
