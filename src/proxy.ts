import { NextResponse, NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const response = NextResponse.next()

  // Forçamos o "no-cache" total para garantir que todos vejam a versão mais recente
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('Expires', '0')
  response.headers.set('Surrogate-Control', 'no-store')

  return response
}

// Configura o middleware para rodar em todas as rotas, exceto arquivos estáticos e APIs
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - logos (pasta de logos)
     * - banner.png (banner de compartilhamento)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|logos|banner.png).*)',
  ],
}
