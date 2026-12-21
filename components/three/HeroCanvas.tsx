'use client';

import dynamic from 'next/dynamic';

// dynamic import with ssr:false must live in a Client Component
const JewelleryScene = dynamic(() => import('./JewelleryScene'), {
  ssr: false,
  loading: () => null,
});

export default function HeroCanvas() {
  return <JewelleryScene />;
}
