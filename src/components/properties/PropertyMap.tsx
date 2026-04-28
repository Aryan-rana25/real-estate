"use client";
import { useRef, useEffect, useState } from "react";
import { Property } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Bed, Bath, Maximize2, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface PropertyMapProps {
  properties: Property[];
}

// Free dark style from OpenFreeMap — no account, no API key required
const FREE_DARK_STYLE = "https://tiles.openfreemap.org/styles/dark";

export function PropertyMap({ properties }: PropertyMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [selected, setSelected] = useState<Property | null>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    import("maplibre-gl").then((maplibregl) => {
      try {
        const map = new maplibregl.default.Map({
          container: mapContainer.current!,
          style: FREE_DARK_STYLE,
          center: [-98.5795, 39.8283], // Center of US
          zoom: 3.5,
          pitch: 45,
          bearing: -10,
        });

        map.on("load", () => {
          // Add 3D buildings layer using OpenStreetMap building data
          map.addLayer({
            id: "3d-buildings",
            source: "openmaptiles",
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 13,
            paint: {
              "fill-extrusion-color": [
                "interpolate", ["linear"], ["get", "render_height"],
                0, "#0f172a",
                50, "#1e3a5f",
                100, "#1e2d4f",
                200, "#312e81",
              ],
              "fill-extrusion-height": [
                "interpolate", ["linear"], ["zoom"],
                13, 0,
                13.5, ["coalesce", ["get", "render_height"], 0],
              ],
              "fill-extrusion-base": [
                "interpolate", ["linear"], ["zoom"],
                13, 0,
                13.5, ["coalesce", ["get", "render_min_height"], 0],
              ],
              "fill-extrusion-opacity": 0.85,
            },
          });

          // Add property markers
          const geoProps = properties.filter((p) => p.latitude && p.longitude);

          geoProps.forEach((p) => {
            const el = document.createElement("div");
            el.style.cssText = `
              background: linear-gradient(135deg, #3b82f6, #8b5cf6);
              color: white;
              padding: 6px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 700;
              white-space: nowrap;
              cursor: pointer;
              box-shadow: 0 4px 20px rgba(99,102,241,0.5);
              border: 1.5px solid rgba(255,255,255,0.25);
              transition: transform 0.2s, box-shadow 0.2s;
              user-select: none;
            `;
            el.textContent = formatPrice(p.price, p.priceType);

            el.addEventListener("mouseenter", () => {
              el.style.transform = "scale(1.12)";
              el.style.boxShadow = "0 8px 30px rgba(99,102,241,0.7)";
            });
            el.addEventListener("mouseleave", () => {
              el.style.transform = "scale(1)";
              el.style.boxShadow = "0 4px 20px rgba(99,102,241,0.5)";
            });
            el.addEventListener("click", () => {
              setSelected(p);
              map.flyTo({ center: [p.longitude!, p.latitude!], zoom: 15, pitch: 60, duration: 1200 });
            });

            const marker = new maplibregl.default.Marker({ element: el })
              .setLngLat([p.longitude!, p.latitude!])
              .addTo(map);

            markersRef.current.push(marker);
          });

          // If properties have coords, fit bounds to them
          if (geoProps.length > 0) {
            if (geoProps.length === 1) {
              map.flyTo({ center: [geoProps[0].longitude!, geoProps[0].latitude!], zoom: 13 });
            } else {
              const lngs = geoProps.map((p) => p.longitude!);
              const lats = geoProps.map((p) => p.latitude!);
              map.fitBounds(
                [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
                { padding: 80, maxZoom: 12, duration: 1000 }
              );
            }
          }
        });

        map.on("error", () => setMapError(true));
        mapRef.current = map;
      } catch {
        setMapError(true);
      }
    }).catch(() => setMapError(true));

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [properties]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-border" style={{ height: "calc(100vh - 220px)" }}>
      {mapError ? (
        <FallbackMap properties={properties} onSelect={setSelected} />
      ) : (
        <div ref={mapContainer} className="w-full h-full" />
      )}

      {/* Property popup card */}
      {selected && (
        <PropertyPopup property={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function FallbackMap({ properties, onSelect }: { properties: Property[]; onSelect: (p: Property) => void }) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#050918] via-[#0a1628] to-[#060d1f] flex flex-col items-center justify-center gap-6 p-8">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
          <MapPin className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Property Locations</h3>
        <p className="text-white/50 text-sm">Interactive 3D map — click a property to view</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl">
        {properties.map((p) => (
          <button key={p.id} onClick={() => onSelect(p)}
            className="text-left p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-200 group">
            <p className="text-white font-bold text-sm group-hover:text-blue-300 transition-colors">
              {formatPrice(p.price, p.priceType)}
            </p>
            <p className="text-white/60 text-xs mt-1 truncate">{p.title}</p>
            <p className="text-white/40 text-xs mt-0.5">{p.city}, {p.state}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function PropertyPopup({ property, onClose }: { property: Property; onClose: () => void }) {
  const [imgError, setImgError] = useState(false);
  const images = Array.isArray(property.images) ? property.images : [];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-80 z-20 animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="bg-card/95 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl border border-border">
        {/* Image */}
        <div className="relative h-36 bg-gradient-to-br from-blue-900 to-violet-900">
          {images[0] && !imgError ? (
            <Image src={images[0]} alt={property.title} fill className="object-cover" onError={() => setImgError(true)} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-20">🏠</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <button onClick={onClose}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center text-white text-xs hover:bg-black/70 transition-colors">
            ✕
          </button>
          <div className="absolute bottom-2 left-3">
            <p className="text-white font-black text-base">{formatPrice(property.price, property.priceType)}</p>
          </div>
        </div>

        <div className="p-4">
          <p className="font-semibold text-sm mb-1 line-clamp-1">{property.title}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
            <MapPin className="w-3 h-3" /> {property.city}, {property.state}
          </p>
          <div className="flex gap-3 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1"><Bed className="w-3 h-3" />{property.bedrooms}</span>
            <span className="flex items-center gap-1"><Bath className="w-3 h-3" />{property.bathrooms}</span>
            <span className="flex items-center gap-1"><Maximize2 className="w-3 h-3" />{property.area} sqft</span>
          </div>
          <Link href={`/properties/${property.id}`}
            className="block text-center py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-violet-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity">
            View Property →
          </Link>
        </div>
      </div>
    </div>
  );
}
