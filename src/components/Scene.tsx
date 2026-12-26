"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const ROSE = "#FC1D95", BLUE = "#00A3FE", GOLD = "#D4AF37";
// deterministic pseudo-random, so every visit looks the same
const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

function heart(t: number) {
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x / 8.2, y / 8.2 + 0.5] as const;
}

function Arch() {
  const balloons = useMemo(() => Array.from({ length: 210 }, (_, i) => {
    const t = (i / 210) * Math.PI * 2;
    const [x, y] = heart(t);
    const blue = x > 0.55 && y < 0.75;
    return {
      pos: [x + (rnd(i) - 0.5) * 0.32, y + (rnd(i + 1) - 0.5) * 0.32, (rnd(i + 2) - 0.5) * 0.45] as const,
      r: 0.15 + rnd(i + 3) * 0.09, color: blue ? BLUE : ROSE, metal: blue ? 0.65 : 0.2,
    };
  }), []);
  return (
    <group>
      {balloons.map((b, i) => (
        <mesh key={i} position={b.pos} scale={[b.r, b.r * 1.12, b.r]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshPhysicalMaterial color={b.color} metalness={b.metal} roughness={0.22} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

const tube = (pts: [number, number][]) =>
  new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "catmullrom", 0.2);

function Numbers() {
  const two = useMemo(() => tube([[-.28, .32], [-.15, .52], [.15, .52], [.28, .3], [.1, .02], [-.28, -.45], [.3, -.45]]), []);
  const five = useMemo(() => tube([[.27, .52], [-.2, .52], [-.25, .08], [.05, .15], [.28, -.05], [.24, -.35], [0, -.48], [-.27, -.38]]), []);
  return (
    <group position={[-0.38, -1.62, 1.05]} scale={0.85}>
      {[two, five].map((curve, i) => (
        <group key={i} position={[i * 0.75, 0, 0]}>
          <mesh><tubeGeometry args={[curve, 80, 0.11, 12]} /><meshStandardMaterial color="#f7f2e8" roughness={0.4} /></mesh>
          <mesh position={[0, 0, 0.1]}><tubeGeometry args={[curve, 80, 0.028, 8]} /><meshBasicMaterial color="#ffd98a" /></mesh>
        </group>
      ))}
    </group>
  );
}

function Tables() {
  return (
    <group>
      {[[-0.85, 0.75], [0.15, 1.05], [1.05, 0.65]].map(([x, h], i) => (
        <group key={i} position={[x, -2.1 + h / 2, 0.25]}>
          <mesh><cylinderGeometry args={[0.3, 0.34, h, 40]} /><meshStandardMaterial color="#e9e4dc" roughness={0.7} /></mesh>
          <mesh position={[0, h / 2 + 0.02, 0]}><cylinderGeometry args={[0.33, 0.33, 0.05, 40]} /><meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} /></mesh>
          <mesh position={[0, h / 2 + 0.2, 0]}><cylinderGeometry args={[0.13, 0.13, 0.3, 8, 2, true]} /><meshBasicMaterial color="#ffc861" wireframe /></mesh>
        </group>
      ))}
      <mesh position={[0, -2.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 64]} /><meshStandardMaterial color="#101014" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Particles({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => new Float32Array(Array.from({ length: 900 }, (_, i) =>
    (rnd(i + 9) - 0.5) * [7, 6, 3][i % 3])), []);
  useFrame(({ clock }) => {
    if (!animate || !ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.04;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.4) * 0.15;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color="#ffdf80" size={0.028} transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

function Rig({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ pointer, clock }) => {
    const g = ref.current;
    if (!g || !animate) return;
    g.rotation.y += (pointer.x * 0.35 + Math.sin(clock.elapsedTime * 0.3) * 0.08 - g.rotation.y) * 0.04;
    g.rotation.x += (-pointer.y * 0.08 - g.rotation.x) * 0.04;
  });
  return (<><group scale={0.88} position={[0, 0.1, 0]}><group ref={ref}><Arch /><Numbers /><Tables /></group></group><Particles animate={animate} /></>);
}

export default function Scene({ animate }: { animate: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 40 }} dpr={[1, 1.5]} frameloop={animate ? "always" : "demand"}
      gl={{ antialias: true, alpha: true }} aria-hidden="true">
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 4, 5]} intensity={1.5} />
      <pointLight position={[-4, 1, 2]} color={ROSE} intensity={28} />
      <pointLight position={[4, 0, 2]} color={BLUE} intensity={30} />
      <pointLight position={[0, 2.5, 2]} color="#ffd27a" intensity={8} />
      <Rig animate={animate} />
    </Canvas>
  );
}
