import { describe, nameOf, priceOf, type Config } from './catalog';
import { rupees, shippingFor } from './site';

export type OrderLine = { config: Config; qty: number };
export type Customer = { name: string; phone: string; email: string; address: string; city: string; state: string; pin: string };

/** Prices an order from its configuration only. Prices sent by a browser are never used. */
export function priceOrder(lines: unknown) {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 25) return null;
  let subtotal = 0;
  const text: string[] = [];
  for (const l of lines as OrderLine[]) {
    const price = l?.config ? priceOf(l.config) : null;
    if (price === null || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 20) return null;
    subtotal += price * l.qty;
    text.push(`${l.qty} x ${nameOf(l.config)} (${describe(l.config)}) ${rupees(price * l.qty)}`);
  }
  const shipping = shippingFor(subtotal);
  return { subtotal, shipping, total: subtotal + shipping, text };
}

export function checkCustomer(c: unknown): Customer | null {
  const v = c as Customer;
  const limits: Record<keyof Customer, number> = { name: 80, phone: 16, email: 120, address: 240, city: 60, state: 60, pin: 6 };
  for (const [k, max] of Object.entries(limits)) {
    const s = v?.[k as keyof Customer];
    if (typeof s !== 'string' || !s.trim() || s.length > max) return null;
  }
  if (!/^[1-9]\d{5}$/.test(v.pin) || !/^(\+?91)?[6-9]\d{9}$/.test(v.phone.replace(/[\s-]/g, '')) || !/^\S+@\S+\.\S+$/.test(v.email)) return null;
  return v;
}
