"use client";
import { useRef, useMemo, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, MeshReflectorMaterial, Sparkles, Environment } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// ── Deterministic pseudo-random (avoids hydration mismatch) ──────────────────
function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ── Pre-baked shared window textures (4 variants) ────────────────────────────
const WINDOW_TEXTURES: THREE.CanvasTexture[] = [];
function getWindowTextures() {
  if (WINDOW_TEXTURES.length) return WINDOW_TEXTURES;
  const rng = makeRng(42);
  for (let v = 0; v < 4; v++) {
    const canvas = document.createElement("canvas");
    canvas.width = 64; canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#071020";
    ctx.fillRect(0, 0, 64, 128);
    for (let row = 0; row < 18; row++) {
      for (let col = 0; col < 4; col++) {
        const lit = rng() > 0.32;
        const warm = rng() > 0.55;
        ctx.fillStyle = lit
          ? warm
            ? `rgba(255,${160 + rng() * 80},${60 + rng() * 80},0.95)`
            : `rgba(${80 + rng() * 60},${140 + rng() * 80},255,0.9)`
          : "rgba(8,16,42,0.85)";
        ctx.fillRect(col * 16 + 2, row * 7 + 2, 12, 4);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    WINDOW_TEXTURES.push(tex);
  }
  return WINDOW_TEXTURES;
}

// ── Instanced city buildings ──────────────────────────────────────────────────
const COLORS = ["#1e3a5f", "#1e2d4f", "#2d1b4e", "#1a3a4a", "#2a2a3e", "#1a2540"];
const EMISSIVES = ["#1e40af", "#312e81", "#4c1d95", "#065f46", "#1e1b4b", "#0f4c81"];

const dummy = new THREE.Object3D();

function CityBuildings() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const riseStart = useRef(Date.now());
  const risen = useRef<boolean[]>([]);

  const rng = useMemo(() => makeRng(99), []);
  const buildingData = useMemo(() => {
    const r = makeRng(99);
    const items: {
      x: number; z: number; height: number; width: number; depth: number;
      colorIdx: number; delay: number;
    }[] = [];
    for (let x = -12; x <= 12; x += 3) {
      for (let z = -12; z <= 12; z += 3) {
        if (Math.abs(x) < 3 && Math.abs(z) < 3) continue;
        items.push({
          x: x + (r() - 0.5) * 0.8,
          z: z + (r() - 0.5) * 0.8,
          height: 1 + r() * 8,
          width: 1.2 + r() * 0.8,
          depth: 1.2 + r() * 0.8,
          colorIdx: Math.floor(r() * COLORS.length),
          delay: (Math.abs(x) + Math.abs(z)) * 0.038,
        });
      }
    }
    return items;
  }, []);

  const material = useMemo(() => {
    const texs = typeof window !== "undefined" ? getWindowTextures() : [];
    return new THREE.MeshStandardMaterial({
      map: texs[0] ?? null,
      emissiveMap: texs[1] ?? null,
      emissive: new THREE.Color("#1e40af"),
      emissiveIntensity: 0.25,
      metalness: 0.4,
      roughness: 0.55,
    });
  }, []);

  useEffect(() => {
    if (!meshRef.current) return;
    risen.current = new Array(buildingData.length).fill(false);
    buildingData.forEach((b, i) => {
      dummy.position.set(b.x, 0.005, b.z);
      dummy.scale.set(b.width, 0.01, b.depth);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      const c = new THREE.Color(COLORS[b.colorIdx]);
      meshRef.current!.setColorAt(i, c);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [buildingData]);

  useFrame(() => {
    if (!meshRef.current) return;
    let dirty = false;
    buildingData.forEach((b, i) => {
      if (risen.current[i]) return;
      const elapsed = (Date.now() - riseStart.current) / 1000 - b.delay;
      if (elapsed <= 0) return;
      const t = Math.min(elapsed * 1.4, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      dummy.position.set(b.x, (b.height * ease) / 2, b.z);
      dummy.scale.set(b.width, Math.max(b.height * ease, 0.01), b.depth);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      if (t >= 1) risen.current[i] = true;
      dirty = true;
    });
    if (dirty) meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, buildingData.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <primitive object={material} attach="material" />
    </instancedMesh>
  );
}

// ── Traffic lights rolling along roads ───────────────────────────────────────
function Traffic() {
  const cars = useMemo(() => {
    const r = makeRng(7);
    return Array.from({ length: 14 }, (_, i) => ({
      axis: i % 2 === 0 ? "x" : "z" as "x" | "z",
      lane: (r() - 0.5) * 0.9,
      speed: 0.8 + r() * 1.4,
      offset: r() * 24 - 12,
      color: r() > 0.55 ? "#ff3030" : "#fbbf24",
    }));
  }, []);

  const refs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    cars.forEach((car, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const pos = ((state.clock.elapsedTime * car.speed + car.offset + 12) % 24) - 12;
      if (car.axis === "x") {
        mesh.position.set(pos, 0.06, car.lane);
      } else {
        mesh.position.set(car.lane, 0.06, pos);
      }
    });
  });

  return (
    <>
      {cars.map((car, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) refs.current[i] = el; }}
          position={[0, 0.06, 0]}
        >
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial
            color={car.color}
            emissive={car.color}
            emissiveIntensity={3}
          />
        </mesh>
      ))}
    </>
  );
}

// ── Ground ────────────────────────────────────────────────────────────────────
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <MeshReflectorMaterial
        blur={[400, 100]}
        resolution={512}
        mixBlur={1}
        mixStrength={50}
        roughness={0.95}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#040c1a"
        metalness={0.4}
        mirror={0}
      />
    </mesh>
  );
}

