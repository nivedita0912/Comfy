import type { NextConfig } from "next";

const backendUrl = process.env.NODE_ENV === "production"
    ? "https://comfybackend.onrender.com"
    : "http://localhost:8080";

const nextConfig: NextConfig = {
    reactStrictMode: false,
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "api.dicebear.com",
            },
        ],
    },
    async rewrites() {
        return [
            {
                source: "/api/:path*",
                destination: `${backendUrl}/api/:path*`,
            },
        ];
    },
};

export default nextConfig;