import Image from 'next/image';
import Link from 'next/link';

type BrandLogoProps = {
  href?: string;
  compact?: boolean;
  /** Use on dark/burgundy backgrounds — renders a lighter version */
  light?: boolean;
};

export default function BrandLogo({ href = '/', compact = false }: BrandLogoProps) {
  // New rose-gold circular logo — roughly 1:1 ratio
  const size = compact ? 72 : 88;

  const mark = (
    <span className={`brand-logo${compact ? ' brand-logo-compact' : ''}`}>
      <Image
        src="/logo-sassy.jpg"
        alt="Sassy Charms"
        width={size}
        height={size}
        priority={!compact}
        className="brand-logo-img"
        style={{ borderRadius: '50%', objectFit: 'cover' }}
      />
    </span>
  );

  if (!href) return mark;

  return (
    <Link href={href} className="brand-logo-link" aria-label="Sassy Charms home">
      {mark}
    </Link>
  );
}
