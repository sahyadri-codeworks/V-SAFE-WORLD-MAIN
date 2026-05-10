/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: '/V-SAFE-WORLD-MAIN',
  assetPrefix: '/V-SAFE-WORLD-MAIN/',
};

export default nextConfig;  