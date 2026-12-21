import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["172.16.10.87", "0.0.0.0"],
  ...(process.env.STATIC_EXPORT === "true"
    ? { output: "export", images: { unoptimized: true } }
    : {
        async rewrites() {
          return [{ source: "/product-map", destination: "/product-map.html" }];
        },
      }),
};

export default nextConfig;
