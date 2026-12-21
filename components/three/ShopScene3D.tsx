'use client';

/**
 * ShopScene3D — category-specific cinematic jewellery scenes.
 *
 * Couple Rings note: realistic rigged hand models require external .glb assets
 * which are not part of this codebase. The implemented scene shows two distinct
 * rings (his: wide plain band, hers: slim diamond-set band) approaching each
 * other cinematically from opposite sides with camera dolly. To replace with
 * actual hand models or a prepared video, swap <CoupleRingsScene /> with the
 * appropriate asset loader or <video> element in SceneContent.
 */

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import * as THREE from 'three';
import type { ProductCategory } from '@/lib/types';

/* ── Shared materials ── */
function useMats() {
  const gold = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#C4836A', metalness: 0.98, roughness: 0.07, envMapIntensity: 3.5,
  }), []);
  const goldDeep = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#9A5A3A', metalness: 0.97, roughness: 0.1, envMapIntensity: 3.0,
  }), []);
  const gem = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#EAD8D0', metalness: 0, roughness: 0, transparent: true,
    opacity: 0.84, envMapIntensity: 5.0,
  }), []);
  const pinkGem = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#E8A0B0', metalness: 0, roughness: 0, transparent: true,
    opacity: 0.9, envMapIntensity: 5.0,
  }), []);
  const pearl = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F0E8E0', metalness: 0.1, roughness: 0.12, envMapIntensity: 2.0,
  }), []);
  return { gold, goldDeep, gem, pinkGem, pearl };
}

/* ═══════════════════════════════════════════════════════════
   RINGS — large, beautifully framed, slow craft rotation
   ═══════════════════════════════════════════════════════════ */
