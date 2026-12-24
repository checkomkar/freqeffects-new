'use client';
import Link from 'next/link';
import { useCart } from '@/lib/cart';

export function CartLink() {
  const n = useCart().reduce((s, l) => s + l.qty, 0);
  return <Link href="/cart" className="font-semibold hover:underline">Cart{n > 0 && <span className="num ml-1.5 inline-block min-w-6 rounded-[3px] bg-red px-1.5 text-center text-white">{n}</span>}</Link>;
}
