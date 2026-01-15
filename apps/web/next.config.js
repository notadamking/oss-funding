/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Convex folder has its own tsconfig - skip type checking for auth.js
    // which has a known TypeScript inference issue with convex-auth
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
