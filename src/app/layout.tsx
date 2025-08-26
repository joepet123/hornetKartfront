import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from "../components/Header";
import Footer from "../components/Footer";
import AccordionSingle from "../components/AccordionSingle";
import WhatsAppWidget from "../components/WhatsAppWidget";

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HornetKart - Refurbished ELV & IT Equipment',
  description: 'Premium refurbished ELV & IT equipment at unbeatable prices. Quality guaranteed.',
  keywords: 'refurbished, ELV, IT equipment, electronics, networking, security systems',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ ['--primary' as any]: '#3879bd', ['--secondary' as any]: '#ff3860' }}>
        <AccordionSingle />
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppWidget />
      </body>
    </html>
  )
}
