'use client';

import dynamic from 'next/dynamic';

const AboutScene = dynamic(() => import('./AboutScene'), {
  ssr: false,
  loading: () => null,
});

export default function AboutCanvas() {
  return <AboutScene />;
}
