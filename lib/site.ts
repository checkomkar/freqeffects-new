const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Everything about the business that you may want to change lives here. */
export const site = {
  name: 'FreqEffects',
  url: (process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : 'http://localhost:3000')).replace(/\/$/, ''),
  description:
    'Guitar, patch, microphone and balanced cables soldered by hand in India with Mogami, Klotz, Belden or Spectra cable and Neutrik or flat-back plugs.',
  /** Google Analytics measurement ID, such as G-XXXXXXX. Leave it out to switch analytics off. */
  gaId: process.env.NEXT_PUBLIC_GA_ID || '',
  whatsapp: (process.env.WHATSAPP_NUMBER || '').replace(/\D/g, ''),
  email: process.env.CONTACT_EMAIL || '',
  // CONFIRM BEFORE LAUNCH: these are promises to customers.
  shippingFee: 99,
  freeShippingFrom: 2500,
  dispatchDays: '3 to 5 working days',
  returnDays: 7,
  /** Public profile links (Facebook, Instagram, Amazon). Used in the footer and in search data. */
  profiles: [
    { label: 'Instagram', url: 'https://www.instagram.com/freqeffects/' },
    { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=100067453219370' },
  ] as { label: string; url: string }[],
};

export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= site.freeShippingFrom ? 0 : site.shippingFee);
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
