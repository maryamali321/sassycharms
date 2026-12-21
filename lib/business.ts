/** Public, official business information; never put secrets in this module. */
export const BUSINESS = {
  name: 'Sassy Charms',
  phone: '03294019953',
  internationalPhone: '+923294019953',
  whatsappNumber: '923294019953',
  whatsappUrl: 'https://wa.me/923294019953',
  instagram: 'https://www.instagram.com/sassycharms__/',
  facebook: 'https://www.facebook.com/share/1JodXPoTTa/',
  tiktok: 'https://www.tiktok.com/@sassycharms8',
  email: 'sassycharms12@gmail.com',
  emailUrl: 'mailto:sassycharms12@gmail.com',
  location: 'Lahore, Pakistan',
} as const;

export function businessWhatsApp(message?: string): string {
  return message ? `${BUSINESS.whatsappUrl}?text=${encodeURIComponent(message)}` : BUSINESS.whatsappUrl;
}
