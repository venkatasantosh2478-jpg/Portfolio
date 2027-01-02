import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function Orbit({ radius, speed, tilt, color, n = 3, size = 0.07 }: { radius: number; speed: number; tilt: [number, number, number]; color: string; n?: number; size?: number }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, d) => (g.current.rotation.z += d * speed));
  return (
    <group rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.004, 8, 120]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} />
      </mesh>
      <group ref={g}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
              <sphereGeometry args={[size, 16, 16]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Scene({ simple }: { simple: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  useFrame((state, d) => {
    // cursor-responsive parallax (eased)
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, state.pointer.x * 0.35, 3, d);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -state.pointer.y * 0.25, 3, d);
    core.current.rotation.x += d * 0.15;
    core.current.rotation.y += d * 0.2;
  });
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 4]} intensity={40} color="#60a5fa" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#a78bfa" />
      <group ref={root}>
        <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
          <mesh ref={core} position={[0, 0, -1.2]}>
            <icosahedronGeometry args={[1.5, 1]} />
            <meshStandardMaterial color="#1e3a8a" wireframe transparent opacity={0.55} emissive="#3b82f6" emissiveIntensity={0.35} />
          </mesh>
        </Float>
        <Orbit radius={2.4} speed={0.35} tilt={[1.2, 0.2, 0]} color="#3b82f6" />
        <Orbit radius={2.9} speed={-0.25} tilt={[1.0, -0.6, 0.4]} color="#8b5cf6" />
        {!simple && (
          <>
            <Orbit radius={3.4} speed={0.18} tilt={[0.6, 0.9, 0]} color="#22d3ee" n={2} size={0.06} />
            <Float speed={2} floatIntensity={1.2}>
              <mesh position={[-3, 1.6, -0.5]}>
                <octahedronGeometry args={[0.32]} />
                <meshStandardMaterial color="#8b5cf6" wireframe />
              </mesh>
            </Float>
            <Float speed={1.6} floatIntensity={1}>
              <mesh position={[3.1, -1.5, -0.3]}>
                <boxGeometry args={[0.4, 0.4, 0.4]} />
                <meshStandardMaterial color="#22d3ee" wireframe />
              </mesh>
            </Float>
          </>
        )}
      </group>
    </>
  );
}

export default function Hero3D({ simple = false }: { simple?: boolean }) {
  return (
    <Canvas dpr={simple ? 1 : [1, 1.25]} camera={{ position: [0, 0, 7], fov: 45 }} gl={{ alpha: true, antialias: !simple, powerPreference: 'low-power' }} frameloop="always" aria-hidden>
      <Scene simple={simple} />
    </Canvas>
  );
}
