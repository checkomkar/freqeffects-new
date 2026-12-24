/** Order stages and small rules shared by the owner's page, the buyer's page and the emails. */
export const stages = ['paid', 'building', 'shipped', 'delivered'] as const;
export type Status = (typeof stages)[number] | 'cancelled';
export const statuses: Status[] = [...stages, 'cancelled'];
export const stageLabels: Record<Status, string> = { paid: 'Paid', building: 'Building', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
export const stageText: Record<Status, string> = {
  paid: 'We have your order and payment. Your cables are next in line to be built.',
  building: 'We are soldering and testing your cables.',
  shipped: 'Your parcel is with the courier.',
  delivered: 'Your parcel has been delivered.',
  cancelled: 'This order was cancelled. Contact us if you did not expect this.',
};

/** Where each courier shows a parcel. Only Delhivery opens the parcel directly; the others ask for the number. */
export const couriers: Record<string, ((n: string) => string) | null> = {
  'India Post': () => 'https://www.indiapost.gov.in/',
  Delhivery: (n) => `https://www.delhivery.com/track-v2/package/${encodeURIComponent(n)}`,
  DTDC: () => 'https://www.dtdc.com/track-your-shipment/',
  'Blue Dart': () => 'https://www.bluedart.com/tracking',
  'Other courier': null,
};
export const trackingUrl = (courier: string | null, n: string | null) => (courier && n && Object.hasOwn(couriers, courier) ? couriers[courier]?.(n) ?? null : null);

export const orderNo = (n: number) => `FQ-${n}`;
/** Reads "FQ-1001", "fq 1001" or "1001". */
export function parseOrderNo(s: unknown) {
  const m = typeof s === 'string' && /^\s*(?:FQ)?[\s-]*(\d{4,7})\s*$/i.exec(s);
  return m ? Number(m[1]) : null;
}
/** The last ten digits, so +91 98…, 098… and 98… all match. */
export function phone10(s: unknown) {
  const d = typeof s === 'string' && s.length < 30 ? s.replace(/\D/g, '') : '';
  return /^(91|0)?[6-9]\d{9}$/.test(d) ? d.slice(-10) : null;
}

export type RazorpayOrder = { id: string; amount: number; status: string; receipt?: string | null; created_at: number; notes: Record<string, string> | [] };
/** Turns the notes saved at checkout back into an order. Null when it did not come from this shop. */
export function fromNotes(o: RazorpayOrder) {
  if (!o?.id || !o.receipt?.startsWith('fqfx_') || Array.isArray(o.notes) || !o.notes) return null;
  const n = o.notes, phone = phone10(n.phone);
  if (!phone || !n.name || !n.email || !n.address || !n.city) return null;
  const parts = Object.keys(n).filter((k) => /^items_\d+$/.test(k)).sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)));
  return { razorpayOrder: o.id, amount: o.amount, phone, name: n.name, email: n.email, address: n.address, city: n.city, items: parts.map((k) => n[k]).join('').split(' | ').filter(Boolean), placedAt: new Date(o.created_at * 1000) };
}

/** What the owner may save. Returns a message to show when something is missing. */
export function checkUpdate(status: unknown, courier: unknown, tracking: unknown) {
  if (!statuses.includes(status as Status)) return { error: 'Choose a stage.' };
  const c = typeof courier === 'string' && Object.hasOwn(couriers, courier) ? courier : null;
  const t = typeof tracking === 'string' ? tracking.trim().replace(/\s+/g, '').toUpperCase() : '';
  if (t && !/^[A-Z0-9-]{5,40}$/.test(t)) return { error: 'Check the tracking number. It should have only letters, numbers and dashes.' };
  if (status === 'shipped' && !(c && t)) return { error: 'Add the courier and tracking number before marking this as shipped.' };
  return { status: status as Status, courier: c, tracking: t || null };
}
