"use client";
import { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Environment, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// Shared emissive material for windows — created once
const WINDOW_MATS = (() => {
  const colors = ["#1e3a6e", "#1a2f5e", "#1e2d4f", "#2d1b4e", "#1a3040"];
  const emissives = ["#3b5bd9", "#4f46e5", "#312e81", "#7c3aed", "#0ea5e9"];
  return colors.map((c, i) =>
    new THREE.MeshStandardMaterial({
      color: c,
      emissive: emissives[i],
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.12,
    })
  );
})();

function WindowGrid({ width, height, depth, matIdx }: { width: number; height: number; depth: number; matIdx: number }) {
  const geo = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#0d1a3a";
    ctx.fillRect(0, 0, 128, 256);
    // Draw window grid
    for (let row = 1; row < 22; row++) {
      for (let col = 0; col < 5; col++) {
        const lit = Math.random() > 0.28;
        const warm = Math.random() > 0.6;
        if (lit) {
          ctx.fillStyle = warm
            ? `rgba(255,${180 + Math.random() * 60},${60 + Math.random() * 80},0.95)`
            : `rgba(${100 + Math.random() * 60},${160 + Math.random() * 60},255,0.85)`;
        } else {
          ctx.fillStyle = "rgba(10,20,50,0.9)";
        }
        ctx.fillRect(col * 25 + 3, row * 11 + 2, 19, 7);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.ceil(width * 0.7), Math.ceil(height * 0.35));
    return tex;
  }, [width, height]);

  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    map: geo,
    emissiveMap: geo,
    emissive: new THREE.Color(0.4, 0.5, 1.0),
    emissiveIntensity: 0.35,
    metalness: 0.7,
    roughness: 0.2,
  }), [geo]);

  return (
    <mesh castShadow>
      <boxGeometry args={[width, height, depth]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

function SkyscraperModel() {
  const groupRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.12;
    // Blink beacon
    if (beaconRef.current) {
      beaconRef.current.intensity = 4 + Math.sin(state.clock.elapsedTime * 4) * 2;
    }
  });

  const sections = [
    { w: 2.6,  h: 0.7,  d: 2.6,  y: 0.35,  mat: 0 },   // base podium
    { w: 2.2,  h: 1.0,  d: 2.2,  y: 1.2,   mat: 1 },   // lower podium
    { w: 1.9,  h: 4.0,  d: 1.9,  y: 4.2,   mat: 2 },   // lower tower
    { w: 1.5,  h: 3.5,  d: 1.5,  y: 8.15,  mat: 3 },   // mid tower
    { w: 1.15, h: 2.8,  d: 1.15, y: 11.3,  mat: 4 },   // upper tower
    { w: 0.8,  h: 1.6,  d: 0.8,  y: 13.5,  mat: 0 },   // crown
  ];

  return (
    <group ref={groupRef}>
      {sections.map((s, i) => (
        <group key={i} position={[0, s.y - 7, 0]}>
          <WindowGrid width={s.w} height={s.h} depth={s.d} matIdx={s.mat} />
        </group>
      ))}

      {/* Spire */}
      <mesh position={[0, 8.2, 0]} castShadow>
        <cylinderGeometry args={[0, 0.08, 3.5, 8]} />
        <meshStandardMaterial color="#4f46e5" emissive="#7c3aed" emissiveIntensity={1.2} metalness={1} roughness={0} />
      </mesh>

      {/* Beacon */}
      <mesh position={[0, 9.95, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial emissive="#f472b6" emissiveIntensity={6} />
      </mesh>
      <pointLight ref={beaconRef} position={[0, 9.95, 0]} color="#f472b6" intensity={6} distance={8} />

      {/* Corner accent lights */}
      <pointLight position={[1.3, 1, 1.3]} color="#6366f1" intensity={3} distance={5} />
      <pointLight position={[-1.3, 1, -1.3]} color="#8b5cf6" intensity={2} distance={5} />
    </group>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.2} color="#1a1a3e" />
      <directionalLight position={[5, 10, 5]} intensity={0.6} color="#6080ff" />
      <pointLight position={[-4, 4, -4]} color="#818cf8" intensity={8} distance={15} />

      <Float speed={1.2} floatIntensity={0.4} rotationIntensity={0.08}>
        <SkyscraperModel />
      </Float>

      <Sparkles count={50} scale={12} size={1.2} speed={0.2} color="#818cf8" opacity={0.6} />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.8}
          intensity={2.0}
          radius={0.8}
        />
      </EffectComposer>
    </>
  );
}

export function FloatingBuilding({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [8, 2, 8], fov: 40, near: 0.1, far: 100 }}
        gl={{ alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
