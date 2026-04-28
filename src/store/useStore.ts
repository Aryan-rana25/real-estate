import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppStore {
  theme: "light" | "dark";
  toggleTheme: () => void;
  mapView: boolean;
  setMapView: (v: boolean) => void;
  filters: {
    type: string;
    priceMin: number;
    priceMax: number;
    bedrooms: number;
    priceType: string;
    city: string;
  };
  setFilters: (filters: Partial<AppStore["filters"]>) => void;
  resetFilters: () => void;
}

const defaultFilters = {
  type: "",
  priceMin: 0,
  priceMax: 10000000,
  bedrooms: 0,
  priceType: "",
  city: "",
};

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      theme: "dark",
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      mapView: false,
      setMapView: (v) => set({ mapView: v }),
      filters: defaultFilters,
      setFilters: (f) => set((s) => ({ filters: { ...s.filters, ...f } })),
      resetFilters: () => set({ filters: defaultFilters }),
    }),
    { name: "re-store" }
  )
);
