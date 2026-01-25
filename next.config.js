/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.milb.com',
      },
      {
        protocol: 'https',
        hostname: 'midfield.mlbstatic.com',
      },
      {
        protocol: 'https',
        hostname: 'content.milb.com',
      },
    ],
  },
}

module.exports = nextConfig
