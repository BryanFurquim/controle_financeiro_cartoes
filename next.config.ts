import type { NextConfig } from "next";

const enderecoBackend =
  process.env.API_BACKEND_URL ||
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,

  async rewrites() {
    return [
      {
        source: "/api/php/:caminho*",
        destination: `${enderecoBackend}/:caminho*`,
      },
    ];
  },
};

export default nextConfig;
