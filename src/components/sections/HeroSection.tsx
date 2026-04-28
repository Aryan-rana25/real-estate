"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Search, MapPin, ChevronDown, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";

const CityScene = dynamic(
  () => import("@/components/3d/CityScene").then((m) => ({ default: m.CityScene })),
  { ssr: false, loading: () => null }
);


const propertyTypes = ["Any Type", "House", "Apartment", "Villa", "Condo", "Commercial"];

// Stable particle positions — seeded so no hydration mismatch
function useParticles(count: number) {
  return useMemo(() => {
    let s = 12345;
    const r = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: r() * 100,
      top: r() * 100,
      duration: 3 + r() * 4,
      delay: r() * 4,
      size: r() > 0.7 ? 2 : 1,
    }));
  }, [count]);
}

// Stagger-in for individual heading words
const wordVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.25 + i * 0.12, duration: 0.7, ease: "easeOut" as const },
  }),
} as const;

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [type, setType] = useState("Any Type");
  const particles = useParticles(24);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("city", searchQuery);
    if (type !== "Any Type") params.set("type", type.toUpperCase());
    window.location.href = `/properties?${params.toString()}`;
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#040b18]">

      {/* ── 3D canvas background ─────────────────────────────────────── */}
      <div className="absolute inset-0 z-0 hidden sm:block">
        <CityScene />
      </div>
      {/* Mobile fallback: animated CSS gradient */}
      <div className="absolute inset-0 z-0 sm:hidden bg-[#040b18]">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-[#040b18] to-violet-950 opacity-80" />
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-blue-600/15 blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-48 h-48 rounded-full bg-violet-600/15 blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      {/* ── Gradient vignettes ───────────────────────────────────────── */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#040b18]/40 via-transparent to-[#040b18]" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#040b18]/85 via-[#040b18]/30 to-transparent hidden sm:block" />
      <div className="absolute inset-0 z-10 bg-[#040b18]/50 sm:hidden" />

      {/* ── Stable floating particles ────────────────────────────────── */}
      <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-blue-400/50"
            style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
            animate={{ y: [0, -28, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
        <div className="flex justify-start">

          {/* Text + search */}
          <div className="max-w-2xl w-full">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
            >
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xs font-medium text-white/80">#1 Real Estate Platform 2026</span>
            </motion.div>

            {/* Staggered heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.04] tracking-tight mb-6 overflow-hidden">
              {["Find Your", "Dream", "Home"].map((word, i) => (
                <motion.span
                  key={word}
                  custom={i}
                  variants={wordVariants}
                  initial="hidden"
                  animate="visible"
                  className={`block ${i === 1 ? "gradient-text" : i === 2 ? "text-white/65" : ""}`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-white/55 text-base sm:text-lg leading-relaxed mb-8 max-w-md"
            >
              Immersive 3D tours, animated live maps, and AI-powered recommendations — all in one platform.
            </motion.p>

            {/* Search bar */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card rounded-2xl p-2 mb-5"
            >
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-2.5">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="City, address, zip…"
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none min-w-0"
                  />
                </div>
                <div className="hidden sm:block w-px bg-border/60 self-stretch" />
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="sm:w-36 px-4 py-2.5 bg-transparent text-sm text-foreground outline-none cursor-pointer"
                >
                  {propertyTypes.map((t) => (
                    <option key={t} value={t} className="bg-card text-foreground">{t}</option>
                  ))}
                </select>
                <Button onClick={handleSearch} size="md" className="rounded-xl shrink-0">
                  <Search className="w-4 h-4" /> Search
                </Button>
              </div>
            </motion.div>

            {/* Quick cities */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex flex-wrap gap-2 items-center"
            >
              <span className="text-white/35 text-xs">Trending:</span>
              {["New York", "Miami", "Los Angeles", "Chicago"].map((city) => (
                <Link
                  key={city}
                  href={`/properties?city=${city}`}
                  className="text-xs text-white/55 hover:text-white/90 transition-colors px-3 py-1 rounded-full glass hover:bg-white/10"
                >
                  {city}
                </Link>
              ))}
            </motion.div>
          </div>

        </div>
      </div>

      {/* ── Scroll indicator ─────────────────────────────────────────── */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 text-white/35 flex flex-col items-center gap-1"
      >
        <span className="text-[10px] uppercase tracking-widest">Scroll</span>
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </section>
  );
}
