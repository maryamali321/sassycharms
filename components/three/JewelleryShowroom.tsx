'use client';

import {
  useRef, useState, useCallback, useMemo, useEffect,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import * as THREE from 'three';
import Link from 'next/link';
import Image from 'next/image';
import ProductFrame from './ProductFrame';
import { SHOWROOM_OVERRIDES, SHOWROOM_PLACEHOLDERS, type ShowroomProduct } from '@/lib/showroom';
import { useCart } from '@/components/CartProvider';
import GiftingUnboxing from '@/components/GiftingUnboxing';
import TrackOrderNavLink from '@/components/TrackOrderNavLink';
import {GIFTING_DEFAULTS,type GiftingSettings} from '@/lib/gifting-config';

/* ─────────────────────────── DATA ──────────────────────────────────── */

const CATS = [
  {
    id: 'rings',
    name: 'Rings',
    sub: 'Bands & statement pieces',
    description: 'Delicate or bold — our rings are made to be worn, stacked, and remembered.',
  },
  {
    id: 'couple-rings',
    name: 'Couple Rings',
    sub: 'Matching sets for two',
    description: 'Paired rings that share a silent language. Beautifully matched, made to be worn together.',
  },
  {
    id: 'locket-sets',
    name: 'Locket & Earring Sets',
    sub: 'Three-piece curated sets',
    description: 'A locket and earrings designed as one complete story. Wear it all, or mix it in.',
  },
  {
    id: 'hand-cuffs',
    name: 'Hand Cuffs',
    sub: 'Bold wrist statement',
    description: 'Wide open cuffs that frame the wrist with confidence. Worn alone or stacked, they always speak first.',
  },
  {
    id: 'bracelets',
    name: 'Bracelets',
    sub: 'Dainty chains & layered stacks',
    description: 'Slim chains and delicate links. Layer one, or five — either way, they feel like you.',
  },
  {
    id: 'nails',
    name: 'Nails',
    sub: 'Expressive press-on sets',
    description: 'Nail art that arrives ready to wear. Every set is a mood, every shape a statement.',
  },
  {
    id: 'pendants',
    name: 'Pendants',
    sub: 'Statement charms & delicate drops',
    description: 'One pendant. One decision. The kind that changes how an entire outfit feels.',
  },
  {
    id: 'waist-chains',
    name: 'Waist Chains',
    sub: 'Body jewellery for the boldly feminine',
    description: 'Worn close, seen rarely — waist chains are jewellery for the woman who dresses for herself.',
  },
  {id:'gifting-studio',name:'Gifting Studio',sub:'Coming Soon · Made just for you',description:'Personalized gifts, customized jewellery, jewellery bouquets, gift boxes, hampers and curated gift baskets. A little more thoughtful. A little more you.'},
] as const;

type CatId = typeof CATS[number]['id'];

const N = CATS.length;
const ITEM_SPACING = 2.9;
const DRAG_PX_PER_WORLD = 55; // px of drag to move one world unit
function initialCategoryIndex(){if(typeof window==='undefined')return 0;const id=new URLSearchParams(window.location.search).get('category');return Math.max(0,CATS.findIndex(category=>category.id===id));}

/* ─────────────────────── JEWELLERY GEOMETRY ─────────────────────────── */

type MatProps = { gold: THREE.Material; gem: THREE.Material };

/** Solitaire engagement ring — band + 4-prong setting + diamond */
function RingShape({ gold, gem }: MatProps) {
  return (
    <group>
      {/* Band — laying flat */}
      <mesh material={gold} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.52, 0.095, 28, 128]} />
      </mesh>
      {/* Tapered setting cup */}
      <mesh material={gold} position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.08, 0.13, 0.1, 20]} />
      </mesh>
      {/* 4 prong tips around gem */}
      {[0, 1, 2, 3].map(i => {
        const a = (i / 4) * Math.PI * 2;
        return (
          <mesh key={i} material={gold} position={[Math.cos(a) * 0.09, 0.67, Math.sin(a) * 0.09]}>
            <cylinderGeometry args={[0.012, 0.012, 0.09, 5]} />
          </mesh>
        );
      })}
      {/* Diamond gem */}
      <mesh material={gem} position={[0, 0.69, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
      </mesh>
    </group>
  );
}