function RingsScene() {
  const { gold, gem } = useMats();
  const ref = useRef<THREE.Group>(null!);
  const t   = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    if (!ref.current) return;
    ref.current.rotation.y = t.current * 0.22;
    ref.current.rotation.x = Math.sin(t.current * 0.35) * 0.09;
  });

  return (
    <group ref={ref}>
      <Float speed={0.7} floatIntensity={0.14} rotationIntensity={0}>
        {/* Band */}
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.75, 0.13, 36, 180]} />
        </mesh>
        {/* Prong setting */}
        <mesh material={gold} position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.1, 0.16, 0.16, 28]} />
        </mesh>
        {/* Centre gem — large brilliant-cut octahedron */}
        <mesh material={gem} position={[0, 0.97, 0]}>
          <octahedronGeometry args={[0.24, 1]} />
        </mesh>
        {/* Side accent gems */}
        {([-0.36, 0.36] as number[]).map((x, i) => (
          <mesh key={i} material={gem} position={[x, 0.84, 0.08]}>
            <octahedronGeometry args={[0.09, 0]} />
          </mesh>
        ))}
        {/* Band engraving detail strips */}
        {[-0.18, 0.18].map((z, i) => (
          <mesh key={i} material={gold} rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, z]}>
            <torusGeometry args={[0.75, 0.016, 10, 180]} />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   COUPLE RINGS — cinematic: two rings enter from opposite
   sides and meet centre-screen with camera dolly.
   (Hand model fallback: replace this component with a
   <mesh> loaded from a .glb or a <video> element overlay.)
   ═══════════════════════════════════════════════════════════ */
function CoupleRingsScene() {
  const { gold, goldDeep, gem, pinkGem } = useMats();
  const leftRef  = useRef<THREE.Group>(null!);
  const rightRef = useRef<THREE.Group>(null!);
  const t        = useRef(0);
  const { camera } = useThree();

  useFrame((_, dt) => {
    t.current += dt;
    const tc = t.current;

    // Both rings slide in over 2.4 s, cubic ease-out
    const prog  = Math.min(1, tc / 2.4);
    const eased = 1 - Math.pow(1 - prog, 3);

    if (leftRef.current) {
      leftRef.current.position.x  = THREE.MathUtils.lerp(-3.8, -0.55, eased);
      leftRef.current.position.y  = Math.sin(tc * 0.8) * 0.08;
      leftRef.current.rotation.y  = tc * 0.14;
      leftRef.current.rotation.z  = THREE.MathUtils.lerp(-0.35, -0.12, eased);
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.lerp(3.8, 0.55, eased);
      rightRef.current.position.y = Math.sin(tc * 0.8 + 1.4) * 0.08;
      rightRef.current.rotation.y = -tc * 0.14;
      rightRef.current.rotation.z = THREE.MathUtils.lerp(0.35, 0.12, eased);
    }

    // Camera dolly-in after rings settle (prog 0.75 → 1.0)
    const dolly = Math.max(0, Math.min(1, (prog - 0.72) / 0.28));
    (camera as THREE.PerspectiveCamera).position.z =
      THREE.MathUtils.lerp(5.0, 3.6, dolly);

    // Idle float once settled
    if (prog >= 1 && leftRef.current && rightRef.current) {
      const idle = tc - 2.4;
      leftRef.current.position.y  = Math.sin(idle * 0.55) * 0.08;
      rightRef.current.position.y = Math.sin(idle * 0.55 + 1.1) * 0.08;
    }
  });

  return (
    <group>
      {/* His ring — wide plain polished band */}
      <group ref={leftRef} position={[-3.8, 0, 0]}>
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.68, 0.145, 32, 160]} />
        </mesh>
        {/* Inner chamfer */}
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.68, 0.016, 10, 160]} />
        </mesh>
      </group>

      {/* Her ring — slim band with brilliant pink gem centre */}
      <group ref={rightRef} position={[3.8, 0, 0]}>
        <mesh material={goldDeep} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.085, 32, 160]} />
        </mesh>
        {/* Prong setting */}
        <mesh material={goldDeep} position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.08, 0.13, 0.13, 24]} />
        </mesh>
        {/* Diamond */}
        <mesh material={pinkGem} position={[0, 0.74, 0]}>
          <octahedronGeometry args={[0.17, 1]} />
        </mesh>
        {/* Side accent gems */}
        {([-0.26, 0.26] as number[]).map((x, i) => (
          <mesh key={i} material={gem} position={[x, 0.64, 0.06]}>
            <octahedronGeometry args={[0.07, 0]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   LOCKET SETS — box reveal: locket descends, earrings slide in
   ═══════════════════════════════════════════════════════════ */
function LocketSetsScene() {
  const { gold, gem } = useMats();
  const locketRef = useRef<THREE.Group>(null!);
  const earL      = useRef<THREE.Group>(null!);
  const earR      = useRef<THREE.Group>(null!);
  const t         = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    const tc = t.current;

    const lp = Math.min(1, tc / 1.5);
    const le = 1 - Math.pow(1 - lp, 3);
    if (locketRef.current) {
      locketRef.current.position.y = THREE.MathUtils.lerp(3.0, -0.05, le);
      locketRef.current.rotation.y = tc * 0.22;
    }

    const ep = Math.max(0, Math.min(1, (tc - 0.65) / 1.3));
    const ee = 1 - Math.pow(1 - ep, 3);
    if (earL.current) {
      earL.current.position.x = THREE.MathUtils.lerp(-3.2, -0.82, ee);
      earL.current.position.y = Math.sin(tc * 0.65) * 0.06;
    }
    if (earR.current) {
      earR.current.position.x = THREE.MathUtils.lerp(3.2, 0.82, ee);
      earR.current.position.y = Math.sin(tc * 0.65 + 1.1) * 0.06;
    }
  });

  const Earring = ({ r }: { r: React.RefObject<THREE.Group> }) => (
    <group ref={r}>
      {/* Ear wire hoop */}
      <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.025, 14, 60, Math.PI * 1.6]} />
      </mesh>
      {/* Drop chain */}
      <mesh material={gold} position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
      </mesh>
      {/* Gem drop */}
      <mesh material={gem} position={[0, -0.38, 0]}>
        <octahedronGeometry args={[0.12, 0]} />
      </mesh>
    </group>
  );

  return (
    <group>
      {/* Locket on chain */}
      <group ref={locketRef} position={[0, 3.0, 0]}>
        {/* Chain segment */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} material={gold}
            position={[0, 0.44 + i * 0.1, 0]}
            rotation={[i % 2 === 0 ? 0 : Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.045, 0.014, 8, 18]} />
          </mesh>
        ))}
        {/* Bail */}
        <mesh material={gold} position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.055, 0.016, 8, 20]} />
        </mesh>
        {/* Locket body */}
        <mesh material={gold}>
          <cylinderGeometry args={[0.32, 0.32, 0.08, 56]} />
        </mesh>
        {/* Front face gem */}
        <mesh material={gem} position={[0, 0.045, 0]}>
          <circleGeometry args={[0.18, 48]} />
        </mesh>
        {/* Hinge */}
        <mesh material={gold} position={[0.32, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.1, 10]} />
        </mesh>
      </group>

      <Earring r={earL} />
      <Earring r={earR} />
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   HAND CUFFS — large open cuff, spins fast then settles
   ═══════════════════════════════════════════════════════════ */
