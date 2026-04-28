"use client";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/Button";
import { RotateCcw } from "lucide-react";

const types = ["", "HOUSE", "APARTMENT", "CONDO", "VILLA", "TOWNHOUSE", "COMMERCIAL"];
const bedroomsOpts = [0, 1, 2, 3, 4, 5];

export function PropertyFilters() {
  const { filters, setFilters, resetFilters } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* Row 1: dropdowns + text inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
        {/* Type */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">Type</label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ type: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            {types.map((t) => (
              <option key={t} value={t}>{t || "Any Type"}</option>
            ))}
          </select>
        </div>

        {/* Listing */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">Listing</label>
          <select
            value={filters.priceType}
            onChange={(e) => setFilters({ priceType: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            <option value="">Any</option>
            <option value="SALE">For Sale</option>
            <option value="RENT">For Rent</option>
          </select>
        </div>

        {/* Min price */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">Min Price</label>
          <input
            type="number"
            value={filters.priceMin || ""}
            onChange={(e) => setFilters({ priceMin: Number(e.target.value) })}
            placeholder="$0"
            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>

        {/* Max price */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">Max Price</label>
          <input
            type="number"
            value={filters.priceMax < 10000000 ? filters.priceMax : ""}
            onChange={(e) => setFilters({ priceMax: Number(e.target.value) || 10000000 })}
            placeholder="Any"
            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
      </div>

      {/* Row 2: city + bedrooms + reset */}
      <div className="flex flex-wrap items-end gap-3">
        {/* City */}
        <div className="flex flex-col gap-1.5 w-full sm:w-auto sm:flex-1 sm:max-w-[180px]">
          <label className="text-xs font-medium text-muted-foreground">City</label>
          <input
            value={filters.city}
            onChange={(e) => setFilters({ city: e.target.value })}
            placeholder="e.g. New York"
            className="w-full px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>

        {/* Bedrooms */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted-foreground">Min Beds</label>
          <div className="flex flex-wrap gap-1">
            {bedroomsOpts.map((b) => (
              <button
                key={b}
                onClick={() => setFilters({ bedrooms: b })}
                className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                  filters.bedrooms === b
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:bg-muted text-muted-foreground"
                }`}
              >
                {b || "Any"}
              </button>
            ))}
          </div>
        </div>

        <Button variant="ghost" onClick={resetFilters} size="sm" className="self-end shrink-0">
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </Button>
      </div>
    </div>
  );
}
