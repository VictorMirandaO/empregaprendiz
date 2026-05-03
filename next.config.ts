import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  /* Os cabeçalhos de cache agora são gerenciados pelo middleware.ts para maior precisão */
}

export default nextConfig