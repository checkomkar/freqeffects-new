import { hasOrders } from '@/lib/orders';
import { photoData } from '@/lib/review-store';

// Each photo is read from the database once, then kept until its review is changed or removed
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params, data = hasOrders() && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(key) ? await photoData(key) : null;
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp', 'X-Content-Type-Options': 'nosniff' } });
}
