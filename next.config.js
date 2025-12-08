/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5001/api/:path*',
      },
    ]
  },
  
  images: {
    domains: ['sicrep.com'],
    unoptimized: true,
  },
  
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:5000', 'localhost:3000'],
    },
  },
}

module.exports = nextConfig
