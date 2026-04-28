"use client";
import { useRef } from "react";
import {
  motion,
  useMotionValue, useSpring, useTransform,
  useMotionTemplate,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
}

// Detect touch device once at module level (safe because it's client-only)
const isTouch =
  typeof window !== "undefined" &&
  ("ontouchstart" in window || navigator.maxTouchPoints > 0);

export function TiltCard({ children, className, intensity = 10, glare = true }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springCfg = { stiffness: 220, damping: 28, mass: 0.6 };
  const x = useSpring(rawX, springCfg);
  const y = useSpring(rawY, springCfg);

  const rotateX = useTransform(y, [-0.5, 0.5], [`${intensity}deg`, `-${intensity}deg`]);
  const rotateY = useTransform(x, [-0.5, 0.5], [`-${intensity}deg`, `${intensity}deg`]);

  // Glare radial gradient follows mouse
  const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);
  const glareOpacity = useSpring(useMotionValue(0), { stiffness: 200, damping: 30 });
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.13) 0%, transparent 65%)`;

  if (isTouch) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: "1000px" }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        rawX.set((e.clientX - rect.left) / rect.width - 0.5);
        rawY.set((e.clientY - rect.top) / rect.height - 0.5);
        glareOpacity.set(1);
      }}
      onMouseLeave={() => {
        rawX.set(0);
        rawY.set(0);
        glareOpacity.set(0);
      }}
      className={cn("relative", className)}
    >
      {children}
      {glare && (
        <motion.div
          style={{ background: glareBg, opacity: glareOpacity }}
          className="absolute inset-0 rounded-[inherit] pointer-events-none z-10"
        />
      )}
    </motion.div>
  );
}
