import 'server-only';
import sharp from 'sharp';
import { hasOrders, sql } from './orders';
import type { Review, ReviewInput } from './reviews';

const columns = "id, name, city, product, source, stars, words, to_char(said_on, 'YYYY-MM-DD') as said_on, key as photo, width, height";
export const listReviews = () => sql<Review>(`select ${columns} from reviews left join review_photos on review_id = id order by said_on desc, id desc limit 200`);

/** Reviews for the public pages. If the database is down while the site is being built, it is built without them;
 *  later on the error is passed up, so Next.js keeps showing the last good page. */
export async function publicReviews(): Promise<Review[]> {
  if (!hasOrders()) return [];
  try { return await listReviews(); } catch (e) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw e;
    console.error('Built without reviews', e);
    return [];
  }
}

export type Photo = { data: Buffer; width: number; height: number };
/** Shrinks and re-saves a photo. This also drops hidden details such as where it was taken. */
export async function readPhoto(file: Blob): Promise<Photo | null> {
  try {
    const { data, info } = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch { return null; }
}
export const photoData = async (key: string) => (await sql<{ data: Buffer }>('select data from review_photos where key = $1', [key]))[0]?.data ?? null;

// Pressing Add twice, or again after a dropped connection, must not post it twice
export const addReview = (r: ReviewInput, p: Photo | null) => sql(`with added as (insert into reviews (name, city, product, source, stars, words, said_on)
    select $1::text, $2::text, $3::text, $4::text, $5::int, $6::text, $7::date where not exists (select 1 from reviews where name = $1 and words = $6) returning id)
  insert into review_photos (review_id, data, width, height) select id, $8::bytea, $9::int, $10::int from added where $8::bytea is not null`, [r.name, r.city, r.product, r.source, r.stars, r.words, r.said_on, p?.data ?? null, p?.width ?? null, p?.height ?? null]);
export const changeReview = async (id: number, r: ReviewInput) => (await sql(`update reviews set name = $2, city = $3, product = $4, source = $5, stars = $6, words = $7, said_on = $8 where id = $1 returning id`, [id, r.name, r.city, r.product, r.source, r.stars, r.words, r.said_on])).length > 0;
export const photoKey = async (id: number) => (await sql<{ key: string }>('select key from review_photos where review_id = $1', [id]))[0]?.key ?? null;
export const setPhoto = (id: number, p: Photo) => sql(`insert into review_photos (review_id, data, width, height) values ($1, $2, $3, $4)
  on conflict (review_id) do update set key = gen_random_uuid(), data = excluded.data, width = excluded.width, height = excluded.height`, [id, p.data, p.width, p.height]);
export const removePhoto = (id: number) => sql('delete from review_photos where review_id = $1', [id]);
export const removeReview = (id: number) => sql('delete from reviews where id = $1', [id]);