/** His & hers rings leaning together — wide plain band + slim gem ring */
function CoupleRingShape({ gold, gem }: MatProps) {
  return (
    <group>
      {/* His — wider, tilted left */}
      <mesh material={gold} position={[-0.33, 0, 0]} rotation={[Math.PI / 2, 0, -0.22]}>
        <torusGeometry args={[0.46, 0.108, 24, 100]} />
      </mesh>
      {/* Hers — slimmer, tilted right */}
      <mesh material={gold} position={[0.33, 0, 0]} rotation={[Math.PI / 2, 0, 0.22]}>
        <torusGeometry args={[0.38, 0.078, 24, 100]} />
      </mesh>
      {/* Her solitaire gem */}
      <mesh material={gold} position={[0.33, 0.44, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.08, 16]} />
      </mesh>
      <mesh material={gem} position={[0.33, 0.56, 0]}>
        <octahedronGeometry args={[0.11, 0]} />
      </mesh>
      {/* Tiny accent gems on hers */}
      {[-0.14, 0.14].map((dx, i) => (
        <mesh key={i} material={gem} position={[0.33 + dx, 0.42, 0]}>
          <sphereGeometry args={[0.038, 10, 10]} />
        </mesh>
      ))}
    </group>
  );
}

/** Round locket on chain + matching drop earrings on each side */
function LocketSetShape({ gold, gem }: MatProps) {
  return (
    <group>
      {/* Locket disc */}
      <mesh material={gold} position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.07, 36]} />
      </mesh>
      {/* Gem face */}
      <mesh material={gem} position={[0, -0.06, 0]}>
        <circleGeometry args={[0.15, 32]} />
      </mesh>
      {/* Bail ring */}
      <mesh material={gold} position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.04, 0.013, 8, 20]} />
      </mesh>
      {/* Chain */}
      <mesh material={gold} position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.52, 6]} />
      </mesh>
      {/* Left earring */}
      <mesh material={gold} position={[-0.56, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.02, 10, 36]} />
      </mesh>
      <mesh material={gold} position={[-0.56, 0.0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.17, 6]} />
      </mesh>
      <mesh material={gem} position={[-0.56, -0.1, 0]}>
        <octahedronGeometry args={[0.075, 0]} />
      </mesh>
      {/* Right earring */}
      <mesh material={gold} position={[0.56, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.02, 10, 36]} />
      </mesh>
      <mesh material={gold} position={[0.56, 0.0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.17, 6]} />
      </mesh>
      <mesh material={gem} position={[0.56, -0.1, 0]}>
        <octahedronGeometry args={[0.075, 0]} />
      </mesh>
    </group>
  );
}

/** Wide open jewelry cuff bracelet — C-shape lying flat, gems on front arc */
function HandCuffShape({ gold, gem }: MatProps) {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Wide cuff — large tube for chunky cuff look, gap at bottom */}
      <mesh material={gold} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.5, 0.19, 20, 80, Math.PI * 1.75]} />
      </mesh>
      {/* Center gem on the crown of the cuff */}
      <mesh material={gem} position={[0, 0.5, 0.2]}>
        <octahedronGeometry args={[0.1, 0]} />
      </mesh>
      {/* Side gems */}
      <mesh material={gem} position={[-0.4, 0.3, 0.17]}>
        <sphereGeometry args={[0.055, 10, 10]} />
      </mesh>
      <mesh material={gem} position={[0.4, 0.3, 0.17]}>
        <sphereGeometry args={[0.055, 10, 10]} />
      </mesh>
    </group>
  );
}

/** Dainty chain bracelet — thin oval with charm cluster */
function BraceletShape({ gold, gem }: MatProps) {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Main chain oval */}
      <mesh material={gold}>
        <torusGeometry args={[0.56, 0.038, 14, 100]} />
      </mesh>
      {/* Chain link texture dots */}
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return (
          <mesh key={i} material={gold} position={[Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0]}
            rotation={[0, 0, a + Math.PI / 2]}>
            <torusGeometry args={[0.038, 0.013, 6, 12]} />
          </mesh>
        );
      })}
      {/* Charm at bottom */}
      <mesh material={gem} position={[0, -0.56, 0]}>
        <octahedronGeometry args={[0.1, 0]} />
      </mesh>
      <mesh material={gold} position={[0, -0.62, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.11, 6]} />
      </mesh>
    </group>
  );
}

