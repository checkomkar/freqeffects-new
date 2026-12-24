'use server';
import { revalidatePath } from 'next/cache';
import { products } from '@/lib/catalog';
import { addReview, changeReview, removeReview } from '@/lib/review-store';
import { checkReview } from '@/lib/reviews';
import { isOwner } from '@/lib/session';
import type { Result } from '../actions';

const refresh = () => { revalidatePath('/'); revalidatePath('/products/[slug]', 'page'); revalidatePath('/orders/reviews'); };

export async function saveReview(_: Result, f: FormData): Promise<Result> {
  if (!(await isOwner())) return { ok: false, text: 'You have been signed out. Sign in again on the orders page.' };
  const id = Number(f.get('id')) || 0;
  if (id && f.get('do') === 'remove') { await removeReview(id); refresh(); return { ok: true, text: 'Removed.' }; }
  const r = checkReview(f, products.map((p) => p.slug));
  if ('error' in r) return { ok: false, text: r.error };
  if (id) { if (!(await changeReview(id, r))) return { ok: false, text: 'This review was already removed.' }; } else await addReview(r);
  refresh();
  return { ok: true, text: id ? 'Saved.' : 'Added. It is on the website now.' };
}
