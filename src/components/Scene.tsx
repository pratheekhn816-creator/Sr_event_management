"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const GOLD = "#d6b15b";
const BLUE = "#16c9ff";
const PINK = "#ff258d";
const ivory = "#fff8ee";
const rand = (value: number) => {
  const number = Math.sin(value * 127.1) * 43758.5453;
  return number - Math.floor(number);
};

function Backdrop() {
  const folds = useMemo(() => Array.from({ length: 45 }, (_, index) => ({
    x: -4.8 + index * 0.22,
    shade: index % 3 === 0 ? "#fffdf8" : index % 3 === 1 ? "#e8e0d4" : "#f5eee4",
  })), []);
  return (
    <group>
      <mesh position={[0, 0.15, -2.25]}>
        <boxGeometry args={[10.5, 4.2, 0.2]} />
        <meshStandardMaterial color="#f4eee5" roughness={0.76} />
      </mesh>
      {folds.map((fold, index) => (
        <mesh key={index} position={[fold.x, 0.15, -2.1]}>
          <boxGeometry args={[0.13, 4.12, 0.12]} />
          <meshStandardMaterial color={fold.shade} roughness={0.5} />
        </mesh>
      ))}
      {[-5.05, 5.05].map((x) => (
        <mesh key={x} position={[x, 0.15, -1.95]}>
          <boxGeometry args={[0.11, 4.4, 0.16]} />
          <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      <mesh position={[0, 2.38, -1.95]}>
        <boxGeometry args={[10.25, 0.12, 0.2]} />
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Ceiling() {
  return (
    <group>
      <mesh position={[0, 3.05, -1.1]}>
        <boxGeometry args={[12.4, 0.24, 1.15]} />
        <meshStandardMaterial color="#30251e" roughness={0.64} />
      </mesh>
      {[-3.4, 0, 3.4].map((x) => (
        <group key={x} position={[x, 2.55, -0.9]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.55, 8]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.12, 0.25, 0.18, 24, 1, true]} />
            <meshStandardMaterial color={GOLD} emissive="#d38b24" emissiveIntensity={0.6} metalness={0.8} roughness={0.24} side={THREE.DoubleSide} />
          </mesh>
          <pointLight color="#ffd28a" intensity={3} distance={4} />
        </group>
      ))}
    </group>
  );
}

function Stage() {
  return (
    <group>
      <mesh position={[0, -2.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 18]} />
        <meshPhysicalMaterial color="#27252a" metalness={0.48} roughness={0.27} clearcoat={0.9} />
      </mesh>
      <mesh position={[0, -2.36, -0.15]}>
        <boxGeometry args={[8.8, 0.42, 2.25]} />
        <meshStandardMaterial color="#f5eee3" roughness={0.42} />
      </mesh>
      <mesh position={[0, -2.13, -0.15]}>
        <boxGeometry args={[8.86, 0.035, 2.3]} />
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Lotus({ animate }: { animate: boolean }) {
  const bloom = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(-0.37, 0.54, 0, 1.18);
    shape.quadraticCurveTo(0.37, 0.54, 0, 0);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.055, bevelEnabled: true, bevelSegments: 3, steps: 1,
      bevelSize: 0.025, bevelThickness: 0.025,
    });
  }, []);
  const petals = useMemo(() => Array.from({ length: 13 }, (_, index) => ({
    angle: -1.23 + index * 0.205,
    width: 0.84 + rand(index + 2) * 0.18,
    length: 1.05 + rand(index + 10) * 0.18,
  })), []);
  useFrame(({ clock }) => {
    if (!bloom.current) return;
    const reveal = animate ? Math.min(clock.elapsedTime / 3.2, 1) : 1;
    const ease = 1 - Math.pow(1 - reveal, 3);
    bloom.current.scale.set(0.08 + ease * 0.92, 0.08 + ease * 0.92, 1);
  });
  return (
    <group position={[0, -0.25, -1.48]}>
      <group ref={bloom}>
        {petals.map((petal, index) => (
          <group key={index} rotation={[0, 0, petal.angle]}>
            <mesh geometry={geometry} position={[0, 0, -0.035]} scale={[petal.width * 1.1, petal.length * 1.1, 1]}>
              <meshStandardMaterial color="#bd913b" metalness={0.72} roughness={0.28} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={geometry} position={[0, 0, 0.015]} scale={[petal.width, petal.length, 1]}>
              <meshPhysicalMaterial color={ivory} roughness={0.28} metalness={0.12} clearcoat={0.8} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.16, 0.12]}>
          <sphereGeometry args={[0.23, 32, 24]} />
          <meshPhysicalMaterial color="#f5c95d" emissive="#c9881e" emissiveIntensity={0.45} metalness={0.78} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

function Sofa() {
  return (
    <group position={[0, -1.72, 0.62]}>
      <mesh position={[0, 0.48, -0.3]}>
        <boxGeometry args={[3.5, 1.08, 0.48]} />
        <meshPhysicalMaterial color="#fffaf2" roughness={0.4} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.06, 0.1]}>
        <boxGeometry args={[3.25, 0.42, 1.05]} />
        <meshPhysicalMaterial color="#f2e9dc" roughness={0.58} />
      </mesh>
      {[-1.7, 1.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.33, 0.02]}>
            <boxGeometry args={[0.38, 0.78, 1.16]} />
            <meshPhysicalMaterial color="#fffaf2" roughness={0.4} clearcoat={0.35} />
          </mesh>
          <mesh position={[x * 0.8, -0.3, 0.1]}>
            <cylinderGeometry args={[0.035, 0.045, 0.5, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.33, 0.3]}>
        <boxGeometry args={[3.3, 0.045, 0.025]} />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  );
}

function Florals() {
  return (
    <group>
      {[-4.05, 4.05].map((x, arrangement) => (
        <group key={x} position={[x, -1.62, 0.38]}>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.28, 0.36, 0.84, 28]} />
            <meshStandardMaterial color={arrangement ? "#d8c18b" : "#f3e5c4"} metalness={0.32} roughness={0.26} />
          </mesh>
          {Array.from({ length: 22 }, (_, index) => {
            const angle = rand(index + arrangement * 30) * Math.PI * 2;
            const radius = 0.18 + rand(index + 80) * 0.5;
            return (
              <mesh key={index} position={[Math.cos(angle) * radius, 1 + rand(index + 24) * 0.66, Math.sin(angle) * radius * 0.4]} scale={[0.12, 0.12, 0.1]}>
                <dodecahedronGeometry args={[1, 1]} />
                <meshPhysicalMaterial color={["#fffaf2", "#f1d9dc", "#e6c971"][index % 3]} roughness={0.3} clearcoat={0.6} />
              </mesh>
            );
          })}
          {Array.from({ length: 7 }, (_, index) => (
            <mesh key={`leaf-${index}`} position={[(index - 3) * 0.12, 0.85 + (index % 2) * 0.12, -0.12]} rotation={[0, 0, (index - 3) * 0.16]}>
              <coneGeometry args={[0.045, 0.72, 8]} />
              <meshStandardMaterial color="#687d55" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function LightStreams({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const data = useMemo(() => {
    const seeds = Array.from({ length: 1500 }, (_, index) => ({
      side: index % 2 ? 1 : -1,
      phase: rand(index + 20),
      speed: 0.06 + rand(index + 40) * 0.1,
      lane: -1.1 + rand(index + 60) * 3.05,
      wave: rand(index + 80) * Math.PI * 2,
      z: -0.82 + rand(index + 100) * 0.35,
    }));
    const positions = new Float32Array(seeds.length * 3);
    const colors = new Float32Array(seeds.length * 3);
    seeds.forEach((seed, index) => {
      const color = new THREE.Color(index % 2 ? BLUE : PINK);
      positions[index * 3] = seed.side * 7;
      positions[index * 3 + 1] = seed.lane;
      positions[index * 3 + 2] = seed.z;
      colors.set([color.r, color.g, color.b], index * 3);
    });
    return { seeds, positions, colors };
  }, []);
  useFrame(({ clock }) => {
    if (!animate || !ref.current) return;
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    data.seeds.forEach((seed, index) => {
      const progress = (seed.phase + clock.elapsedTime * seed.speed) % 1;
      positions[index * 3] = seed.side * (7 - progress * 14);
      positions[index * 3 + 1] = seed.lane + Math.sin(progress * Math.PI * 5 + seed.wave) * 0.24;
      positions[index * 3 + 2] = seed.z + Math.cos(progress * Math.PI * 4 + seed.wave) * 0.12;
    });
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.038} sizeAttenuation vertexColors transparent opacity={0.92} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function LightRibbons() {
  const ribbons = useMemo(() => Array.from({ length: 14 }, (_, index) => {
    const side = index % 2 ? 1 : -1;
    const phase = rand(index + 110) * Math.PI * 2;
    const lane = -0.8 + rand(index + 130) * 2.1;
    const points = Array.from({ length: 48 }, (_, point) => {
      const t = point / 47;
      const x = side * (6.8 - t * 13.6);
      const y = lane + Math.sin(t * Math.PI * 4 + phase) * (0.22 + (index % 3) * 0.12);
      return new THREE.Vector3(x, y, -1.02 - (index % 4) * 0.035);
    });
    const curve = new THREE.CatmullRomCurve3(points);
    return {
      geometry: new THREE.TubeGeometry(curve, 90, index % 3 === 0 ? 0.012 : 0.006, 5, false),
      color: index % 2 ? BLUE : PINK,
    };
  }), []);
  return (
    <group>
      {ribbons.map((ribbon, index) => (
        <mesh key={index} geometry={ribbon.geometry} frustumCulled={false}>
          <meshBasicMaterial color={ribbon.color} transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Set({ animate }: { animate: boolean }) {
  return (
    <>
      <color attach="background" args={["#111115"]} />
      <fog attach="fog" args={["#111115", 15, 28]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[-3, 6, 5]} intensity={2.1} color="#fff2d8" />
      <pointLight position={[-4, 1, 3]} color={PINK} intensity={32} distance={10} />
      <pointLight position={[4, 1.2, 3]} color={BLUE} intensity={34} distance={10} />
      <pointLight position={[0, 1.5, 0]} color="#ffe1a1" intensity={14} distance={8} />
      <Backdrop />
      <Ceiling />
      <Stage />
      <LightRibbons />
      <LightStreams animate={animate} />
      <Lotus animate={animate} />
      <Florals />
      <Sofa />
    </>
  );
}

export default function Scene({ animate }: { animate: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0.15, 14], fov: 35 }} dpr={[1, 1.25]} frameloop={animate ? "always" : "demand"}
      gl={{ antialias: true, alpha: true }} aria-hidden="true" onCreated={({ camera, size }) => {
        const perspective = camera as THREE.PerspectiveCamera;
        const portrait = size.width / size.height < 0.8;
        perspective.position.set(0, 0.15, portrait ? 20 : 14);
        perspective.fov = portrait ? 50 : 35;
        perspective.lookAt(0, 0, 0);
        perspective.updateProjectionMatrix();
      }}>
      <Set animate={animate} />
    </Canvas>
  );
}