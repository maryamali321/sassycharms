'use client';

import dynamic from 'next/dynamic';

const JewelleryShowroom = dynamic(
  () => import('./JewelleryShowroom'),
  { ssr: false, loading: () => <div className="sr-loading" aria-label="Loading showroom" /> }
);

export default function ShowroomCanvas() {
  return <JewelleryShowroom />;
}
