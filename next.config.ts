import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  assetPrefix: '.',
  output: 'export',
  generateBuildId: async () => 'static-build'
};

export default nextConfig;
