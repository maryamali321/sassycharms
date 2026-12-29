import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { showroomImage, type ShowroomProduct } from '@/lib/showroom';
import { archFrame } from '@/lib/arch-frame';

const WIDTH = 1.2;
const HEIGHT = 1.6;
/** Just above the display platform. */
const FLOOR = -0.47;

/** A real product photo in an arch standing on the platform. Shows the fallback model until it loads. */
export default function ProductFrame({ product, photo, fallback }: {
  product: ShowroomProduct;
  photo: RefObject<THREE.MeshBasicMaterial | null>;
  fallback: ReactNode;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let created: THREE.Texture | undefined;
    const image = new window.Image();
    image.onload = () => {
      if (!active) return;
      created = new THREE.CanvasTexture(archFrame(image, product.soldOut, product.contain));
      created.colorSpace = THREE.SRGBColorSpace;
      created.anisotropy = 4;
      setTexture(created);
    };
    image.src = showroomImage(product.image);
    return () => { active = false; created?.dispose(); };
  }, [product.image, product.soldOut, product.contain]);

  if (!texture) return <>{fallback}</>;

  return (
    <mesh position={[0, FLOOR + HEIGHT / 2, 0]}>
      <planeGeometry args={[WIDTH, HEIGHT]} />
      <meshBasicMaterial ref={photo} map={texture} toneMapped={false} fog={false} transparent alphaTest={0.02} side={THREE.DoubleSide} />
    </mesh>
  );
}
