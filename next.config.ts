import type { NextConfig } from "next";

const devConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: "http://localhost:5006",
    NEXT_PUBLIC_FRONTEND_URL: "http://localhost:3000",
    NEXT_PUBLIC_API_TIMEOUT: "10000",
  },
};

const prodConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: "https://chaseaflare.com.br",
    NEXT_PUBLIC_FRONTEND_URL: "https://chaseaflare.com.br",
    NEXT_PUBLIC_API_TIMEOUT: "10000",
  },
};

function returnConfig(): NextConfig {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === "development") {
    console.log("🔧 Using development config");
    return devConfig;
  }

  if (process.env.NODE_ENV === "production") {
    console.log("🚀 Using production config");
    return prodConfig;
  }

  return devConfig;
}

const nextConfig = returnConfig();

export default nextConfig;
