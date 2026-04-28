"use client";
import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Building2, Users, TrendingUp, Award } from "lucide-react";

// ── Seeded RNG (avoids hydration mismatch) ────────────────────────────────────
function seedRng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
}

const ROWS = 5;
const COLS = 3;
const rng0 = seedRng(7531);
const INIT_LIT = Array.from({ length: ROWS * COLS }, () => rng0() > 0.40);

// ── Animated building ─────────────────────────────────────────────────────────
function BuildingAnimation() {
  const [lit, setLit] = useState(INIT_LIT);

  // Random window flicker every ~2 s
  useEffect(() => {
    const id = setInterval(() => {
      setLit((prev) => prev.map((l) => (Math.random() < 0.08 ? !l : l)));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      {/* Subtle ground glow */}
      <div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 w-28 h-4 rounded-full blur-2xl opacity-20 pointer-events-none"
        style={{ background: "#6366f1" }}
      />

      {/* Building + pin float together */}
      <motion.div
        className="relative flex flex-col items-center"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Location pin */}
        <motion.div
          className="flex flex-col items-center mb-1"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        >
          {/* Pin head */}
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center shadow-md"
            style={{
              background: "linear-gradient(135deg, #818cf8, #6366f1)",
              boxShadow: "0 4px 14px rgba(99,102,241,0.40)",
            }}
          >
            <div className="w-2 h-2 rounded-full bg-white/75" />
          </div>
          {/* Pin stem */}
          <div
            className="w-px h-4"
            style={{ background: "linear-gradient(to bottom, #6366f1aa, transparent)" }}
          />
        </motion.div>

        {/* Building shell */}
        <div
          className="relative rounded-t-md overflow-hidden"
          style={{
            width: 164,
            height: 210,
            background: "linear-gradient(175deg, #1e2d3d 0%, #0d1824 100%)",
            border: "1px solid rgba(148,163,184,0.10)",
            boxShadow:
              "0 20px 40px rgba(0,0,0,0.40), inset 0 1px 0 rgba(148,163,184,0.07)",
          }}
        >
          {/* Roof detail band */}
          <div
            className="border-b"
            style={{
              height: 14,
              background: "linear-gradient(180deg, #243344, #1e2d3d)",
              borderColor: "rgba(148,163,184,0.08)",
            }}
          />

          {/* Window grid */}
          <div className="px-4 pt-2 pb-0">
            {Array.from({ length: ROWS }, (_, row) => (
              <div key={row}>
                {row > 0 && (
                  <div
                    className="w-full"
                    style={{ height: 1, background: "rgba(148,163,184,0.05)", margin: "3px 0" }}
                  />
                )}
                <div className="flex gap-2">
                  {Array.from({ length: COLS }, (_, col) => {
                    const isLit = lit[row * COLS + col];
                    return (
                      <motion.div
                        key={col}
                        className="flex-1 rounded-sm"
                        style={{ height: 26 }}
                        animate={{
                          backgroundColor: isLit ? "#fde68a" : "#0a1525",
                          opacity: isLit ? 1 : 0.55,
                          boxShadow: isLit ? "0 0 8px #fde68a33" : "none",
                        }}
                        transition={{ duration: 1.0, ease: "easeInOut" }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Entrance */}
          <div
            className="absolute bottom-0 left-0 right-0 flex justify-center items-end"
            style={{ height: 28, background: "linear-gradient(to top, #080f1c, transparent)" }}
          >
            <div
              className="rounded-t-sm"
              style={{
                width: 38,
                height: 22,
                background: "rgba(99,102,241,0.12)",
                border: "1px solid rgba(129,140,248,0.22)",
                borderBottom: "none",
              }}
            />
          </div>
        </div>

        {/* Drop shadow under building */}
        <div
          style={{
            width: 164,
            height: 8,
            background: "radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%)",
            filter: "blur(4px)",
            marginTop: -2,
          }}
        />
      </motion.div>
    </div>
  );
}

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const steps = 55;
    const duration = 1800;
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      const t = frame / steps;
      const ease = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(ease * target));
      if (frame >= steps) clearInterval(id);
    }, duration / steps);
    return () => clearInterval(id);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ── Stats data ────────────────────────────────────────────────────────────────
const stats = [
  { icon: Building2,  value: 12500, suffix: "+", label: "Properties Listed", color: "from-blue-500 to-blue-600" },
  { icon: Users,      value: 48000, suffix: "+", label: "Happy Clients",      color: "from-violet-500 to-purple-600" },
  { icon: TrendingUp, value: 98,    suffix: "%", label: "Success Rate",       color: "from-emerald-500 to-teal-600" },
  { icon: Award,      value: 15,    suffix: "+", label: "Years Experience",   color: "from-amber-500 to-orange-500" },
];

// ── Stat card with tilt ───────────────────────────────────────────────────────
function TiltStatCard({ stat }: { stat: typeof stats[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      style={{ transformStyle: "preserve-3d" }}
      animate={{ rotateX: tilt.x, rotateY: tilt.y }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        setTilt({
          x: ((e.clientY - rect.top) / rect.height - 0.5) * 8,
          y: -((e.clientX - rect.left) / rect.width - 0.5) * 8,
        });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="glass-card rounded-2xl p-5 text-center cursor-default select-none"
    >
      <div className={`w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
        <stat.icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-2xl sm:text-3xl font-black text-foreground mb-1">
        <Counter target={stat.value} suffix={stat.suffix} />
      </div>
      <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.label}</p>
    </motion.div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function StatsSection() {
  return (
    <section className="relative py-20 bg-background overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-72 h-72 bg-blue-500/6 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-72 h-72 bg-violet-500/6 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">

          {/* Building animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.90 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="hidden lg:block lg:col-span-2 h-72 relative"
          >
            <BuildingAnimation />
          </motion.div>

          {/* Stat cards */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.09, duration: 0.5 }}
              >
                <TiltStatCard stat={stat} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
