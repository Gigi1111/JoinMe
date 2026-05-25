import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: "JoinMe — Learn from women who've been there",
  description: 'Live events where women share what actually worked — career switches, language breakthroughs, money lessons, and more. Free to attend.',
  openGraph: {
    siteName: 'JoinMe',
    title: "JoinMe — Learn from women who've been there",
    description: 'Live events where women share what actually worked — career switches, language breakthroughs, money lessons, and more. Free to attend.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "JoinMe — Learn from women who've been there",
    description: 'Live events where women share what actually worked — career switches, language breakthroughs, money lessons, and more.',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className}>
      <body className="min-h-screen bg-white text-stone-900 antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  )
}