/** 5 flat almond press-on nails — box body + cone tip + gem art on each */
function NailsShape({ gold, gem }: MatProps) {
  // [x, bodyH, width, zDepth, gemY]
  const nails: [number, number, number, number, number][] = [
    [-0.50, 0.20, 0.13, 0.07, 0.06],
    [-0.25, 0.26, 0.15, 0.03, 0.08],
    [ 0.00, 0.30, 0.16, 0.00, 0.10],
    [ 0.25, 0.26, 0.15, 0.03, 0.08],
    [ 0.50, 0.20, 0.13, 0.07, 0.06],
  ];
  return (
    <group>
      {nails.map(([x, bH, w, z, gY], i) => (
        <group key={i} position={[x, 0, z]}>
          {/* Flat rectangular nail body */}
          <mesh material={gold}>
            <boxGeometry args={[w, bH, 0.016]} />
          </mesh>
          {/* Almond/pointed tip */}
          <mesh material={gold} position={[0, bH / 2 + 0.055, 0]}>
            <coneGeometry args={[w / 2, 0.11, 20]} />
          </mesh>
          {/* Rounded base */}
          <mesh material={gold} position={[0, -bH / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[w / 2, w / 2, 0.016, 16]} />
          </mesh>
          {/* Gem on surface */}
          <mesh material={gem} position={[0, gY * 0.25, 0.014]}>
            <sphereGeometry args={[w * 0.26, 10, 10]} />
          </mesh>
          {/* Extra gem on middle 3 nails */}
          {i >= 1 && i <= 3 && (
            <mesh material={gem} position={[0, -gY * 0.1, 0.014]}>
              <octahedronGeometry args={[w * 0.2, 0]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/** Classic teardrop pendant — round top + pointed bottom + front gem + chain */
function PendantShape({ gold, gem }: MatProps) {
  return (
    <group>
      {/* Chain */}
      <mesh material={gold} position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.46, 6]} />
      </mesh>
      {/* Bail ring */}
      <mesh material={gold} position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.05, 0.015, 8, 20]} />
      </mesh>
      {/* Neck connector */}
      <mesh material={gold} position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.04, 0.09, 12]} />
      </mesh>
      {/* Teardrop round top — sphere */}
      <mesh material={gold} position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.21, 28, 28]} />
      </mesh>
      {/* Teardrop pointed bottom — inverted cone */}
      <mesh material={gold} position={[0, -0.22, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.17, 0.26, 24]} />
      </mesh>
      {/* Large gem on front face */}
      <mesh material={gem} position={[0, 0.03, 0.19]}>
        <octahedronGeometry args={[0.11, 0]} />
      </mesh>
      {/* Small accent gems around main gem */}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} material={gem}
            position={[Math.cos(a) * 0.14, 0.03 + Math.sin(a) * 0.14, 0.17]}>
            <sphereGeometry args={[0.033, 8, 8]} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Circular waist chain with central hanging pendant */
function WaistChainShape({ gold, gem }: MatProps) {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {Array.from({ length: 28 }).map((_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const r = 0.76;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        return i % 2 === 0 ? (
          <mesh key={i} material={gold} position={[x, y, 0]} rotation={[0, 0, angle + Math.PI / 2]}>
            <torusGeometry args={[0.038, 0.013, 7, 14]} />
          </mesh>
        ) : (
          <mesh key={i} material={gold} position={[x, y, 0]}>
            <sphereGeometry args={[0.026, 8, 8]} />
          </mesh>
        );
      })}
      {/* Drop chain */}
      <mesh material={gold} position={[0, -0.76, -0.05]}>
        <cylinderGeometry args={[0.011, 0.011, 0.22, 7]} />
      </mesh>
      {/* Pendant — teardrop style */}
      <mesh material={gold} position={[0, -0.97, -0.05]}>
        <sphereGeometry args={[0.11, 20, 20]} />
      </mesh>
      <mesh material={gold} position={[0, -1.08, -0.05]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.08, 0.14, 16]} />
      </mesh>
      <mesh material={gem} position={[0, -0.97, 0.06]}>
        <octahedronGeometry args={[0.075, 0]} />
      </mesh>
    </group>
  );
}

function JewelleryShape({ id, gold, gem }: { id: CatId } & MatProps) {
  if (id === 'rings')        return <RingShape gold={gold} gem={gem} />;
  if (id === 'couple-rings') return <CoupleRingShape gold={gold} gem={gem} />;
  if (id === 'locket-sets')  return <LocketSetShape gold={gold} gem={gem} />;
  if (id === 'hand-cuffs')   return <HandCuffShape gold={gold} gem={gem} />;
  if (id === 'bracelets')    return <BraceletShape gold={gold} gem={gem} />;
  if (id === 'nails')        return <NailsShape gold={gold} gem={gem} />;
  if (id === 'pendants')     return <PendantShape gold={gold} gem={gem} />;
  return <WaistChainShape gold={gold} gem={gem} />;
}

/* ─────────────────────── SCENE ITEM ─────────────────────────────────── */

