import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        // Aplica no-store apenas para páginas HTML para garantir atualizações de conteúdo.
        // Exclui explicitamente pastas de ativos estáticos para não quebrar o cache/preload do navegador.
        source: '/((?!api|_next/static|_next/image|favicon.ico|logos|apoio).*)', 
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