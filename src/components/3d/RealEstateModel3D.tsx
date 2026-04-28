"use client";
import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, Sparkles, Environment } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// ── Shared materials (defined outside components so they're created once) ─────
const MAT = {
  white:    new THREE.MeshStandardMaterial({ color: "#f0ede8", roughness: 0.82, metalness: 0.0 }),
  dark:     new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.65, metalness: 0.12 }),
  darkRim:  new THREE.MeshStandardMaterial({ color: "#111111", roughness: 0.55, metalness: 0.20 }),
  concrete: new THREE.MeshStandardMaterial({ color: "#9e9e9e", roughness: 1.0,  metalness: 0.0  }),
  lawn:     new THREE.MeshStandardMaterial({ color: "#4a7d42", roughness: 1.0,  metalness: 0.0  }),
  path:     new THREE.MeshStandardMaterial({ color: "#b0aba4", roughness: 0.95, metalness: 0.0  }),
  glass:    new THREE.MeshStandardMaterial({ color: "#a8c8e0", emissive: new THREE.Color("#fff6e0"), emissiveIntensity: 0.55, roughness: 0.04, metalness: 0.28, transparent: true, opacity: 0.88 }),
  glassWarm:new THREE.MeshStandardMaterial({ color: "#b0cce0", emissive: new THREE.Color("#ffe8c0"), emissiveIntensity: 0.48, roughness: 0.04, metalness: 0.28, transparent: true, opacity: 0.82 }),
  gold:     new THREE.MeshStandardMaterial({ color: "#d4af37", emissive: new THREE.Color("#d4af37"), emissiveIntensity: 0.22, metalness: 0.92, roughness: 0.10 }),
  shrub:    new THREE.MeshStandardMaterial({ color: "#3a7535", roughness: 0.95, metalness: 0.0  }),
  trunk:    new THREE.MeshStandardMaterial({ color: "#6b4423", roughness: 1.0,  metalness: 0.0  }),
};

// ── Compact ornamental shrub ──────────────────────────────────────────────────
function Shrub({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <sphereGeometry args={[0.22, 10, 8]} />
        <primitive object={MAT.shrub} attach="material" />
      </mesh>
    </group>
  );
}

// ── Slim accent tree ──────────────────────────────────────────────────────────
function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 0.45, 6]} />
        <primitive object={MAT.trunk} attach="material" />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <coneGeometry args={[0.32, 0.72, 7]} />
        <primitive object={MAT.shrub} attach="material" />
      </mesh>
      <mesh position={[0, 1.06, 0]} castShadow>
        <coneGeometry args={[0.22, 0.55, 7]} />
        <primitive object={new THREE.MeshStandardMaterial({ color: "#4a8a42", roughness: 0.9 })} attach="material" />
      </mesh>
    </group>
  );
}

