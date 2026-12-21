import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.SC_TEST_RUN === '1' ? '.next-test' : '.next',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
};

export default nextConfig;
