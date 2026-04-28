"use client";
import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// ── Seeded RNG (no hydration issues) ─────────────────────────────────────────
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
}

// ── Flickering window pane ────────────────────────────────────────────────────
function Window({ pos, phase = 0 }: { pos: [number, number, number]; phase?: number }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame((state) => {
    if (!mat.current) return;
    mat.current.emissiveIntensity = 0.6 + Math.sin(state.clock.elapsedTime * 2.2 + phase) * 0.25;
  });
  return (
    <mesh position={pos}>
      <planeGeometry args={[0.27, 0.21]} />
      <meshStandardMaterial ref={mat} color="#fffde7" emissive="#fbbf24" emissiveIntensity={0.6} />
    </mesh>
  );
}

// ── House ─────────────────────────────────────────────────────────────────────
interface HouseProps {
  position: [number, number, number];
  wallColor: string;
  roofColor: string;
  delay?: number;
}

function House({ position, wallColor, roofColor, delay = 0 }: HouseProps) {
  const group = useRef<THREE.Group>(null!);
  const t0 = useRef(Date.now() + delay * 1000);

  useFrame(() => {
    if (!group.current) return;
    const elapsed = (Date.now() - t0.current) / 1000;
    const p = Math.max(0, Math.min(elapsed / 0.85, 1));
    const ease = 1 - Math.pow(1 - p, 3);
    group.current.position.y = -4 + ease * (position[1] + 4);
  });

  return (
    <group ref={group} position={[position[0], -4, position[2]]}>
      {/* Base / walls */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 1.12, 1.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.6} metalness={0.05} />
      </mesh>

      {/* Roof — square pyramid */}
      <mesh position={[0, 1.32, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[0, 1.18, 0.74, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.5} metalness={0.08} />
      </mesh>

      {/* Chimney */}
      <mesh position={[0.38, 1.6, -0.2]} castShadow>
        <boxGeometry args={[0.17, 0.44, 0.17]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>

      {/* Front windows */}
      <Window pos={[-0.41, 0.58, 0.682]} phase={delay} />
      <Window pos={[ 0.41, 0.58, 0.682]} phase={delay + 1.5} />

      {/* Door */}
      <mesh position={[0, 0.22, 0.682]}>
        <planeGeometry args={[0.24, 0.44]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>

      {/* Door knob */}
      <mesh position={[0.09, 0.22, 0.695]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// ── Tree ──────────────────────────────────────────────────────────────────────
function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.09, 0.44, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {[
        { y: 0.76, r: 0.46, h: 0.62 },
        { y: 1.02, r: 0.36, h: 0.52 },
        { y: 1.24, r: 0.23, h: 0.4  },
      ].map((tier, i) => (
        <mesh key={i} position={[0, tier.y, 0]} castShadow>
          <cylinderGeometry args={[0, tier.r, tier.h, 7]} />
          <meshStandardMaterial
            color={i === 2 ? "#16a34a" : i === 1 ? "#15803d" : "#166534"}
            emissive="#14532d"
            emissiveIntensity={0.08}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

// ── Floating location pin ─────────────────────────────────────────────────────
function LocationPin() {
  const group = useRef<THREE.Group>(null!);
  const light = useRef<THREE.PointLight>(null!);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current.position.y = 4.2 + Math.sin(t * 1.4) * 0.22;
    group.current.rotation.y = t * 0.45;
    if (light.current) light.current.intensity = 3 + Math.sin(t * 2.5) * 1.2;
  });

  return (
    <group ref={group} position={[0, 4.2, 0]}>
      {/* Sphere head */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <sphereGeometry args={[0.32, 20, 20]} />
        <meshStandardMaterial
          color="#ef4444" emissive="#dc2626" emissiveIntensity={0.55}
          metalness={0.5} roughness={0.2}
        />
      </mesh>
      {/* Inner dot */}
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={1.2} />
      </mesh>
      {/* Tail cone */}
      <mesh position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0, 0.2, 0.62, 12]} />
        <meshStandardMaterial
          color="#ef4444" emissive="#dc2626" emissiveIntensity={0.55}
          metalness={0.5} roughness={0.2}
        />
      </mesh>
      {/* Glow */}
      <pointLight ref={light} color="#f87171" intensity={3} distance={4} />
    </group>
  );
}

// ── Small moving cars ─────────────────────────────────────────────────────────
function Cars() {
  const r = rng(55);
  const cars = Array.from({ length: 4 }, (_, i) => ({
    axis: i % 2 === 0 ? "x" : "z" as "x" | "z",
    speed: 0.9 + r() * 0.8,
    offset: r() * 12 - 6,
    color: ["#3b82f6", "#f59e0b", "#10b981", "#ec4899"][i],
  }));

  const refs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    cars.forEach((car, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const pos = ((state.clock.elapsedTime * car.speed + car.offset + 6) % 12) - 6;
      mesh.position.set(
        car.axis === "x" ? pos : 0.35,
        0.12,
        car.axis === "z" ? pos : 0.35,
      );
    });
  });

  return (
    <>
      {cars.map((car, i) => (
        <mesh key={i} ref={(el) => { if (el) refs.current[i] = el; }}>
          <boxGeometry args={[0.32, 0.14, 0.18]} />
          <meshStandardMaterial color={car.color} emissive={car.color} emissiveIntensity={0.6} metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
    </>
  );
}

// ── Slowly orbiting camera ────────────────────────────────────────────────────
function OrbitCamera() {
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.14;
    state.camera.position.set(Math.sin(t) * 8, 4.2, Math.cos(t) * 8);
    state.camera.lookAt(0, 0.8, 0);
  });
  return null;
}

// ── Ground ────────────────────────────────────────────────────────────────────
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 16]} />
      <meshStandardMaterial color="#1a2e1a" roughness={0.9} />
    </mesh>
  );
}

// ── Roads ─────────────────────────────────────────────────────────────────────
function Roads() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[1.1, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[14, 1.1]} />
        <meshStandardMaterial color="#111827" roughness={0.88} />
      </mesh>
      {/* Centre cross dashes */}
      {[-3, -1.5, 0, 1.5, 3].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
          <planeGeometry args={[0.1, 1.0]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </>
  );
}

// ── Main scene ────────────────────────────────────────────────────────────────
const HOUSES: HouseProps[] = [
  { position: [-2.9, 0, -2.9], wallColor: "#dbeafe", roofColor: "#1e3a8a", delay: 0   },
  { position: [ 2.9, 0, -2.9], wallColor: "#fef3c7", roofColor: "#92400e", delay: 0.18 },
  { position: [-2.9, 0,  2.9], wallColor: "#f0fdf4", roofColor: "#14532d", delay: 0.35 },
  { position: [ 2.9, 0,  2.9], wallColor: "#fdf4ff", roofColor: "#581c87", delay: 0.52 },
];

const TREES: [number, number, number][] = [
  [-1.3, 0, -4.5], [1.3, 0, -4.5],
  [-4.5, 0, -1.3], [-4.5, 0,  1.3],
  [ 4.5, 0, -1.3], [ 4.5, 0,  1.3],
  [-1.3, 0,  4.5], [ 1.3, 0,  4.5],
];

function Scene() {
  return (
    <>
      <ambientLight intensity={0.45} color="#d1fae5" />
      <directionalLight position={[6, 12, 6]} intensity={0.9} color="#fef9c3" castShadow shadow-mapSize={[512, 512]} />
      <pointLight position={[0, 6, 0]} color="#818cf8" intensity={4} distance={14} />

      <OrbitCamera />
      <Ground />
      <Roads />
      <Cars />

      {HOUSES.map((h, i) => <House key={i} {...h} />)}
      {TREES.map((pos, i) => <Tree key={i} position={pos} />)}

      <LocationPin />

      <Sparkles count={25} scale={10} size={0.9} speed={0.18} color="#fbbf24" opacity={0.45} />

      <EffectComposer>
        <Bloom luminanceThreshold={0.25} intensity={1.6} radius={0.7} />
      </EffectComposer>
    </>
  );
}

export function NeighborhoodScene({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        shadows="soft"
        camera={{ position: [8, 4.2, 8], fov: 44 }}
        gl={{ alpha: true, powerPreference: "high-performance", antialias: false }}
        dpr={[1, 1.5]}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