// ── Modern flat-roof house ────────────────────────────────────────────────────
// Coordinate system:
//   Walls:  X ∈ [-1.4, 1.4], Y ∈ [-0.50, 0.70], Z ∈ [-1.0, 1.0]
//   Front face at Z = 1.0  (door / windows face +Z)
//   Dark band: Y ∈ [-0.50, -0.10]  (h=0.40)
//   White upper: Y ∈ [-0.10, 0.70] (h=0.80)
//   Flat roof:   Y ∈ [ 0.70, 0.80]
function House() {
  return (
    <group>
      {/* ── Ground ─────────────────────────────────────────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.505, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <primitive object={MAT.lawn} attach="material" />
      </mesh>

      {/* Concrete path to front door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, -0.500, 1.85]}>
        <planeGeometry args={[0.75, 3.8]} />
        <primitive object={MAT.path} attach="material" />
      </mesh>

      {/* ── Foundation slab ─────────────────────────────────────── */}
      <mesh position={[0, -0.506, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.05, 0.012, 2.25]} />
        <primitive object={MAT.concrete} attach="material" />
      </mesh>

      {/* ── Lower dark accent band ──────────────────────────────── */}
      <mesh position={[0, -0.30, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.82, 0.40, 2.02]} />
        <primitive object={MAT.dark} attach="material" />
      </mesh>

      {/* ── Upper white walls ────────────────────────────────────── */}
      <mesh position={[0, 0.30, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.80, 0.80, 2.00]} />
        <primitive object={MAT.white} attach="material" />
      </mesh>

      {/* ── Flat roof with overhang ──────────────────────────────── */}
      <mesh position={[0, 0.755, 0]} castShadow>
        <boxGeometry args={[3.12, 0.10, 2.38]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      {/* Roof soffit (underside front lip, gives depth) */}
      <mesh position={[0, 0.706, 1.10]}>
        <boxGeometry args={[3.12, 0.04, 0.18]} />
        <primitive object={MAT.white} attach="material" />
      </mesh>

      {/* ── Garage door (left of center) ────────────────────────── */}
      {/* Panel frame */}
      <mesh position={[-0.80, -0.22, 1.02]} castShadow>
        <boxGeometry args={[1.02, 0.60, 0.05]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      {/* Horizontal panel lines */}
      {([-0.16, -0.04, 0.08, 0.20] as number[]).map((yOff, i) => (
        <mesh key={i} position={[-0.80, -0.30 + yOff, 1.06]}>
          <boxGeometry args={[0.94, 0.018, 0.018]} />
          <primitive object={MAT.dark} attach="material" />
        </mesh>
      ))}

      {/* ── Entry door (right of center) ────────────────────────── */}
      <mesh position={[0.60, -0.22, 1.02]} castShadow>
        <boxGeometry args={[0.44, 0.82, 0.06]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      {/* Door handle */}
      <mesh position={[0.42, -0.22, 1.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.11, 8]} />
        <primitive object={MAT.gold} attach="material" />
      </mesh>
      {/* Narrow sidelight beside door */}
      <mesh position={[0.90, -0.22, 1.02]}>
        <boxGeometry args={[0.20, 0.80, 0.06]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      <mesh position={[0.90, -0.22, 1.06]}>
        <boxGeometry args={[0.13, 0.71, 0.04]} />
        <primitive object={MAT.glass} attach="material" />
      </mesh>

      {/* ── Main picture window (upper-left band) ───────────────── */}
      {/* Outer frame */}
      <mesh position={[-0.80, 0.30, 1.02]}>
        <boxGeometry args={[1.10, 0.55, 0.07]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      {/* Glass pane */}
      <mesh position={[-0.80, 0.30, 1.06]}>
        <boxGeometry args={[1.00, 0.45, 0.04]} />
        <primitive object={MAT.glass} attach="material" />
      </mesh>
      {/* Center vertical mullion */}
      <mesh position={[-0.80, 0.30, 1.09]}>
        <boxGeometry args={[0.022, 0.45, 0.022]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>

      {/* ── Upper window (right section) ────────────────────────── */}
      <mesh position={[0.60, 0.36, 1.02]}>
        <boxGeometry args={[0.72, 0.38, 0.07]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      <mesh position={[0.60, 0.36, 1.06]}>
        <boxGeometry args={[0.62, 0.28, 0.04]} />
        <primitive object={MAT.glassWarm} attach="material" />
      </mesh>

      {/* ── Left side window ────────────────────────────────────── */}
      {/* Frame (thin box on wall face) */}
      <mesh position={[-1.39, 0.22, 0.10]}>
        <boxGeometry args={[0.06, 0.46, 0.58]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      <mesh position={[-1.42, 0.22, 0.10]}>
        <boxGeometry args={[0.04, 0.36, 0.48]} />
        <primitive object={MAT.glassWarm} attach="material" />
      </mesh>

      {/* ── Right side window ───────────────────────────────────── */}
      <mesh position={[1.39, 0.22, 0.10]}>
        <boxGeometry args={[0.06, 0.46, 0.58]} />
        <primitive object={MAT.darkRim} attach="material" />
      </mesh>
      <mesh position={[1.42, 0.22, 0.10]}>
        <boxGeometry args={[0.04, 0.36, 0.48]} />
        <primitive object={MAT.glassWarm} attach="material" />
      </mesh>

      {/* ── Landscaping ─────────────────────────────────────────── */}
      <Shrub position={[0.22, -0.295, 1.40]} />
      <Shrub position={[0.98, -0.295, 1.40]} />
      <Tree position={[-2.20, -0.505, 0.30]} />
      <Tree position={[2.10, -0.505, -0.50]} />
    </group>
  );
}

// ── Location pin orbiter ──────────────────────────────────────────────────────
function LocationPin({ radius, speed, yBase, phase }: { radius: number; speed: number; yBase: number; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * speed + phase;
    ref.current.position.set(Math.cos(t) * radius, yBase + Math.sin(t * 2.0) * 0.14, Math.sin(t) * radius);
    ref.current.rotation.y = -t;
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 0.15, 0]}>
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.0} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.065, 0.22, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

// ── Golden key orbiter ────────────────────────────────────────────────────────
function GoldenKey({ radius, speed, phase }: { radius: number; speed: number; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * speed + phase;
    ref.current.position.set(Math.cos(t) * radius, 0.75 + Math.sin(t * 1.6) * 0.18, Math.sin(t) * radius);
    ref.current.rotation.y = t * 1.4;
    ref.current.rotation.z = Math.sin(t * 0.55) * 0.30;
  });
  return (
    <group ref={ref} scale={0.30}>
      <mesh>
        <torusGeometry args={[0.30, 0.085, 10, 22]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.72} metalness={0.90} roughness={0.12} />
      </mesh>
      <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.052, 0.052, 0.62, 8]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.45} metalness={0.90} roughness={0.12} />
      </mesh>
      <mesh position={[0.80, -0.10, 0]}>
        <boxGeometry args={[0.065, 0.14, 0.085]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.45} metalness={0.90} roughness={0.12} />
      </mesh>
      <mesh position={[0.95, -0.10, 0]}>
        <boxGeometry args={[0.065, 0.10, 0.085]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.45} metalness={0.90} roughness={0.12} />
      </mesh>
    </group>
  );
}

// ── Price coin orbiter ────────────────────────────────────────────────────────
function PriceCoin({ radius, speed, phase }: { radius: number; speed: number; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * speed + phase;
    ref.current.position.set(Math.cos(t) * radius, 0.10 + Math.sin(t * 1.35) * 0.16, Math.sin(t) * radius);
    ref.current.rotation.y = t * 2.0;
    ref.current.rotation.x = Math.sin(t * 0.85) * 0.45;
  });
  return (
    <group ref={ref}>
      <mesh>
        <cylinderGeometry args={[0.18, 0.18, 0.060, 22]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.80} metalness={0.58} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.033, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.008, 22]} />
        <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.0} metalness={0.5} roughness={0.18} />
      </mesh>
    </group>
  );
}

