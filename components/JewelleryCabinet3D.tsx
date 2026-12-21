'use client';

import { useRef, useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const COLS   = 2;
const ROWS   = 4;
const DRW_W  = 1.58;
const DRW_H  = 0.52;
const DRW_D  = 0.95;
const GAP_X  = 0.0;     // seamless columns
const GAP_Y  = 0.004;   // near-zero row gap
const WALL_T = 0.034;
const OPEN_Z = 1.08;    // ← keep mechanism unchanged

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
export interface CabinetDrawer {
  label: string;
  desc: string;
  href: string;
  jewelleryType: string;
}

/* ─────────────────────────────────────────────
   MATERIAL HELPERS
───────────────────────────────────────────── */
function useMat(params: THREE.MeshStandardMaterialParameters) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => new THREE.MeshStandardMaterial(params), []);
}

/* ─────────────────────────────────────────────
   JEWELLERY CONTENTS — geometry unchanged,
   just re-exported from their own components.
───────────────────────────────────────────── */
function RingCluster() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.06 });
  const gem  = useMat({ color: '#F090B0', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.90 });
  return (
    <group>
      {([-0.42, -0.17, 0.08, 0.33] as const).map((x, i) => (
        <group key={i} position={[x, 0, (i % 2) * 0.07]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={gold}><torusGeometry args={[0.11, 0.021, 14, 56]} /></mesh>
          {i === 2 && <mesh position={[0.11, 0, 0]} material={gem}><octahedronGeometry args={[0.038, 0]} /></mesh>}
        </group>
      ))}
    </group>
  );
}

function BraceletPair() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.08 });
  const rose = useMat({ color: '#F0B8CC', metalness: 0.6, roughness: 0.12 });
  return (
    <group>
      <group position={[-0.28, 0, 0]} rotation={[Math.PI / 2, 0, 0.3]}>
        <mesh material={gold}><torusGeometry args={[0.21, 0.025, 12, 56]} /></mesh>
      </group>
      <group position={[0.18, 0, 0]} rotation={[Math.PI / 2, 0, -0.15]}>
        <mesh material={rose}><torusGeometry args={[0.19, 0.022, 12, 56]} /></mesh>
      </group>
      <mesh position={[0.08, 0.04, -0.1]} material={gold}><octahedronGeometry args={[0.044, 0]} /></mesh>
    </group>
  );
}

function PendantSet() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.07 });
  const gem1 = useMat({ color: '#E8A0B4', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.90 });
  const gem2 = useMat({ color: '#A8D0F0', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.90 });
  const gems = [gold, gem1, gem2];
  return (
    <group>
      {([-0.36, 0, 0.36] as const).map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
            <torusGeometry args={[0.045, 0.007, 8, 24]} />
          </mesh>
          <mesh position={[0, -0.05, 0]} material={gems[i]}>
            <octahedronGeometry args={[0.082, 0]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function NailSet() {
  const cols = ['#F090B0', '#D02050', '#E8C0A8', '#F8A8C0', '#8030B8'] as const;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mats = useMemo(() => cols.map(c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.45 })), []);
  return (
    <group>
      {[-0.40, -0.21, -0.02, 0.17, 0.36].map((x, i) => (
        <mesh key={i} position={[x, 0.01, 0]} rotation={[0.22, 0, 0]} material={mats[i]}>
          <boxGeometry args={[0.11, 0.015, 0.18]} />
        </mesh>
      ))}
    </group>
  );
}

function WaistChains() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.08 });
  return (
    <group>
      {[0, 1, 2].map(i => (
        <group key={i} position={[i * 0.06 - 0.06, 0, i * 0.05 - 0.05]} rotation={[Math.PI / 2, 0, i * 0.5]}>
          <mesh material={gold}><torusGeometry args={[0.19 + i * 0.03, 0.014, 8, 48]} /></mesh>
        </group>
      ))}
    </group>
  );
}

