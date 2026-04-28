"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Heart, Bed, Bath, Maximize2, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { Property } from "@/types";
import { formatPrice, formatArea, cn } from "@/lib/utils";
import { TiltCard } from "@/components/ui/TiltCard";

interface PropertyCardProps {
  property: Property;
  index?: number;
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const [saved, setSaved] = useState(false);
  const [imgError, setImgError] = useState(false);
  const images = Array.isArray(property.images) ? property.images : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <TiltCard intensity={7} className="group relative glass-card rounded-2xl overflow-hidden cursor-pointer h-full">
        {/* ── Image ──────────────────────────────────────────────────── */}
        <Link href={`/properties/${property.id}`} className="block">
          <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-900 to-violet-900">
            {images[0] && !imgError ? (
              <Image
                src={images[0]}
                alt={property.title}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-20 h-20 text-white">
                  <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                </svg>
              </div>
            )}

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold shadow-lg",
                property.priceType === "RENT" ? "bg-emerald-500/90 text-white" : "bg-blue-500/90 text-white"
              )}>
                {property.priceType === "RENT" ? "For Rent" : "For Sale"}
              </span>
              {property.isFeatured && (
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/90 text-black flex items-center gap-1 shadow-lg">
                  <Star className="w-3 h-3" /> Featured
                </span>
              )}
            </div>

            {/* Price on image */}
            <div className="absolute bottom-3 left-3">
              <p className="text-white font-black text-lg drop-shadow-lg">
                {formatPrice(property.price, property.priceType)}
              </p>
            </div>
          </div>
        </Link>

        {/* ── Save button ─────────────────────────────────────────────── */}
        <motion.button
          whileHover={{ scale: 1.18 }}
          whileTap={{ scale: 0.88 }}
          onClick={(e) => { e.preventDefault(); setSaved(!saved); }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full glass flex items-center justify-center z-20 shadow-lg"
        >
          <Heart className={cn("w-4 h-4 transition-colors duration-200", saved ? "fill-red-500 text-red-500" : "text-white")} />
        </motion.button>

        {/* ── Card content ─────────────────────────────────────────────── */}
        <Link href={`/properties/${property.id}`}>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors duration-200">
                {property.title}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-muted text-muted-foreground whitespace-nowrap capitalize shrink-0">
                {property.type.toLowerCase()}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-muted-foreground mb-3">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="text-xs truncate">{property.city}, {property.state}</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground pt-3 border-t border-border/60">
              <span className="flex items-center gap-1 shrink-0">
                <Bed className="w-3.5 h-3.5" />{property.bedrooms} bed
              </span>
              <span className="flex items-center gap-1 shrink-0">
                <Bath className="w-3.5 h-3.5" />{property.bathrooms} bath
              </span>
              <span className="flex items-center gap-1 truncate">
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />{formatArea(property.area)}
              </span>
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}