function SceneItem({
  product,
  index,
  selectedIndex,
  hoveredIndex,
  focusMode,
  dragOffsetRef,
  onSelect,
  onHover,
  wasDraggingRef,
}: {
  product?: ShowroomProduct;
  index: number;
  selectedIndex: number;
  hoveredIndex: number | null;
  focusMode: boolean;
  dragOffsetRef: React.RefObject<number>;
  onSelect: (i: number) => void;
  onHover: (i: number | null) => void;
  wasDraggingRef: React.RefObject<boolean>;
}) {
  // posRef drives position (whole item moves together)
  // shapeRef drives scale + rotation (platform stays at world scale 1)
  const posRef   = useRef<THREE.Group>(null!);
  const shapeRef = useRef<THREE.Group>(null!);
  const clickPulse  = useRef(0);
  const photo = useRef<THREE.MeshBasicMaterial>(null);
  const opacityAnim = useRef(1);

  const gold = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C4836A',
        metalness: 0.98,
        roughness: 0.07,
        envMapIntensity: 3.2,
        transparent: true,
        opacity: 1,
      }),
    []
  );
  const gem = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E8D5CF',
        metalness: 0.0,
        roughness: 0.0,
        transparent: true,
        opacity: 0.82,
        envMapIntensity: 4.5,
      }),
    []
  );

  const isActive  = index === selectedIndex;
  const isHovered = index === hoveredIndex;
  const shouldDim = hoveredIndex !== null && !isActive && !isHovered;

  const zoomT    = useRef(1);
  const wasActive = useRef(isActive);
  useEffect(() => {
    if (isActive && !wasActive.current) zoomT.current = 0;
    wasActive.current = isActive;
  }, [isActive]);

  useFrame((_, delta) => {
    if (!posRef.current || !shapeRef.current) return;

    const drag    = dragOffsetRef.current ?? 0;
    const dist    = index - selectedIndex;
    const absDist = Math.abs(dist);
    const targetX = dist * ITEM_SPACING + drag;
    const targetY = isActive ? 0.35 : 0.1;

    // Advance zoom t (0 → 1)
    if (zoomT.current < 1) zoomT.current = Math.min(1, zoomT.current + delta * 1.4);
    const zoomSin = Math.sin(zoomT.current * Math.PI);

    // Z depth — further items recede; active item briefly rushes forward then settles
    const baseZ       = -Math.min(3.0, absDist) * 0.85;
    const zoomZBoost  = isActive ? zoomSin * 1.6 : 0;
    const targetZ     = baseZ + zoomZBoost;

    // Click pulse
    let pulseBoost = 0;
    if (clickPulse.current > 0) {
      clickPulse.current = Math.max(0, clickPulse.current - delta * 5);
      pulseBoost = Math.sin(clickPulse.current) * 0.25;
    }

    // Scale applies to the shape group only — platform stays at scale 1
    const baseScale      = focusMode && isActive ? 1.45 : Math.max(0.3, 1 - absDist * 0.26);
    const zoomScaleBoost = isActive ? zoomSin * 0.3 : 0;
    const targetScale    = baseScale + zoomScaleBoost + pulseBoost;

    const lerpSpeed = zoomT.current < 0.85 ? 0.13 : 0.065;
    const pos = posRef.current;
    pos.position.x += (targetX   - pos.position.x) * lerpSpeed;
    pos.position.y += (targetY   - pos.position.y) * lerpSpeed;
    pos.position.z += (targetZ   - pos.position.z) * lerpSpeed;

    const sh = shapeRef.current;
    sh.scale.setScalar(sh.scale.x + (targetScale - sh.scale.x) * lerpSpeed);
    // Photos sway gently (a full spin would show their back); models keep spinning.
    if (photo.current) sh.rotation.y = Math.sin(performance.now() / 1600 + index) * (isActive ? 0.3 : 0.14);
    else sh.rotation.y += isActive ? (focusMode ? 0.003 : 0.007) : 0.0012;

    // Opacity dim
    const targetOpacity = shouldDim ? 0.28 : 1.0;
    opacityAnim.current += (targetOpacity - opacityAnim.current) * 0.1;
    gold.opacity = opacityAnim.current;
    gem.opacity  = opacityAnim.current * 0.82;
    if (photo.current) photo.current.opacity = opacityAnim.current;
  });

  const cat = CATS[index];

  return (
    <group
      ref={posRef}
      position={[(index - selectedIndex) * ITEM_SPACING, 0.1, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (wasDraggingRef.current) return;
        clickPulse.current = Math.PI;
        onSelect(index);
      }}
      onPointerEnter={(e) => { e.stopPropagation(); onHover(index); }}
      onPointerLeave={() => onHover(null)}
    >
      {/* Shape group — scaled and rotated; platform is NOT inside here */}
      <group ref={shapeRef}>
        <Float speed={1.2} floatIntensity={isActive ? 0.28 : 0.1} rotationIntensity={0}>
          {product
            ? <ProductFrame product={product} photo={photo} fallback={<JewelleryShape id={cat.id} gold={gold} gem={gem} />} />
            : <JewelleryShape id={cat.id} gold={gold} gem={gem} />}
        </Float>
      </group>

      {/* Display platform — fixed world-scale, never stretches with jewellery */}
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 48]} />
        <meshStandardMaterial color="#DBC4AC" metalness={0.05} roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.68, 48]} />
        <meshStandardMaterial color="#C9896B" metalness={0.88} roughness={0.18} />
      </mesh>
    </group>
  );
}

/* ─────────────────────── CAMERA RIG ─────────────────────────────────── */

