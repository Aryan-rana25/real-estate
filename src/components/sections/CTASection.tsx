"use client";
import { useRef, useState, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Building2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";

// ── Seeded random — stable between renders ────────────────────────────────────
function makeRng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
}

// ── Floating particle inside card ─────────────────────────────────────────────
function CardParticles({ color, seed }: { color: string; seed: number }) {
  const particles = useMemo(() => {
    const rng = makeRng(seed);
    return Array.from({ length: 10 }, (_, i) => ({
      id: i,
      left: 10 + rng() * 80,
      top: 10 + rng() * 80,
      size: 2 + rng() * 3,
      duration: 3 + rng() * 4,
      delay: rng() * 3,
      yRange: 12 + rng() * 16,
    }));
  }, [seed]);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full opacity-0"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size, background: color }}
          animate={{ y: [0, -p.yRange, 0], opacity: [0, 0.55, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// ── 3D tilt CTA card ──────────────────────────────────────────────────────────
interface CtaCardProps {
  side: "left" | "right";
  icon: React.ComponentType<{ className?: string }>;
  iconGradient: string;
  glowColor: string;
  particleColor: string;
  particleSeed: number;
  title: string;
  desc: string;
  href: string;
  buttonLabel: string;
  buttonVariant: "primary" | "gold";
}

function CtaCard({
  side, icon: Icon, iconGradient, glowColor, particleColor, particleSeed,
  title, desc, href, buttonLabel, buttonVariant,
}: CtaCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const initX = side === "left" ? -32 : 32;

  return (
    <motion.div
      initial={{ opacity: 0, x: initX }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{ perspective: "1000px" }}
    >
      <motion.div
        ref={ref}
        animate={{
          rotateX: tilt.x,
          rotateY: tilt.y,
          scale: hovered ? 1.025 : 1,
        }}
        transition={{ type: "spring", stiffness: 200, damping: 28 }}
        style={{ transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          setTilt({
            x: ((e.clientY - rect.top) / rect.height - 0.5) * -10,
            y: ((e.clientX - rect.left) / rect.width - 0.5) * 10,
          });
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHovered(false); }}
        className="relative glass-card rounded-3xl p-10 overflow-hidden cursor-default"
      >
        {/* Floating particles */}
        <CardParticles color={particleColor} seed={particleSeed} />

        {/* Ambient glow blob */}
        <motion.div
          animate={{ opacity: hovered ? 0.25 : 0.12, scale: hovered ? 1.15 : 1 }}
          transition={{ duration: 0.5 }}
          className="absolute -top-12 -right-12 w-52 h-52 rounded-full blur-3xl pointer-events-none"
          style={{ background: glowColor }}
        />

        {/* 3D floating icon */}
        <div className="relative w-14 h-14 mb-6" style={{ perspective: "400px" }}>
          <motion.div
            animate={{
              y: [0, -6, 0],
              rotateY: hovered ? [0, 18, -18, 0] : 0,
            }}
            transition={{
              y: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
              rotateY: { duration: 2, repeat: hovered ? Infinity : 0, ease: "easeInOut" },
            }}
            style={{ transformStyle: "preserve-3d" }}
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${iconGradient} flex items-center justify-center shadow-xl`}
          >
            <Icon className="w-7 h-7 text-white" />
            {/* Depth shadow face */}
            <div
              className="absolute inset-0 rounded-2xl"
              style={{
                transform: "translateZ(-8px) scale(0.94)",
                background: "rgba(0,0,0,0.25)",
                filter: "blur(6px)",
              }}
            />
          </motion.div>
        </div>

        <h3
          className="text-2xl font-black mb-3 text-foreground"
          style={{ transform: "translateZ(8px)", display: "block" }}
        >
          {title}
        </h3>
        <p className="text-muted-foreground mb-6 leading-relaxed">{desc}</p>

        <Link href={href}>
          <Button variant={buttonVariant} className="group/btn">
            {buttonLabel}
            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </Link>

        {/* Bottom edge glow on hover */}
        <motion.div
          animate={{ opacity: hovered ? 1 : 0, scaleX: hovered ? 1 : 0.4 }}
          transition={{ duration: 0.35 }}
          style={{ background: `linear-gradient(to right, transparent, ${particleColor}, transparent)` }}
          className="absolute bottom-0 left-0 right-0 h-px"
        />
      </motion.div>
    </motion.div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function CTASection() {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-primary/10 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-primary uppercase tracking-wider mb-3"
          >
            Get Started Today
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-foreground"
          >
            Your Next Move Starts Here
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CtaCard
            side="left"
            icon={Building2}
            iconGradient="from-blue-500 to-violet-600"
            glowColor="rgba(99,102,241,0.6)"
            particleColor="#6366f1"
            particleSeed={111}
            title="Find Your Home"
            desc="Browse thousands of verified listings with 3D tours, AI recommendations, and real-time alerts."
            href="/register?role=BUYER"
            buttonLabel="Start as Buyer"
            buttonVariant="primary"
          />
          <CtaCard
            side="right"
            icon={TrendingUp}
            iconGradient="from-amber-400 to-orange-500"
            glowColor="rgba(245,158,11,0.5)"
            particleColor="#f59e0b"
            particleSeed={222}
            title="Sell Your Property"
            desc="List your property for free and reach thousands of verified buyers. Get AI-powered pricing insights."
            href="/register?role=SELLER"
            buttonLabel="List Your Property"
            buttonVariant="gold"
          />
        </div>
      </div>
    </section>
  );
}
