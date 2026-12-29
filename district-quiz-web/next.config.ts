import type { NextConfig } from 'next';

const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:5001';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  rewrites: async () => [
    {
      source: '/api/:path*',
      destination: `${apiBaseUrl}/api/:path*`,
    },
  ],
  redirects: async () => [
    {
      source: '/',
      destination: '/district-quiz',
      permanent: false,
    },
  ],
};

export default nextConfig;