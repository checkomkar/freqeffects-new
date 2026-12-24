/** The domain used to show GoDaddy's parked page, which sent people to /lander. Browsers that saved it still come here: drop the old copy and go home. */
export function GET() {
  return new Response(null, { status: 307, headers: { Location: '/', 'Clear-Site-Data': '"cache"', 'Cache-Control': 'no-store' } });
}
