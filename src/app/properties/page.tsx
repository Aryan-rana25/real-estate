"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { PropertyFilters } from "@/components/properties/PropertyFilters";
import { PropertyMap } from "@/components/properties/PropertyMap";
import { useStore } from "@/store/useStore";
import { Property } from "@/types";
import { LayoutGrid, Map, Loader2, SlidersHorizontal } from "lucide-react";

function PropertiesContent() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const { mapView, setMapView, filters } = useStore();
  const searchParams = useSearchParams();

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", page.toString());
    if (filters.type) params.set("type", filters.type);
    if (filters.priceType) params.set("priceType", filters.priceType);
    if (filters.city || searchParams.get("city")) params.set("city", filters.city || searchParams.get("city") || "");
    if (filters.priceMin > 0) params.set("minPrice", filters.priceMin.toString());
    if (filters.priceMax < 10000000) params.set("maxPrice", filters.priceMax.toString());
    if (filters.bedrooms > 0) params.set("bedrooms", filters.bedrooms.toString());

    setLoading(true);
    fetch(`/api/properties?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setProperties(data.properties || []);
        setTotal(data.total || 0);
      })
      .finally(() => setLoading(false));
  }, [page, filters, searchParams]);

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-bold text-foreground">
              {loading ? "Loading..." : `${total.toLocaleString()} Properties`}
            </h1>
            <p className="text-xs text-muted-foreground">Find your perfect match</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                showFilters ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <div className="flex rounded-xl border border-border overflow-hidden">
              <button
                onClick={() => setMapView(false)}
                className={`px-3 py-2 text-sm transition-colors ${!mapView ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMapView(true)}
                className={`px-3 py-2 text-sm transition-colors ${mapView ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border"
            >
              <PropertyFilters />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : mapView ? (
          <PropertyMap properties={properties} />
        ) : (
          <>
            {properties.length === 0 ? (
              <div className="text-center py-32">
                <p className="text-4xl mb-4">🏠</p>
                <h3 className="text-xl font-bold mb-2">No properties found</h3>
                <p className="text-muted-foreground">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((p, i) => (
                  <PropertyCard key={p.id} property={p} index={i} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {total > 12 && (
              <div className="flex justify-center gap-2 mt-12">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted disabled:opacity-50 transition-colors"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-muted-foreground">
                  Page {page}
                </span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={properties.length < 12}
                  className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-muted disabled:opacity-50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-20 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <PropertiesContent />
    </Suspense>
  );
}
