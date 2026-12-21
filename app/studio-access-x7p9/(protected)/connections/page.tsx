import type { Metadata } from 'next';
import ConnectionChecks from '@/components/admin/ConnectionChecks';
import { BUSINESS } from '@/lib/business';

export const metadata:Metadata={title:'Connections'};
export default function ConnectionsPage() {
  const present=(...keys:string[])=>keys.every(key=>Boolean(process.env[key]?.trim()));
  const smtp=(process.env.EMAIL_PROVIDER || (process.env.SMTP_HOST?'smtp':'resend'))==='smtp';
  return <div className="admin-page"><div className="admin-page-header"><div><p className="admin-eyebrow">BEHIND THE SCENES</p><h1>Store connections</h1><p className="admin-lead">Check the services that keep your boutique running.</p></div></div><ConnectionChecks services={[
    {id:'database',name:'MongoDB Atlas',purpose:'Products, inventory, orders and discount codes.',configured:present('MONGODB_URI')},
    {id:'images',name:'Cloudinary',purpose:'Secure product photo uploads and image hosting.',configured:present('CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET')},
    {id:'email',name:smtp?'Gmail SMTP':'Resend',purpose:'Contact messages sent to your official business inbox.',configured:smtp?present('SMTP_HOST','SMTP_USER','SMTP_PASSWORD'):present('RESEND_API_KEY','EMAIL_FROM')},
  ]} /><p className="admin-hint">These checks don’t send email or upload images. Credentials are read on the server and are never displayed here.</p><section className="admin-card admin-business-card"><p className="admin-eyebrow">YOUR BUSINESS DETAILS</p><h2>{BUSINESS.name}</h2><div className="admin-business-grid"><div><span>WhatsApp</span><a href={BUSINESS.whatsappUrl} target="_blank" rel="noopener noreferrer">{BUSINESS.phone} ↗</a></div><div><span>Email</span><a href={BUSINESS.emailUrl}>{BUSINESS.email}</a></div><div><span>Delivery</span><strong>{BUSINESS.location}</strong></div><div><span>Socials</span><p><a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a> · <a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer">Facebook ↗</a> · <a href={BUSINESS.tiktok} target="_blank" rel="noopener noreferrer">TikTok ↗</a></p></div></div></section></div>;
}
