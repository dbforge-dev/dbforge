import type { NextConfig } from "next";

// Basely is retired (2026-12-16). Every old route goes to the notice on "/".
const retiredRoutes = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/dashboard/:path*",
  "/admin",
  "/admin/:path*",
  "/docs",
  "/docs/:path*",
];

const nextConfig: NextConfig = {
  async redirects() {
    return retiredRoutes.map((source) => ({ source, destination: "/", permanent: false }));
  },
};

export default nextConfig;
