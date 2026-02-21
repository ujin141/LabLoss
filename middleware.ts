import { type NextRequest } from 'next/server'
import { updateSession } from './lib/supabase/middleware'

const AB_COOKIE_KEY = 'labloss_ab_variant'

export async function middleware(request: NextRequest) {
  const response = await updateSession(request)

  const path = request.nextUrl.pathname
  const isMarketingPath =
    path === '/' ||
    path.startsWith('/pricing') ||
    path.startsWith('/rules') ||
    path.startsWith('/blog') ||
    path.startsWith('/login')

  if (isMarketingPath && !request.cookies.get(AB_COOKIE_KEY)?.value) {
    const randomVariant = Math.random() < 0.5 ? 'A' : 'B'
    response.cookies.set(AB_COOKIE_KEY, randomVariant, {
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: false,
      sameSite: 'lax',
      path: '/',
    })
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
