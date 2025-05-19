/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['storage.googleapis.com', 'img.icons8.com'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 64, 96, 128, 256, 384, 512, 640, 750, 828, 1080, 1200],
    formats: ['image/webp'],
  },
  async headers() {
    return [
      {
        source: '/gameplays/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/auth-callback',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/auth-callback',
        destination: '/auth-callback',
        permanent: false,
      },
    ];
  },
}

module.exports = nextConfig