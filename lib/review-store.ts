import 'server-only';
import { hasOrders, sql } from './orders';
import type { Review, ReviewInput } from './reviews';

const columns = "id, name, city, product, source, stars, words, to_char(said_on, 'YYYY-MM-DD') as said_on";
export const listReviews = () => sql<Review>(`select ${columns} from reviews order by said_on desc, id desc limit 200`);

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

// Pressing Add twice, or again after a dropped connection, must not post it twice
export const addReview = (r: ReviewInput) => sql(`insert into reviews (name, city, product, source, stars, words, said_on)
  select $1::text, $2::text, $3::text, $4::text, $5::int, $6::text, $7::date where not exists (select 1 from reviews where name = $1 and words = $6)`, [r.name, r.city, r.product, r.source, r.stars, r.words, r.said_on]);
export const changeReview = async (id: number, r: ReviewInput) => (await sql(`update reviews set name = $2, city = $3, product = $4, source = $5, stars = $6, words = $7, said_on = $8 where id = $1 returning id`, [id, r.name, r.city, r.product, r.source, r.stars, r.words, r.said_on])).length > 0;
export const removeReview = (id: number) => sql('delete from reviews where id = $1', [id]);
