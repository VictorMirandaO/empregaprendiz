import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        // Aplica no-store para evitar cache de páginas HTML antigas.
        // Exclui caminhos do Next.js e pastas de ativos para permitir o acesso de scrapers e cache de imagens.
        source: '/((?!_next|favicon.ico|logos|apoio|api).*)', 
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
          {
            key: 'Surrogate-Control',
            value: 'no-store',
          },
        ],
      },
    ]
  },
}

export default nextConfig