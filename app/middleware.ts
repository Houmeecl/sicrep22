import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const publicPaths = [
  '/',
  '/login',
  '/verify',
  '/country-selector',
  '/solicitar-certificacion',
  '/auto-evaluacion',
  '/presentacion',
  '/documentos-ejemplo',
  '/procedimientos',
  '/validate',
  '/validate-nfc',
]

const adminPaths = [
  '/admin',
  '/roles',
  '/user-management',
  '/login-settings',
  '/control',
  '/monitoreo',
]

const adminRoles = ['admin', 'super_admin']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  const isPublicPath = publicPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  )
  
  if (isPublicPath) {
    return NextResponse.next()
  }
  
  const sessionCookie = request.cookies.get('connect.sid')
  
  if (!sessionCookie) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  const isAdminPath = adminPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  )
  
  if (isAdminPath) {
    try {
      const response = await fetch(new URL('/api/user', request.url), {
        headers: {
          'Cookie': request.headers.get('cookie') || '',
        },
      })
      
      if (!response.ok) {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('redirect', pathname)
        return NextResponse.redirect(loginUrl)
      }
      
      const user = await response.json()
      
      if (!adminRoles.includes(user.role)) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    } catch (error) {
      const loginUrl = new URL('/login', request.url)
      return NextResponse.redirect(loginUrl)
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public|.*\\..*|country-selector).*)',
  ],
}
