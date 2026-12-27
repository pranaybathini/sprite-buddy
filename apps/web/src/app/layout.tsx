import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Figtree, Pixelify_Sans } from 'next/font/google'
import { THEME_SCRIPT } from '@/components/ThemeSwitch'
import { site } from '@/lib/site'
import { GoogleAnalytics } from '@/components/GoogleAnalytics'
import './globals.css'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Sprite Buddy, an animated chat buddy for any website', template: '%s · Sprite Buddy' },
  description: site.description,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48', type: 'image/x-icon' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
  },
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: 'Sprite Buddy', title: 'Sprite Buddy, an animated chat buddy for any website', description: site.description, images: ['/img/og.png'] },
  twitter: { card: 'summary_large_image', images: ['/img/og.png'] },
}

export const viewport: Viewport = { themeColor: '#fbf6e8' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${bricolage.variable} ${pixel.variable}`} suppressHydrationWarning>
      <body className="min-h-[100dvh] bg-bg text-fg">
        {/* first in the body and not in a <head> of our own: React sometimes lost its place there and drew the page again */}
        <script>{THEME_SCRIPT}</script>
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  )
}
