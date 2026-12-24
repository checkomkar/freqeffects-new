export type Review = { id: number; name: string; city: string; product: string; source: string; stars: number | null; words: string; said_on: string; photo: string | null; width: number | null; height: number | null };
export type ReviewInput = Omit<Review, 'id' | 'photo' | 'width' | 'height'>;

export const sources = ['WhatsApp', 'Email', 'Facebook', 'Instagram', 'Amazon', 'Google', 'Phone or in person'];
export const LEAD = 180; // a review up to this many letters can be set in large type

/** Checks what the owner typed. The customer's words are kept exactly, apart from spare blank space. */
export function checkReview(f: { get(k: string): unknown }, slugs: string[], today = new Date()): { error: string } | ReviewInput {
  const text = (k: string) => { const v = f.get(k); return typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : ''; };
  const name = text('name').replace(/\s+/g, ' '), city = text('city').replace(/\s+/g, ' '), words = text('words').replace(/\n{3,}/g, '\n\n');
  const product = text('product'), source = text('source'), said_on = text('said_on'), stars = text('stars');
  if (!name || name.length > 60) return { error: 'Add the customer’s name, up to 60 letters.' };
  if (city.length > 60) return { error: 'Keep the city under 60 letters.' };
  if (words.length < 3 || words.length > 1500) return { error: 'Add what the customer said, up to 1,500 letters.' };
  if (product && !slugs.includes(product)) return { error: 'Choose a cable from the list.' };
  if (!sources.includes(source)) return { error: 'Choose how the customer sent it.' };
  if (stars && !/^[1-5]$/.test(stars)) return { error: 'Choose a rating from 1 to 5, or none.' };
  const day = /^\d{4}-\d{2}-\d{2}$/.test(said_on) ? new Date(`${said_on}T00:00:00Z`) : null;
  // A day of slack, because India is ahead of the server's clock
  if (!day || isNaN(+day) || day.toISOString().slice(0, 10) !== said_on || said_on < '2005-01-01' || +day > +today + 864e5) return { error: 'Add the date the customer said it. It cannot be in the future.' };
  if (f.get('agreed') !== 'yes') return { error: 'Ask the customer first, then tick the box to say they agreed.' };
  return { name, city, product, source, stars: stars ? Number(stars) : null, words, said_on };
}

/** Average of the ratings customers actually gave, or null when nobody gave one. */
export function ratingOf(reviews: Pick<Review, 'stars'>[]) {
  const given = reviews.flatMap((r) => r.stars ?? []);
  return given.length ? { average: Math.round((given.reduce((a, b) => a + b, 0) / given.length) * 10) / 10, count: given.length } : null;
}
