import type { NextConfig } from 'next';

const adminInternalOrigin = (process.env.ADMIN_INTERNAL_URL || 'http://localhost:3001').replace(/\/$/, '');

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/admin',
        destination: `${adminInternalOrigin}/admin`,
      },
      {
        source: '/admin/:path*',
        destination: `${adminInternalOrigin}/admin/:path*`,
      },
    ];
  },
};

export default nextConfig;
