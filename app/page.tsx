import { Header } from '@/app/components/Header'
import { Hero } from '@/app/components/Hero'
import { Services } from '@/app/components/Services'
import { Features } from '@/app/components/Features'
import { Pricing } from '@/app/components/Pricing'
import { Footer } from '@/app/components/Footer'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <Hero />
      <Services />
      <Features />
      <Pricing />
      <Footer />
    </main>
  )
}
