import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SICREP - Sistema Integral de Acreditación REP | Ley 20.920 Chile',
  description: 'Plataforma de acreditación REP para proveedores locales de la industria minera. Cumplimiento Ley 20.920, certificación de sostenibilidad, trazabilidad blockchain y métricas ESG.',
  keywords: 'REP, Ley 20.920, acreditación, certificación, minería, sostenibilidad, ESG, Copper Mark, Chile, proveedores locales',
  authors: [{ name: 'SICREP' }],
  openGraph: {
    title: 'SICREP - Acreditación REP para Minería',
    description: 'Plataforma de acreditación REP para proveedores locales. Cumplimiento Ley 20.920 y certificación de sostenibilidad.',
    url: 'https://sicrep.com',
    siteName: 'SICREP',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SICREP - Sistema de Acreditación REP',
      },
    ],
    locale: 'es_CL',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SICREP - Acreditación REP',
    description: 'Plataforma de acreditación REP para proveedores locales de la industria minera.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
