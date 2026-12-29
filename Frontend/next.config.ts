import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/api/v1/**': ['../Backend/dist/**/*'],
    '/health': ['../Backend/dist/**/*'],
    '/uploads/public/**': ['../Backend/dist/**/*'],
  },
  serverExternalPackages: [
    'mongodb',
    'fastify',
    '@fastify/cookie',
    '@fastify/cors',
    '@fastify/helmet',
    '@fastify/multipart',
    '@fastify/rate-limit',
    '@fastify/static',
  ],
};

export default nextConfig;
