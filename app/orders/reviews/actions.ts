'use server';
import { revalidatePath } from 'next/cache';
import { products } from '@/lib/catalog';
import { addReview, changeReview, photoKey, readPhoto, removePhoto, removeReview, setPhoto } from '@/lib/review-store';
import { checkReview } from '@/lib/reviews';
import { isOwner } from '@/lib/session';
import type { Result } from '../actions';

const refresh = () => { revalidatePath('/'); revalidatePath('/products/[slug]', 'page'); revalidatePath('/orders/reviews'); };

export async function saveReview(_: Result, f: FormData): Promise<Result> {
  if (!(await isOwner())) return { ok: false, text: 'You have been signed out. Sign in again on the orders page.' };
  const id = Number(f.get('id')) || 0;
  const old = id ? await photoKey(id) : null, forget = () => { if (old) revalidatePath(`/photos/${old}`); };
  if (id && f.get('do') === 'remove') { await removeReview(id); forget(); refresh(); return { ok: true, text: 'Removed.' }; }
  const r = checkReview(f, products.map((p) => p.slug));
  if ('error' in r) return { ok: false, text: r.error };
  const file = f.get('photo'), photo = file instanceof Blob && file.size ? await readPhoto(file) : null;
  if (file instanceof Blob && file.size && !photo) return { ok: false, text: 'That photo could not be read. Try a JPG or PNG.' };
  if (id) {
    if (!(await changeReview(id, r))) return { ok: false, text: 'This review was already removed.' };
    if (photo) await setPhoto(id, photo); else if (f.get('nophoto') === 'yes') await removePhoto(id);
    if (photo || f.get('nophoto') === 'yes') forget();
  } else await addReview(r, photo);
  refresh();
  return { ok: true, text: id ? 'Saved.' : 'Added. It is on the website now.' };
}
