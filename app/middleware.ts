import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const publicPaths = [
  '/',
  '/login',
  '/verify',
  '/solicitar-certificacion',
  '/auto-evaluacion',
  '/presentacion',
  '/documentos-ejemplo',
  '/procedimientos',
  '/validate',
  '/validate-nfc',
  '/nfc-scanner',
  '/nfc-traceability',
]

const adminPaths = [
  '/admin',
  '/roles',
  '/user-management',
  '/login-settings',
  '/control',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  const isPublicPath = publicPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  )
  
  if (isPublicPath) {
    return NextResponse.next()
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}
