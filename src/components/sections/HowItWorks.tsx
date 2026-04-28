"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, Key, CheckCircle, Sparkles } from "lucide-react";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Search Properties",
    desc: "Use our AI-powered search to find properties matching your exact criteria — location, budget, type.",
    color: "from-blue-500 to-cyan-500",
    glow: "#3b82f6",
    shadowColor: "rgba(59,130,246,0.35)",
  },
  {
    icon: Sparkles,
    step: "02",
    title: "3D Virtual Tours",
    desc: "Explore properties through immersive 3D tours and interactive maps before ever stepping inside.",
    color: "from-violet-500 to-purple-600",
    glow: "#8b5cf6",
    shadowColor: "rgba(139,92,246,0.35)",
  },
  {
    icon: Key,
    step: "03",
    title: "Connect with Sellers",
    desc: "Message verified sellers directly, schedule viewings, and negotiate — all in one platform.",
    color: "from-amber-500 to-orange-500",
    glow: "#f59e0b",
    shadowColor: "rgba(245,158,11,0.35)",
  },
  {
    icon: CheckCircle,
    step: "04",
    title: "Close the Deal",
    desc: "Secure your property with our guided process, digital documents, and trusted support team.",
    color: "from-emerald-500 to-teal-500",
    glow: "#10b981",
    shadowColor: "rgba(16,185,129,0.35)",
  },
];

// ── 3D tilt step card ─────────────────────────────────────────────────────────
function StepCard({ step, index }: { step: typeof steps[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.13, duration: 0.55 }}
      className="relative group text-center"
      style={{ perspective: "900px" }}
    >
      {/* Connector line between steps */}
      {index < steps.length - 1 && (
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.13 + 0.4, duration: 0.6, ease: "easeOut" }}
          style={{ transformOrigin: "left center" }}
          className="hidden lg:block absolute top-8 left-[calc(50%+2.7rem)] right-0 h-px bg-gradient-to-r from-border via-border/60 to-transparent"
        />
      )}

      {/* Card */}
      <motion.div
        animate={{
          rotateX: tilt.x,
          rotateY: tilt.y,
          scale: hovered ? 1.035 : 1,
        }}
        transition={{ type: "spring", stiffness: 220, damping: 26 }}
        style={{ transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          setTilt({
            x: ((e.clientY - rect.top) / rect.height - 0.5) * -12,
            y: ((e.clientX - rect.left) / rect.width - 0.5) * 12,
          });
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHovered(false); }}
        className="glass-card rounded-2xl px-5 py-7 cursor-default select-none"
      >
        {/* 3D floating icon */}
        <div className="relative w-16 h-16 mx-auto mb-5">
          {/* Glow ring behind icon */}
          <motion.div
            animate={{
              scale: hovered ? [1, 1.25, 1] : 1,
              opacity: hovered ? [0.4, 0.7, 0.4] : 0.25,
            }}
            transition={{ duration: 1.4, repeat: hovered ? Infinity : 0, ease: "easeInOut" }}
            className="absolute inset-0 rounded-2xl blur-md"
            style={{ background: `radial-gradient(circle, ${step.glow}88, transparent 70%)` }}
          />
          <motion.div
            animate={{
              y: [0, -5, 0],
              rotateY: hovered ? [0, 15, -15, 0] : 0,
              rotateX: hovered ? [0, -8, 8, 0] : 0,
            }}
            transition={{
              y: { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 },
              rotateY: { duration: 1.8, repeat: hovered ? Infinity : 0, ease: "easeInOut" },
              rotateX: { duration: 1.8, repeat: hovered ? Infinity : 0, ease: "easeInOut" },
            }}
            style={{ transformStyle: "preserve-3d" }}
            className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-xl`}
          >
            {/* Depth face (gives 3D depth illusion) */}
            <div
              className="absolute inset-0 rounded-2xl opacity-60"
              style={{
                transform: "translateZ(-6px)",
                background: `linear-gradient(135deg, transparent, ${step.glow}55)`,
              }}
            />
            <step.icon className="w-7 h-7 text-white relative z-10" />
          </motion.div>
        </div>

        <span className="text-xs font-black text-muted-foreground/40 mb-2 block tracking-widest">{step.step}</span>

        <h3 className="font-bold text-foreground mb-2 text-base">{step.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>

        {/* Bottom glow line on hover */}
        <motion.div
          animate={{ scaleX: hovered ? 1 : 0, opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ transformOrigin: "left center", background: `linear-gradient(to right, ${step.glow}, transparent)` }}
          className="absolute bottom-0 left-4 right-4 h-px rounded-full"
        />
      </motion.div>
    </motion.div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export function HowItWorks() {
  return (
    <section className="py-24 bg-card/30 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-primary uppercase tracking-wider mb-3"
          >
            Simple Process
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-black text-foreground"
          >
            How It Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-3 text-muted-foreground max-w-xl mx-auto"
          >
            From search to closing, we&apos;ve streamlined every step of the real estate journey.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <StepCard key={step.step} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