// ── Interior warmth point light (simulates window glow) ───────────────────────
function WindowLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.intensity = 0.9 + Math.sin(clock.elapsedTime * 1.2) * 0.08;
  });
  return <pointLight ref={ref} position={[0, 0.20, 0.70]} color="#fff0d0" intensity={0.9} distance={3.5} />;
}

// ── Scene ─────────────────────────────────────────────────────────────────────
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.50} />
      <directionalLight
        position={[6, 10, 5]}
        intensity={1.80}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={22}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        color="#fff8f0"
      />
      {/* Cool fill from front-left */}
      <pointLight position={[-5, 3.5, 5]} intensity={0.55} color="#c8d8ff" />
      {/* Rim from behind */}
      <pointLight position={[0, 5, -6]} intensity={0.30} color="#a0b0e0" />
      <WindowLight />

      {/* Environment IBL */}
      <Environment preset="apartment" />

      {/* House (gently floating) */}
      <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.12}>
        <House />
      </Float>

      {/* Orbiters */}
      <LocationPin radius={2.65} speed={0.46} yBase={1.15} phase={0} />
      <LocationPin radius={2.15} speed={0.70} yBase={-0.08} phase={Math.PI * 0.72} />
      <GoldenKey   radius={2.95} speed={0.34} phase={Math.PI * 0.28} />
      <PriceCoin   radius={2.40} speed={0.58} phase={Math.PI * 1.42} />

      {/* Ambient sparkles */}
      <Sparkles count={38} scale={6.5} size={1.1} speed={0.20} color="#6366f1" opacity={0.75} />
      <Sparkles count={18} scale={4.5} size={0.75} speed={0.12} color="#f59e0b" opacity={0.65} />

      {/* Controls */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.9}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 5.5}
        makeDefault
      />

      {/* Post-processing — high threshold keeps only window glow */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.55}
          luminanceSmoothing={0.90}
          intensity={1.20}
          radius={0.65}
        />
      </EffectComposer>
    </>
  );
}

// ── Public export ─────────────────────────────────────────────────────────────
export function RealEstateModel3D() {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [5.2, 3.5, 5.8], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
