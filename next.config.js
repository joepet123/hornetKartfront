/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'hornetkart.com', 'www.hornetkart.com'],
    unoptimized: true
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost/hkrefurbished/backend/api/:path*'
      }
    ]
  }
}

module.exports = nextConfig