function LocketEarrings() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.07 });
  const gem  = useMat({ color: '#F090B0', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.90 });
  return (
    <group>
      {([-0.28, 0.14] as const).map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.1, 0]} material={gold}><torusGeometry args={[0.052, 0.009, 8, 24]} /></mesh>
          <mesh position={[0, -0.02, 0]} material={i === 0 ? gold : gem}>
            <cylinderGeometry args={[0.07, 0.07, 0.025, 20]} />
          </mesh>
          <mesh position={[0, 0.03, 0.013]} material={gem}><octahedronGeometry args={[0.025, 0]} /></mesh>
        </group>
      ))}
      {([-0.52, 0.52] as const).map((x, i) => (
        <group key={`ear-${i}`} position={[x, -0.03, 0]}>
          <mesh material={gold}><torusGeometry args={[0.055, 0.010, 8, 24]} /></mesh>
          <mesh position={[0, -0.07, 0]} material={gem}><octahedronGeometry args={[0.040, 0]} /></mesh>
        </group>
      ))}
    </group>
  );
}

function HandCuffs() {
  const gold = useMat({ color: '#D4AF60', metalness: 1, roughness: 0.08 });
  const rose = useMat({ color: '#F0A8BC', metalness: 0.6, roughness: 0.12 });
  return (
    <group>
      <group position={[-0.22, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={gold}><torusGeometry args={[0.18, 0.022, 10, 48, Math.PI * 1.6]} /></mesh>
      </group>
      <group position={[0.24, 0, 0]} rotation={[Math.PI / 2, 0, 0.3]}>
        <mesh material={rose}><torusGeometry args={[0.16, 0.019, 10, 48, Math.PI * 1.5]} /></mesh>
      </group>
    </group>
  );
}

function JewelleryContent({ type }: { type: string }) {
  switch (type) {
    case 'rings':        return <RingCluster />;
    case 'couple-rings': return <RingCluster />;
    case 'bracelets':    return <BraceletPair />;
    case 'pendants':     return <PendantSet />;
    case 'nails':        return <NailSet />;
    case 'waist-chains': return <WaistChains />;
    case 'locket-sets':  return <LocketEarrings />;
    case 'hand-cuffs':   return <HandCuffs />;
    default:             return <PendantSet />;
  }
}

/* ─────────────────────────────────────────────
   DRAWER — 3D tray assembly
   GSAP animates the whole group along +Z.
───────────────────────────────────────────── */
interface Drawer3DProps {
  position: [number, number, number];
  jewelleryType: string;
  label: string;
  isOpen: boolean;
  onClick: () => void;
}

function Drawer3D({ position, jewelleryType, label, isOpen, onClick }: Drawer3DProps) {
  const groupRef = useRef<THREE.Group>(null!);

  /* Glossy mauve-burgundy face — high metalness for mirror-like gloss */
  const faceMat   = useMat({ color: '#8F4F68', metalness: 0.55, roughness: 0.08 });
  const faceOpen  = useMat({ color: '#A05878', metalness: 0.55, roughness: 0.08 });
  /* Blush velvet — no metalness, full roughness for fabric feel */
  const velvetMat = useMat({ color: '#EAB0C2', metalness: 0,    roughness: 1.00 });
  const cushionMat = useMat({ color: '#F2C8D8', metalness: 0,   roughness: 0.98 });
  /* Champagne gold handles */
  const goldMat   = useMat({ color: '#D4B060', metalness: 1.00, roughness: 0.07 });

  /* ── UNCHANGED MECHANISM ── */
  useEffect(() => {
    if (!groupRef.current) return;
    gsap.to(groupRef.current.position, {
      z: isOpen ? OPEN_Z : 0,
      duration: isOpen ? 0.45 : 0.40,
      ease: isOpen ? 'power3.out' : 'power2.in',
      overwrite: true,
    });
  }, [isOpen]);

  const W = DRW_W, H = DRW_H, D = DRW_D, T = WALL_T;
  const FZ = D / 2 + T;   // front face Z in group space

  /* jewellery raised and pushed forward so camera sees it at 38° down angle */
  const JEW_Y = -H / 2 + T + 0.085;
  const JEW_Z = D / 3.5;

  return (
    <group ref={groupRef} position={position}>

      {/* ── Clickable front face (glossy mauve panel) ── */}
      <mesh position={[0, 0, FZ]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
        <boxGeometry args={[W, H, T * 2]} />
        <primitive object={isOpen ? faceOpen : faceMat} attach="material" />
      </mesh>

      {/* ── Handle backing plate (thin champagne bar) ── */}
      <mesh position={[0, 0, FZ + T * 2]}>
        <boxGeometry args={[0.28, 0.048, 0.011]} />
        <primitive object={goldMat} attach="material" />
      </mesh>

      {/* ── Handle D-ring arch ── */}
      <group position={[0, 0, FZ + T * 2 + 0.028]} rotation={[Math.PI, 0, 0]}>
        <mesh material={goldMat}>
          <torusGeometry args={[0.082, 0.012, 8, 32, Math.PI]} />
        </mesh>
      </group>

      {/* ── Category label engraved on face ── */}
      <Text
        position={[0, -H * 0.26, FZ + T * 2 + 0.015]}
        fontSize={0.075}
        color="#F8E8DC"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.10}
        maxWidth={W * 0.78}
        fillOpacity={0.88}
      >
        {label.toUpperCase()}
      </Text>

      {/* ── Tray: bottom (velvet floor) ── */}
      <mesh position={[0, -H / 2 + T / 2, 0]}>
        <boxGeometry args={[W - T * 2, T, D]} />
        <primitive object={velvetMat} attach="material" />
      </mesh>

      {/* ── Tray: left wall ── */}
      <mesh position={[-W / 2 + T / 2, 0, 0]}>
        <boxGeometry args={[T, H, D]} />
        <primitive object={velvetMat} attach="material" />
      </mesh>

      {/* ── Tray: right wall ── */}
      <mesh position={[W / 2 - T / 2, 0, 0]}>
        <boxGeometry args={[T, H, D]} />
        <primitive object={velvetMat} attach="material" />
      </mesh>

      {/* ── Tray: back wall ── */}
      <mesh position={[0, 0, -D / 2 + T / 2]}>
        <boxGeometry args={[W - T * 2, H, T]} />
        <primitive object={velvetMat} attach="material" />
      </mesh>

      {/* ── Velvet cushion slab (lighter pink, clearly visible from above) ── */}
      <mesh position={[0, JEW_Y - 0.014, JEW_Z]}>
        <boxGeometry args={[W - T * 6, 0.022, D * 0.65]} />
        <primitive object={cushionMat} attach="material" />
      </mesh>

      {/* ── Jewellery contents ── */}
      {/* Raised higher (JEW_Y) and pushed toward front opening (JEW_Z) */}
      {/* Scale 1.5× so items are clearly visible at camera distance */}
      <group position={[0, JEW_Y, JEW_Z]} scale={1.5}>
        <JewelleryContent type={jewelleryType} />
      </group>

      {/* ── Internal warm light when open — illuminates velvet + jewellery ── */}
      {isOpen && (
        <pointLight
          position={[0, 0.08, JEW_Z]}
          intensity={4.5}
          color="#FFE0C0"
          distance={2.0}
          decay={2}
        />
      )}
    </group>
  );
}

/* ─────────────────────────────────────────────
   CABINET FRAME — glossy mauve body +
   blush-pink boutique room environment
───────────────────────────────────────────── */
function CabinetFrame() {
  const CAB_W = COLS * DRW_W + (COLS - 1) * GAP_X + 0.18;
  const CAB_H = ROWS * DRW_H + (ROWS - 1) * GAP_Y + 0.18;
  const CAB_D = DRW_D + 0.16;
  const P = 0.09;

  /* Glossy mauve-burgundy — matches the reference mockup's smooth lacquer */
  const bodyMat  = useMat({ color: '#7A3A50', metalness: 0.60, roughness: 0.10 });
  /* Champagne gold trim */
  const trimMat  = useMat({ color: '#D4B060', metalness: 0.95, roughness: 0.07 });
  /* Blush-pink walls — soft pearlescent boutique environment */
  const wallMat  = useMat({ color: '#F2D8E6', metalness: 0.0,  roughness: 0.78 });
  /* Warm champagne floor */
  const floorMat = useMat({ color: '#F0E4D4', metalness: 0.08, roughness: 0.60 });
  /* Cabinet interior back (visible through open drawers) */
  const innerMat = useMat({ color: '#5A2838', metalness: 0.3,  roughness: 0.4  });

  return (
    <group>
      {/* Back panel */}
      <mesh position={[0, 0, -CAB_D / 2 + P / 2]}>
        <boxGeometry args={[CAB_W, CAB_H, P]} />
        <primitive object={innerMat} attach="material" />
      </mesh>
      {/* Left side */}
      <mesh position={[-CAB_W / 2 + P / 2, 0, 0]}>
        <boxGeometry args={[P, CAB_H, CAB_D]} />
        <primitive object={bodyMat} attach="material" />
      </mesh>
      {/* Right side */}
      <mesh position={[CAB_W / 2 - P / 2, 0, 0]}>
        <boxGeometry args={[P, CAB_H, CAB_D]} />
        <primitive object={bodyMat} attach="material" />
      </mesh>
      {/* Top */}
      <mesh position={[0, CAB_H / 2 - P / 2, 0]}>
        <boxGeometry args={[CAB_W, P, CAB_D]} />
        <primitive object={bodyMat} attach="material" />
      </mesh>
      {/* Bottom */}
      <mesh position={[0, -CAB_H / 2 + P / 2, 0]}>
        <boxGeometry args={[CAB_W, P, CAB_D]} />
        <primitive object={bodyMat} attach="material" />
      </mesh>

      {/* Gold crown trim — wider overhang for luxury look */}
      <mesh position={[0, CAB_H / 2 + 0.032, 0]}>
        <boxGeometry args={[CAB_W + 0.10, 0.062, CAB_D + 0.10]} />
        <primitive object={trimMat} attach="material" />
      </mesh>
      {/* Gold base trim */}
      <mesh position={[0, -CAB_H / 2 - 0.032, 0]}>
        <boxGeometry args={[CAB_W + 0.10, 0.062, CAB_D + 0.10]} />
        <primitive object={trimMat} attach="material" />
      </mesh>

      {/* Front face trim rails */}
      <mesh position={[0, CAB_H / 2 - P * 0.75, CAB_D / 2]}>
        <boxGeometry args={[CAB_W, P * 0.45, P * 0.45]} />
        <primitive object={trimMat} attach="material" />
      </mesh>
      <mesh position={[0, -CAB_H / 2 + P * 0.75, CAB_D / 2]}>
        <boxGeometry args={[CAB_W, P * 0.45, P * 0.45]} />
        <primitive object={trimMat} attach="material" />
      </mesh>
      <mesh position={[-CAB_W / 2 + P * 0.75, 0, CAB_D / 2]}>
        <boxGeometry args={[P * 0.45, CAB_H, P * 0.45]} />
        <primitive object={trimMat} attach="material" />
      </mesh>
      <mesh position={[CAB_W / 2 - P * 0.75, 0, CAB_D / 2]}>
        <boxGeometry args={[P * 0.45, CAB_H, P * 0.45]} />
        <primitive object={trimMat} attach="material" />
      </mesh>

      {/* Legs (4 corners) */}
      {([-1, 1] as const).flatMap(sx =>
        ([-1, 1] as const).map((sz, j) => (
          <mesh key={`leg-${sx}-${j}`}
            position={[sx * (CAB_W / 2 - 0.1), -CAB_H / 2 - 0.24, sz * (CAB_D / 2 - 0.1)]}>
            <cylinderGeometry args={[0.040, 0.030, 0.48, 10]} />
            <primitive object={trimMat} attach="material" />
          </mesh>
        ))
      )}

      {/* ── Boutique room — blush pink & warm cream ── */}
      {/* Back wall */}
      <mesh position={[0, 1.6, -CAB_D / 2 - 1.6]}>
        <planeGeometry args={[22, 16]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* Left wall */}
      <mesh position={[-8.5, 1.6, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[14, 16]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* Right wall */}
      <mesh position={[8.5, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[14, 16]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* Floor — warm champagne */}
      <mesh position={[0, -CAB_H / 2 - 0.66, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 16]} />
        <primitive object={floorMat} attach="material" />
      </mesh>

      {/* Floor shadow contact ellipse */}
      <mesh position={[0, -CAB_H / 2 - 0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}
        scale={[CAB_W * 0.6, CAB_D * 0.6, 1]}>
        <circleGeometry args={[1, 36]} />
        <meshStandardMaterial color="#6A2838" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────
   CAMERA — 38° downward for clear tray visibility
───────────────────────────────────────────── */
function CameraRig() {
  const { camera } = useThree();
  useEffect(() => {
    /* Steeper downward angle (38°) so open drawer interiors are clearly visible */
    camera.position.set(0, 3.0, 3.8);
    camera.lookAt(0, -0.2, 0.5);
  }, [camera]);
  return null;
}

/* ─────────────────────────────────────────────
   SCENE
───────────────────────────────────────────── */
function CabinetScene({
  drawers,
  openDrawerIdx,
  onDrawerClick,
}: {
  drawers: CabinetDrawer[];
  openDrawerIdx: number | null;
  onDrawerClick: (i: number) => void;
}) {
  const positions = useMemo<[number, number, number][]>(() => {
    const out: [number, number, number][] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * (DRW_W + GAP_X);
        const y = ((ROWS - 1) / 2 - r) * (DRW_H + GAP_Y);
        out.push([x, y, 0]);
      }
    }
    return out;
  }, []);

  return (
    <>
      <CameraRig />

      {/* ── Boutique lighting ── */}
      {/* Warm ambient — lifts overall brightness of pink/cream environment */}
      <ambientLight intensity={1.6} color="#F5EAF0" />
      {/* Key light — overhead-front, matches 38° camera */}
      <directionalLight position={[0, 6, 4]} intensity={3.8} color="#FFF5EC" />
      {/* Pink fill — left, creates blush glow on cabinet sides */}
      <directionalLight position={[-5, 3, 3]} intensity={1.4} color="#F8D8EC" />
      {/* Warm fill — right */}
      <directionalLight position={[5, 2, 3]}  intensity={1.0} color="#FFE8D0" />
      {/* Boutique overhead chandelier glow */}
      <pointLight position={[0, 5, 0]} intensity={2.0} color="#FFE0F0" distance={10} decay={2} />
      {/* Soft bounce from warm floor */}
      <directionalLight position={[0, -1, 4]} intensity={0.5} color="#FFE8D8" />

      <CabinetFrame />

      {drawers.map((d, idx) => (
        <Drawer3D
          key={idx}
          position={positions[idx]}
          jewelleryType={d.jewelleryType}
          label={d.label}
          isOpen={openDrawerIdx === idx}
          onClick={() => onDrawerClick(idx)}
        />
      ))}
    </>
  );
}

/* ─────────────────────────────────────────────
   EXPORT — Canvas wrapper
───────────────────────────────────────────── */
interface JewelleryCabinetProps {
  drawers: CabinetDrawer[];
  openDrawerIdx: number | null;
  onDrawerClick: (i: number) => void;
}

export default function JewelleryCabinet3D({ drawers, openDrawerIdx, onDrawerClick }: JewelleryCabinetProps) {
  return (
    <Canvas
      camera={{ position: [0, 3.0, 3.8], fov: 44 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1}
      style={{ display: 'block', width: '100%', height: '100%', background: '#F4E6EE' }}
    >
      <CabinetScene drawers={drawers} openDrawerIdx={openDrawerIdx} onDrawerClick={onDrawerClick} />
    </Canvas>
  );
}
