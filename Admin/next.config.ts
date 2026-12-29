import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  basePath: '/admin',
  output: 'standalone',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