function HandCuffsScene() {
  const { gold, gem } = useMats();
  const ref = useRef<THREE.Group>(null!);
  const t   = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    if (!ref.current) return;
    const settle  = Math.min(1, t.current / 2.8);
    const speed   = 1.6 * (1 - settle * 0.78) + 0.18;
    ref.current.rotation.y += dt * speed;
    ref.current.rotation.x = Math.sin(t.current * 0.4) * 0.11;
    ref.current.position.y = Math.sin(t.current * 0.6) * 0.07;
  });

  return (
    <group ref={ref} rotation={[0.26, 0, 0]}>
      <Float speed={0.5} floatIntensity={0.1} rotationIntensity={0}>
        {/* Main arc — 285° open cuff */}
        <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.72, 0.24, 28, 120, Math.PI * 1.58]} />
        </mesh>
        {/* Centre gem */}
        <mesh material={gem} position={[0, 0, 0.98]}>
          <octahedronGeometry args={[0.16, 0]} />
        </mesh>
        {/* Flanking gems */}
        {([-0.52, 0.52] as number[]).map((x, i) => (
          <mesh key={i} material={gold} position={[x, 0, 0.88]}>
            <sphereGeometry args={[0.07, 12, 12]} />
          </mesh>
        ))}
        {/* Engraved edge rings */}
        {[-0.26, 0.26].map((z, i) => (
          <mesh key={i} material={gold} rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, z]}>
            <torusGeometry args={[0.72, 0.018, 10, 120, Math.PI * 1.58]} />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   BRACELETS — three stacked bracelets with staggered reveal
   ═══════════════════════════════════════════════════════════ */
function BraceletsScene() {
  const { gold, gem, pinkGem } = useMats();
  type Ref3 = React.RefObject<THREE.Group>;
  const refs: Ref3[] = [
    useRef<THREE.Group>(null!), // eslint-disable-line react-hooks/rules-of-hooks
    useRef<THREE.Group>(null!), // eslint-disable-line react-hooks/rules-of-hooks
    useRef<THREE.Group>(null!), // eslint-disable-line react-hooks/rules-of-hooks
  ];
  const t      = useRef(0);
  const DELAYS = [0, 0.38, 0.76];
  const RADII  = [0.72, 0.65, 0.58];
  const STACK  = [-0.52, 0, 0.52];
  const GEMS   = [gem, pinkGem, gem];

  useFrame((_, dt) => {
    t.current += dt;
    refs.forEach((r, i) => {
      if (!r.current) return;
      const prog = Math.min(1, Math.max(0, (t.current - DELAYS[i]) / 1.3));
      const e    = 1 - Math.pow(1 - prog, 3);
      r.current.scale.setScalar(e);
      r.current.rotation.y = t.current * 0.28 + i * 0.9;
      r.current.position.y = STACK[i] + Math.sin(t.current * 0.55 + i) * 0.045;
    });
  });

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {refs.map((r, i) => (
        <group key={i} ref={r} scale={0}>
          {/* Bracelet band */}
          <mesh material={gold}>
            <torusGeometry args={[RADII[i], 0.048, 18, 140]} />
          </mesh>
          {/* Gem centrepiece at bottom */}
          <mesh material={GEMS[i]} position={[0, -RADII[i], 0]}>
            <octahedronGeometry args={[0.1, 0]} />
          </mesh>
          {/* Decorative beads */}
          {Array.from({ length: 10 }).map((_, j) => {
            const a = (j / 10) * Math.PI * 2;
            return (
              <mesh key={j} material={gold}
                position={[Math.cos(a) * RADII[i], Math.sin(a) * RADII[i], 0]}>
                <sphereGeometry args={[0.03, 8, 8]} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   NAILS — 5 press-on nails fan out into manicure display
   ═══════════════════════════════════════════════════════════ */
function NailsScene() {
  const { gold, gem, pinkGem } = useMats();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const refs = Array.from({ length: 5 }, () => useRef<THREE.Group>(null!));
  const t    = useRef(0);

  const ANGLES  = [-0.46, -0.22, 0, 0.22, 0.46];
  const DELAYS  = [0.4,    0.2,  0,  0.2,  0.4];
  const HEIGHTS = [0.28, 0.34, 0.38, 0.34, 0.28];
  const WIDTHS  = [0.17, 0.2,  0.22, 0.2,  0.17];
  const GEM_MAT = [pinkGem, gem, pinkGem, gem, pinkGem];

  useFrame((_, dt) => {
    t.current += dt;
    refs.forEach((r, i) => {
      if (!r.current) return;
      const prog = Math.min(1, Math.max(0, (t.current - DELAYS[i]) / 0.9));
      const e    = 1 - Math.pow(1 - prog, 3);
      r.current.position.x = Math.sin(ANGLES[i]) * 0.82 * e;
      r.current.position.y = (Math.sin(t.current * 0.5 + i * 0.7) * 0.04) * e + (1 - e) * 0.7;
      r.current.rotation.z = ANGLES[i];
      r.current.scale.setScalar(e);
    });
  });

  return (
    <group>
      {refs.map((r, i) => (
        <group key={i} ref={r} scale={0}>
          {/* Oval nail body — capsule shape */}
          <mesh material={gold}>
            <capsuleGeometry args={[WIDTHS[i] * 0.5, HEIGHTS[i] * 0.65, 16, 32]} />
          </mesh>
          {/* Surface gem */}
          <mesh material={GEM_MAT[i]} position={[0, HEIGHTS[i] * 0.14, 0.015]}>
            <sphereGeometry args={[WIDTHS[i] * 0.28, 12, 12]} />
          </mesh>
          {/* Tip hemisphere */}
          <mesh material={gold} position={[0, HEIGHTS[i] * 0.42, 0]}>
            <sphereGeometry args={[WIDTHS[i] * 0.5, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   PENDANTS — chain descends, pendant swings via physics
   ═══════════════════════════════════════════════════════════ */
function PendantsScene() {
  const { gold, gem } = useMats();
  const chainRef   = useRef<THREE.Group>(null!);
  const pendantRef = useRef<THREE.Group>(null!);
  const t          = useRef(0);
  const swing      = useRef({ angle: 0.45, vel: 0 });

  useFrame((_, dt) => {
    t.current += dt;

    // Chain drops from above
    const drop = Math.min(1, t.current / 1.8);
    const de   = 1 - Math.pow(1 - drop, 3);
    if (chainRef.current) {
      chainRef.current.position.y = THREE.MathUtils.lerp(2.8, 0.6, de);
      if (drop >= 1) chainRef.current.rotation.y = t.current * 0.12;
    }

    // Pendulum physics for pendant
    const p = swing.current;
    p.vel = (p.vel + -(0.58 / 1.1) * Math.sin(p.angle) * dt) * 0.975;
    p.angle += p.vel;
    if (pendantRef.current) {
      const swingWeight = Math.max(0, (drop - 0.45) / 0.55);
      pendantRef.current.rotation.z = p.angle * swingWeight;
    }
  });

  const LINK_COUNT = 18;

  return (
    <group>
      <group ref={chainRef} position={[0, 2.8, 0]}>
        {/* Chain links */}
        {Array.from({ length: LINK_COUNT }).map((_, i) => (
          <mesh key={i} material={gold}
            position={[0, -i * 0.1, 0]}
            rotation={[i % 2 === 0 ? 0 : Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.055, 0.016, 10, 22]} />
          </mesh>
        ))}

        {/* Pendant — hangs from chain bottom */}
        <group ref={pendantRef}
          position={[0, -(LINK_COUNT * 0.1 + 0.06), 0]}>
          {/* Bail connector */}
          <mesh material={gold} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.055, 0.015, 10, 20]} />
          </mesh>
          {/* Pendant body — large sphere */}
          <mesh material={gold} position={[0, -0.08, 0]}>
            <sphereGeometry args={[0.3, 36, 36]} />
          </mesh>
          {/* Front gem */}
          <mesh material={gem} position={[0, -0.08, 0.28]}>
            <octahedronGeometry args={[0.16, 1]} />
          </mesh>
          {/* Tapered drop */}
          <mesh material={gold} position={[0, -0.46, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.13, 0.26, 28]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   WAIST CHAINS — flowing circular chain with delicate motion
   ═══════════════════════════════════════════════════════════ */
function WaistChainsScene() {
  const { gold, gem } = useMats();
  const ref = useRef<THREE.Group>(null!);
  const t   = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    if (ref.current) {
      ref.current.rotation.y  = t.current * 0.18;
      ref.current.rotation.x  = Math.sin(t.current * 0.38) * 0.12 + 0.28;
    }
  });

  const LINK_COUNT = 36;
  const RADIUS     = 0.92;

  return (
    <group ref={ref}>
      <Float speed={0.6} floatIntensity={0.1} rotationIntensity={0}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          {Array.from({ length: LINK_COUNT }).map((_, i) => {
            const angle = (i / LINK_COUNT) * Math.PI * 2;
            const r     = RADIUS + Math.sin(i * 0.72) * 0.025;
            return i % 2 === 0 ? (
              <mesh key={i} material={gold}
                position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
                rotation={[0, 0, angle + Math.PI / 2]}>
                <torusGeometry args={[0.045, 0.015, 9, 18]} />
              </mesh>
            ) : (
              <mesh key={i} material={gold}
                position={[Math.cos(angle) * r, Math.sin(angle) * r, Math.sin(i * 1.2) * 0.022]}>
                <sphereGeometry args={[0.028, 9, 9]} />
              </mesh>
            );
          })}
          {/* Centre drop charm */}
          <mesh material={gold} position={[0, -(RADIUS + 0.08), 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.2, 8]} />
          </mesh>
          <mesh material={gem} position={[0, -(RADIUS + 0.26), 0]}>
            <octahedronGeometry args={[0.09, 0]} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════
   Scene switcher + warm rose-gold lighting rig
   ═══════════════════════════════════════════════════════════ */
function SceneContent({ category }: { category: ProductCategory }) {
  return (
    <>
      <ambientLight intensity={0.55} color="#F5EAE0" />
      <directionalLight position={[5, 7, 4]}   intensity={2.0} color="#EBC8A8" castShadow />
      <directionalLight position={[-5, 2, 2]}  intensity={0.65} color="#D4B0BC" />
      <directionalLight position={[0, -2, -6]} intensity={0.5}  color="#F0DDD0" />
      <pointLight position={[2, 5, 2]}         intensity={1.2}  color="#F0D0B0" distance={16} />
      <pointLight position={[-2, 1, 4]}        intensity={0.7}  color="#E8C8C8" distance={12} />
      {category === 'couple-rings' && (
        <pointLight position={[0, 0, 4]}       intensity={1.0}  color="#E8B8C8" distance={9} />
      )}
      <Environment preset="studio" />

      {category === 'rings'        && <RingsScene />}
      {category === 'couple-rings' && <CoupleRingsScene />}
      {category === 'locket-sets'  && <LocketSetsScene />}
      {category === 'hand-cuffs'   && <HandCuffsScene />}
      {category === 'bracelets'    && <BraceletsScene />}
      {category === 'nails'        && <NailsScene />}
      {category === 'pendants'     && <PendantsScene />}
      {category === 'waist-chains' && <WaistChainsScene />}
    </>
  );
}

export default function ShopScene3D({ category }: { category: ProductCategory }) {
  // Camera starts at z=5 for couple rings (rings come in from far sides)
  const initZ = category === 'couple-rings' ? 5.0 : 4.0;
  return (
    <Canvas
      camera={{ position: [0, 0.1, initZ], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <SceneContent category={category} />
    </Canvas>
  );
}
