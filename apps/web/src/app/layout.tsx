import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Figtree } from 'next/font/google'
import { BuddyRoot } from '@/components/BuddyRoot'
import { Footer } from '@/components/Footer'
import { Nav } from '@/components/Nav'
import { site } from '@/lib/site'
import './globals.css'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Sprite Buddy: an animated pet for any website', template: '%s · Sprite Buddy' },
  description: site.description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: 'Sprite Buddy', title: 'Sprite Buddy', description: site.description },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#f6f3ea' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${bricolage.variable}`}>
      <body className="min-h-[100dvh] bg-bg text-fg">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="pt-16">
          {children}
        </main>
        <Footer />
        <BuddyRoot />
      </body>
    </html>
  )
}
