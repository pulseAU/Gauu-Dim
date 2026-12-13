/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The in-process Postgres used for local development loads WASM files at runtime.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  async redirects() {
    return [
      { source: "/", destination: "/zh-HK/tasks", permanent: false },
      { source: "/tasks", destination: "/zh-HK/tasks", permanent: false },
    ];
  },
};

export default nextConfig;
