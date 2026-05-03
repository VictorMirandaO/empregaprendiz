import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        // Aplica no-store apenas para páginas HTML (para garantir atualizações de conteúdo)
        // Mas exclui arquivos estáticos (fontes, imagens, js, css) para não quebrar o preload
        source: '/((?!_next/static|logos|favicon|.*\\..*).*)', 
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