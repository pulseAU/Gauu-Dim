/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/", destination: "/zh-HK/tasks", permanent: false },
      { source: "/tasks", destination: "/zh-HK/tasks", permanent: false },
    ];
  },
};

export default nextConfig;
