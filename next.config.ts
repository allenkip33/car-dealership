import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["three"],
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
