'use client';

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

/* ── Gold Ring (same geometry/material as JewelleryScene) ── */
function GoldRing() {
  const groupRef = useRef<THREE.Group>(null!);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C9A45C',
        metalness: 1.0,
        roughness: 0.08,
        envMapIntensity: 2.5,
      }),
    []
  );

  const gemMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#CBA49F',
        metalness: 0.1,
        roughness: 0.04,
        envMapIntensity: 3.0,
        transparent: true,
        opacity: 0.90,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.18;
    groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.07;
    groupRef.current.position.y = Math.sin(t * 0.6) * 0.06;
  });

  return (
    <group ref={groupRef}>
      <mesh material={goldMat}>
        <torusGeometry args={[1.1, 0.14, 32, 96]} />
      </mesh>
      <mesh position={[1.1, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
        <cylinderGeometry args={[0.19, 0.19, 0.11, 16]} />
      </mesh>
      <mesh position={[1.1, 0, 0]} material={gemMat}>
        <octahedronGeometry args={[0.23, 0]} />
      </mesh>
      {([0, 1, 2, 3] as const).map((i) => {
        const a = (i * Math.PI) / 2;
        return (
          <mesh key={i} position={[1.1 + Math.cos(a) * 0.21, 0.13, Math.sin(a) * 0.21]} material={goldMat}>
            <cylinderGeometry args={[0.025, 0.025, 0.14, 8]} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ── Soft warm particles ── */
function Particles({ count = 65 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  const mat = useMemo(
    () => new THREE.PointsMaterial({ size: 0.028, color: '#C9A45C', transparent: true, opacity: 0.45, sizeAttenuation: true }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.04;
    ref.current.rotation.x = t * 0.02;
  });

  return <points ref={ref} geometry={geo} material={mat} />;
}

/* ── Mouse parallax camera ── */
function CameraRig() {
  const { camera, gl } = useThree();
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = gl.domElement;
    function onMove(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      target.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
      target.current.y = -((e.clientY - rect.top) / rect.height - 0.5) * 0.8;
    }
    canvas.addEventListener('mousemove', onMove, { passive: true });
    return () => canvas.removeEventListener('mousemove', onMove);
  }, [gl.domElement]);

  useFrame(() => {
    camera.position.x += (target.current.x * 0.6 - camera.position.x) * 0.05;
    camera.position.y += (target.current.y * 0.4 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ── Canvas — transparent, lets CSS gradient show through ── */
export default function AboutScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.5], fov: 42 }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      dpr={Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.5)}
    >
      <directionalLight position={[3, 4, 2]} intensity={3.0} color="#E8D4A8" />
      <directionalLight position={[-2, 1, -3]} intensity={0.8} color="#DBC4AC" />
      <directionalLight position={[0, -2, 3]} intensity={1.0} color="#CBA49F" />
      <ambientLight intensity={1.2} color="#EEE4DA" />

      <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.4}>
        <GoldRing />
      </Float>
      <Particles count={50} />
      <CameraRig />
    </Canvas>
  );
}
