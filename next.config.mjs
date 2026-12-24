/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: '4mb' } }, // review photos, already shrunk by the browser
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 85] },
  turbopack: { root: import.meta.dirname },
};
export default nextConfig;