// ── Roads ─────────────────────────────────────────────────────────────────────
function Roads() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[2.2, 28]} />
        <meshStandardMaterial color="#080f1e" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[28, 2.2]} />
        <meshStandardMaterial color="#080f1e" roughness={0.9} />
      </mesh>
      {[-8, -4, 0, 4, 8].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, z]}>
          <planeGeometry args={[0.12, 1.4]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </>
  );
}

// ── Animated colored lights that orbit the city ───────────────────────────────
function OrbitalLights() {
  const l1 = useRef<THREE.PointLight>(null);
  const l2 = useRef<THREE.PointLight>(null);
  const l3 = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (l1.current) {
      l1.current.position.set(Math.sin(t * 0.28) * 9, 7, Math.cos(t * 0.28) * 9);
    }
    if (l2.current) {
      l2.current.position.set(Math.cos(t * 0.18) * 11, 5, Math.sin(t * 0.18) * 11);
    }
    if (l3.current) {
      l3.current.position.set(Math.sin(t * 0.35 + 2) * 7, 9, Math.cos(t * 0.35 + 2) * 7);
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} color="#1a1a40" />
      <directionalLight position={[10, 20, 8]} intensity={0.6} color="#4466ff" />
      <pointLight ref={l1} color="#6366f1" intensity={25} distance={22} />
      <pointLight ref={l2} color="#a855f7" intensity={18} distance={20} />
      <pointLight ref={l3} color="#38bdf8" intensity={12} distance={16} />
    </>
  );
}

// HeroTower removed — the FloatingBuilding component in the hero right panel
// is the showcase tower. Keeping a central road intersection light instead.
function CenterLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (ref.current) ref.current.intensity = 6 + Math.sin(state.clock.elapsedTime * 1.5) * 2;
  });
  return <pointLight ref={ref} position={[0, 3, 0]} color="#818cf8" intensity={6} distance={10} />;
}

// ── Smooth cinematic camera ───────────────────────────────────────────────────
function CameraRig() {
  const target = useRef(new THREE.Vector3(15, 12, 15));

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    target.current.set(
      14 + Math.sin(t * 0.08) * 3,
      11 + Math.sin(t * 0.12) * 1.5,
      14 + Math.cos(t * 0.08) * 3,
    );
    state.camera.position.lerp(target.current, 0.008);
    state.camera.lookAt(0, 1, 0);
  });
  return null;
}

// ── Public export ─────────────────────────────────────────────────────────────
export function CityScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows="soft"
        camera={{ position: [15, 12, 15], fov: 45, near: 0.1, far: 200 }}
        gl={{ alpha: true, powerPreference: "high-performance", antialias: false }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <fog attach="fog" args={["#040b18", 22, 58]} />
          <OrbitalLights />
          <CameraRig />
          <Ground />
          <Roads />
          <CityBuildings />
          <CenterLight />
          <Traffic />
          <Stars radius={80} depth={50} count={2500} factor={3} fade speed={0.4} />
          <Sparkles count={50} scale={20} size={1.2} speed={0.25} color="#818cf8" opacity={0.7} />
          <Environment preset="night" />
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.18}
              luminanceSmoothing={0.85}
              intensity={1.8}
              radius={0.75}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
