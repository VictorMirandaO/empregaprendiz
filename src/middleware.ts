import { NextResponse, NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const userAgent = request.headers.get('user-agent') || ''

  // Lista de robôs (incluindo as recomendações oficiais da Hostinger)
  const isBot = /facebookexternalhit|Facebot|WhatsApp|Twitterbot|LinkedInBot|TelegramBot|Slackbot|Discordbot|meta-externalagent|meta-externalfetcher/i.test(userAgent)

  if (!isBot) {
    // Para usuários humanos, forçamos o "no-cache" total para evitar o problema da Hostinger
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    response.headers.set('Surrogate-Control', 'no-store')
  } else {
    // Para robôs, permitimos um cache leve para garantir que o banner seja lido corretamente
    response.headers.set('Cache-Control', 'public, max-age=3600')
  }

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