function CameraRig({
  selectedIndex,
  focusMode,
}: {
  selectedIndex: number;
  focusMode: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 1, 7.5));
  const lookAt = useRef(new THREE.Vector3(0, 0, 0));
  const lookCurrent = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    // Items are always centered at world X=0; focus mode pulls in closer
    targetPos.current.set(0, focusMode ? 0.4 : 1.0, focusMode ? 4.2 : 7.5);
    lookAt.current.set(0, focusMode ? 0.1 : 0, 0);
  }, [selectedIndex, focusMode]);

  useFrame(() => {
    camera.position.lerp(targetPos.current, 0.055);
    lookCurrent.current.lerp(lookAt.current, 0.055);
    camera.lookAt(lookCurrent.current);
  });

  return null;
}

/* ─────────────────────── THE SCENE ─────────────────────────────────── */

function ShowroomScene({
  products,
  selectedIndex,
  hoveredIndex,
  focusMode,
  dragOffsetRef,
  onSelect,
  onHover,
  wasDraggingRef,
}: {
  products: ShowroomProduct[];
  selectedIndex: number;
  hoveredIndex: number | null;
  focusMode: boolean;
  dragOffsetRef: React.RefObject<number>;
  onSelect: (i: number) => void;
  onHover: (i: number | null) => void;
  wasDraggingRef: React.RefObject<boolean>;
}) {
  return (
    <>
      {/* ── Lighting — warm rose-gold, three-point + rim ── */}
      <ambientLight intensity={0.45} color="#F5EAE0" />
      {/* Key light — warm upper-right */}
      <directionalLight position={[4, 6, 3]}  intensity={1.8} color="#EAC9B0" />
      {/* Fill light — cool left */}
      <directionalLight position={[-4, 2, 2]} intensity={0.55} color="#D4C0C8" />
      {/* Rim / backlight — separates models from background */}
      <directionalLight position={[0, 1, -5]} intensity={0.7} color="#F0DDD0" />
      {/* Under-bounce — lifts shadow areas */}
      <directionalLight position={[0, -3, 3]} intensity={0.25} color="#EEE4DA" />
      {/* Warm top point for gem sparkle */}
      <pointLight position={[0, 4, 1]} intensity={1.0} color="#F0D8B8" distance={12} />
      <Environment preset="studio" />
      {/* fog blends white floor into creme background — removes hard horizon line */}
      <fog attach="fog" args={['#EBD3DA', 4, 14]} />

      {/* ── Ground plane ── */}
      <mesh position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 20]} />
        {/* Unlit, so the warm lights cannot wash the floor out to white. */}
        <meshBasicMaterial color="#EBD3DA" toneMapped={false} />
      </mesh>

      {/* ── All items ── */}
      {CATS.map((cat, i) => cat.id==='gifting-studio'?null:(
        <SceneItem
          key={i}
          product={SHOWROOM_OVERRIDES[cat.id] ?? products.find(product => product.category === cat.id) ?? SHOWROOM_PLACEHOLDERS[cat.id]}
          index={i}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          focusMode={focusMode}
          dragOffsetRef={dragOffsetRef}
          onSelect={onSelect}
          onHover={onHover}
          wasDraggingRef={wasDraggingRef}
        />
      ))}

      <CameraRig selectedIndex={selectedIndex} focusMode={focusMode} />
    </>
  );
}

/* ─────────────────────── INFO PANEL ─────────────────────────────────── */

