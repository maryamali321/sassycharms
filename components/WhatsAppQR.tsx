'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { BUSINESS } from '@/lib/business';

export default function WhatsAppQR({ src }: { src: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return <div className="ct-qr"><button className="ct-qr-trigger" type="button" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>Scan to chat ↗</button><dialog ref={ref} className="ct-qr-dialog" aria-labelledby="qr-title" onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}><button className="ct-qr-close" type="button" aria-label="Close QR code" onClick={() => ref.current?.close()}>×</button><h2 id="qr-title">Say hello on WhatsApp</h2><div className="ct-qr-artwork"><Image src={src} alt="Official Sassy Charms WhatsApp QR code" fill sizes="(max-width: 450px) 85vw, 378px" unoptimized style={{objectFit:'contain'}} /></div><a className="ct-qr-link" href={BUSINESS.whatsappUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp ↗</a></dialog></div>;
}
