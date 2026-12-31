// The browser only ever talks to /api/*, which Next forwards to the Fastify backend.
// That keeps the admin session cookie first-party (no CORS or cross-site cookie headaches).
const backend = (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/:path*` }];
  },
};

export default nextConfig;