function InfoPanel({
  products,
  cat,
  visible,
  onClose,
  giftingAvailable=false,
}: {
  products: ShowroomProduct[];
  cat: (typeof CATS)[number];
  visible: boolean;
  onClose: () => void;
  giftingAvailable?:boolean;
}) {
  return (
    <div className={`sr-info-panel ${visible ? 'sr-info-panel--open' : ''}`} aria-hidden={!visible} inert={!visible}>
      <div className="sr-info-inner">
        <div className="sr-info-eyebrow">
          <span className="sr-info-dot" />
          <span className="sr-info-tag">{cat.id==='gifting-studio'?(giftingAvailable?'Gifting Studio':'Gifting Studio · Coming Soon'):cat.sub}</span>
        </div>
        <h2 className="sr-info-name">{cat.id==='gifting-studio'?'Made just for you.':cat.name}</h2>
        <div className="sr-info-rule" />
        <p className="sr-info-desc">{cat.description}</p>
        {cat.id!=='gifting-studio'&&products.length>0&&(
          <ul className="sr-picks">
            {products.slice(0,6).map(product=>(
              <li key={product.id}>
                <Link href={`/shop/${product.slug}`} className={`sr-pick${product.soldOut?' sr-pick--sold':''}`}>
                  <span className="sr-pick-photo"><Image src={product.image} alt="" fill sizes="110px" /></span>
                  <span className="sr-pick-name">{product.name}</span>
                  <span className="sr-pick-price">{product.soldOut?'Sold out':`Rs. ${product.price.toLocaleString()}`}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="sr-info-actions">
          <Link href={`/shop?category=${cat.id}`} className="sr-btn-primary">
            <span>Explore Collection</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M1 6h10M7 2l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <button className="sr-btn-ghost" onClick={onClose} type="button">
            ← Back to Collections
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────── CATEGORY SELECTOR ─────────────────────────── */

function CategorySelector({
  selectedIndex,
  onSelect,
}: {
  selectedIndex: number;
  onSelect: (i: number) => void;
}) {
  const track=useRef<HTMLDivElement>(null);
  // Keep the selected name in view on narrow screens, without moving the page itself.
  useEffect(()=>{const bar=track.current;if(!bar)return;const show=()=>{const active=bar.querySelector<HTMLElement>('.sr-category-btn--active');if(!active)return;const box=bar.getBoundingClientRect(),item=active.getBoundingClientRect();bar.scrollLeft+=item.left+item.width/2-(box.left+box.width/2);};show();const observer=new ResizeObserver(show);observer.observe(bar);return()=>observer.disconnect();},[selectedIndex]);
  return (
    <nav className="sr-category-nav" aria-label="Jewellery collections">
      <div className="sr-category-track" ref={track}>
        {CATS.map((cat, i) => (
          <button
            key={cat.id}
            className={`sr-category-btn ${i === selectedIndex ? 'sr-category-btn--active' : ''}`}
            aria-pressed={i===selectedIndex}
            onClick={() => onSelect(i)}
            type="button"
          >
            {cat.name}
          </button>
        ))}
      </div>
    </nav>
  );
}

/* ─────────────────────── HANGING TAGLINE ───────────────────────────── */

const HANG_TAGS = [
  { word: 'Wear',   bg: '#CBA49F', fg: '#4D0E13' },
  { word: 'your',   bg: '#DBC4AC', fg: '#4D0E13' },
  { word: 'story.', bg: '#4D0E13', fg: '#EEE4DA' },
] as const;

function HangingTagline({ visible }: { visible: boolean }) {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);

  // Per-tag physics: angle (rad), angular velocity, drag state
  const phys = useRef([
    { angle: -0.14, vel: 0.012, dragging: false, startX: 0, startAngle: 0 },
    { angle:  0.09, vel: -0.009, dragging: false, startX: 0, startAngle: 0 },
    { angle: -0.11, vel: 0.016, dragging: false, startX: 0, startAngle: 0 },
  ]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const DAMP = 0.966; // damping — 1 = no damping, 0 = instant stop
    const G    = 0.52;  // gravity coefficient
    const L    = 1.08;  // normalised chain length

    const tick = () => {
      phys.current.forEach((p, i) => {
        if (!p.dragging) {
          const acc = -(G / L) * Math.sin(p.angle);
          p.vel = (p.vel + acc * 0.016) * DAMP; // 0.016 ≈ 1/60s
          p.angle += p.vel;
        }
        const el = itemRefs.current[i];
        if (el) el.style.transform = `rotate(${p.angle * (180 / Math.PI)}deg)`;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Stable handlers created once — capture phys ref via closure
  const handlers = useMemo(() =>
    HANG_TAGS.map((_, i) => ({
      onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const p = phys.current[i];
        p.dragging = true;
        p.startX = e.clientX;
        p.startAngle = p.angle;
        p.vel = 0;
      },
      onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
        const p = phys.current[i];
        if (!p.dragging) return;
        const dx = e.clientX - p.startX;
        const target = Math.max(-0.72, Math.min(0.72, p.startAngle + dx / 82));
        p.vel = (target - p.angle) * 0.28;
        p.angle = target;
      },
      onPointerUp() { phys.current[i].dragging = false; },
      onPointerCancel() { phys.current[i].dragging = false; },
      onMouseEnter() {
        const p = phys.current[i];
        if (!p.dragging) p.vel += (i % 2 === 0 ? 0.028 : -0.028) + (Math.random() - 0.5) * 0.02;
      },
    })),
  []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`sr-hanging-tagline${visible ? '' : ' sr-hanging-tagline--hidden'}`}>
      <div className="sr-hanging-rail" aria-hidden="true" />
      <div className="sr-hanging-tags" role="heading" aria-level={1} aria-label="Wear your story">
        {HANG_TAGS.map((tag, i) => (
          <div
            key={i}
            className="sr-hanging-item"
            ref={el => { itemRefs.current[i] = el; }}
            {...(handlers[i] as object)}
          >
            <div className="sr-hang-chain" aria-hidden="true">
              <div className="sr-hang-line" />
              <div className="sr-hang-bead" />
            </div>
            <div className="sr-hang-tag" style={{ background: tag.bg, color: tag.fg }}>
              {tag.word}
            </div>
          </div>
        ))}
      </div>
      <p className="sr-hanging-sub">Your jewellery. Your mood. Your rules.</p>
    </div>
  );
}

/* ─────────────────────── MAIN EXPORT ───────────────────────────────── */

export default function JewelleryShowroom({ products }: { products: ShowroomProduct[] }) {
  const [selectedIndex, setSelectedIndex] = useState(initialCategoryIndex);
  const [sceneMounted,setSceneMounted]=useState(()=>initialCategoryIndex()!==N-1);
  const [focusMode, setFocusMode] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const dragOffsetRef = useRef<number>(0);
  const wasDraggingRef = useRef<boolean>(false);
  const pointerStartX = useRef<number>(0);
  const accumulatedDrag = useRef<number>(0);
  const dragActive = useRef<boolean>(false);
  const pointerStartY = useRef<number>(0);
  const swipeThreshold = useRef<number>(55);
  const { count } = useCart();
  const [giftingSettings,setGiftingSettings]=useState<GiftingSettings>(GIFTING_DEFAULTS);
  const isGifting=CATS[selectedIndex].id==='gifting-studio';
  useEffect(()=>{if(!isGifting)setSceneMounted(true);},[isGifting]);
  useEffect(()=>{if(!isGifting)return;const controller=new AbortController();fetch('/api/categories/gifting-studio',{signal:controller.signal}).then(response=>response.json()).then(data=>{if(data.settings)setGiftingSettings(data.settings);}).catch(()=>{});return()=>controller.abort();},[isGifting]);

  const handleSelect = useCallback(
    (i: number) => {
      if (i === selectedIndex) {
        if (!focusMode) setFocusMode(true);
      } else {
        setSelectedIndex(i);
        setFocusMode(false);
      }
    },
    [selectedIndex, focusMode]
  );

  const handleBack = useCallback(() => {
    setFocusMode(false);
  }, []);

  /* ── Keyboard + global drag listeners ── */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setFocusMode(false);
      if (e.key === 'ArrowLeft')  setSelectedIndex((p) => Math.max(0, p - 1));
      if (e.key === 'ArrowRight') setSelectedIndex((p) => Math.min(N - 1, p + 1));
    }

    function onMouseMove(e: MouseEvent) {
      if (!dragActive.current) return;
      const delta = e.clientX - pointerStartX.current;
      if (Math.abs(delta) > 8) wasDraggingRef.current = true;
      accumulatedDrag.current = delta;
      dragOffsetRef.current = delta / DRAG_PX_PER_WORLD;
    }

    function onMouseUp() {
      if (!dragActive.current) return;
      dragActive.current = false;
      const pxDelta = accumulatedDrag.current;
      if (Math.abs(pxDelta) > swipeThreshold.current) {
        const dir = pxDelta < 0 ? 1 : -1;
        setSelectedIndex((p) => Math.max(0, Math.min(N - 1, p + dir)));
        setFocusMode(false);
      }
      dragOffsetRef.current = 0;
      accumulatedDrag.current = 0;
      setTimeout(() => { wasDraggingRef.current = false; }, 60);
    }

    function onTouchMove(e: TouchEvent) {
      if (!dragActive.current) return;
      const delta = e.touches[0].clientX - pointerStartX.current;
      // Mostly vertical means the visitor is scrolling to the footer, not browsing.
      if (!wasDraggingRef.current && Math.abs(e.touches[0].clientY - pointerStartY.current) > Math.abs(delta)) {
        if (Math.abs(e.touches[0].clientY - pointerStartY.current) > 8) onTouchCancel();
        return;
      }
      if (Math.abs(delta) > 8) wasDraggingRef.current = true;
      accumulatedDrag.current = delta;
      dragOffsetRef.current = delta / DRAG_PX_PER_WORLD;
    }

    // The browser takes over for scrolling: forget the swipe instead of leaving items half-dragged.
    function onTouchCancel() {
      dragActive.current = false;
      dragOffsetRef.current = 0;
      accumulatedDrag.current = 0;
    }

    window.addEventListener('keydown', onKey);
    window.addEventListener('touchcancel', onTouchCancel);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onMouseUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchcancel', onTouchCancel);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, []); // stable refs — intentionally empty deps

  /* ── Pointer/touch down on root div ── */
  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT') return;
    // The category bar and the open panel scroll on their own.
    if ((e.target as HTMLElement).closest('.sr-category-nav, .sr-info-panel')) return;
    pointerStartY.current = e.clientY;
    // A thumb swipe is shorter than a mouse drag.
    swipeThreshold.current = e.pointerType === 'touch' ? 32 : 55;
    pointerStartX.current = e.clientX;
    accumulatedDrag.current = 0;
    dragActive.current = true;
    wasDraggingRef.current = false;
    // Also handle touch start (native)
    if (e.pointerType === 'touch') {
      pointerStartX.current = e.clientX;
    }
  }, []);

  const cat = CATS[selectedIndex];

  return (
    <div
      className={`sr-root${isGifting?' sr-root--gifting':''}`}
      onPointerDown={onPointerDown}
    >
      {/* ── Floating nav ── */}
      <header className="sr-nav" role="banner">
        <Link href="/" className="sr-logo-wrap" aria-label="Sassy Charms home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sassy.jpg" alt="Sassy Charms" className="sr-logo-img" />
          <span className="sr-logo-name">Sassy Charms</span>
        </Link>
        {/* ── Hanging tagline — centre flex child of nav row ── */}
        <HangingTagline visible={!focusMode} />

        <div className="sr-nav-links">
          <Link href="/shop" className="sr-nav-link">Shop All</Link>
          <Link href="/about" className="sr-nav-link">About</Link>
          <Link href="/contact" className="sr-nav-link">Contact</Link>
          <TrackOrderNavLink className="sr-nav-link" />
          <Link href="/cart" className="sr-nav-cart" aria-label={`Cart, ${count} items`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="1.5"/>
              <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            {count > 0 && <span className="sr-cart-count">{count}</span>}
          </Link>
        </div>

        {/* ── Counter below nav top-right ── */}
        {!focusMode && (
          <div className="sr-counter" aria-hidden="true">
            <div className="sr-counter-index">
              <span className="sr-counter-current">{String(selectedIndex + 1).padStart(2, '0')}</span>
              <span className="sr-counter-sep">/</span>
              <span className="sr-counter-total">{String(N).padStart(2, '0')}</span>
            </div>
            <div className="sr-counter-track">
              {CATS.map((_, i) => (
                <span
                  key={i}
                  className={`sr-counter-dot${i === selectedIndex ? ' sr-counter-dot--active' : ''}`}
                />
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ── Animated gradient blobs (behind canvas) ── */}
      <div className="sr-bg-blobs" aria-hidden="true">
        <div className="sr-blob sr-blob--1" />
        <div className="sr-blob sr-blob--2" />
        <div className="sr-blob sr-blob--3" />
        <div className="sr-blob sr-blob--4" />
      </div>

      {/* ── Giant watermark: current category name ── */}
      <div className="sr-watermark" aria-hidden="true">
        {cat.name.toUpperCase()}
      </div>

      {/* ── 3D Canvas ── */}
      {sceneMounted&&<Canvas
        frameloop={isGifting?'never':'always'}
        camera={{ position: [0, 1, 7.5], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
        className="sr-canvas"
        style={{ touchAction: 'pan-y',visibility:isGifting?'hidden':'visible' }}
      >
        <ShowroomScene
          products={products}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          focusMode={focusMode}
          dragOffsetRef={dragOffsetRef}
          onSelect={handleSelect}
          onHover={setHoveredIndex}
          wasDraggingRef={wasDraggingRef}
        />
      </Canvas>}
      {isGifting&&<div className="sr-gifting-stage"><GiftingUnboxing settings={giftingSettings} /></div>}


      {/* ── Prev / Next controls ── */}
      {!focusMode && (
        <>
          <button
            className="sr-nav-arrow sr-nav-arrow--left"
            onClick={() => setSelectedIndex((p) => Math.max(0, p - 1))}
            disabled={selectedIndex === 0}
            aria-label="Previous collection"
            type="button"
          >
            ←
          </button>
          <button
            className="sr-nav-arrow sr-nav-arrow--right"
            onClick={() => setSelectedIndex((p) => Math.min(N - 1, p + 1))}
            disabled={selectedIndex === N - 1}
            aria-label="Next collection"
            type="button"
          >
            →
          </button>
        </>
      )}

      {/* ── Centre label (when browsing) ── */}
      {!focusMode && (
        <div className="sr-center-label">
          <p className="sr-center-sub">{isGifting?(giftingSettings.availability==='available'?'Gifting Studio':'Gifting Studio · Coming Soon'):cat.sub}</p>
          <h1 className="sr-center-name">{isGifting?'Made just for you.':cat.name}</h1>
          <button
            className="sr-center-cta"
            onClick={() => setFocusMode(true)}
            type="button"
          >
            Discover
          </button>
        </div>
      )}

      {/* ── Info panel (focus mode) ── */}
      <InfoPanel products={products.filter(product=>product.category===cat.id)} cat={cat} visible={focusMode} onClose={handleBack} giftingAvailable={giftingSettings.availability==='available'} />

      {/* ── Category selector ── */}
      <CategorySelector selectedIndex={selectedIndex} onSelect={(i) => { setSelectedIndex(i); setFocusMode(false); }} />

    </div>
  );
}
