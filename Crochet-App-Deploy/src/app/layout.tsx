import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'Crochet By Rei - Handmade Crochet Items',
  description: 'Beautiful handmade crochet items crafted with love and care. Shop our collection of unique crochet products.',
  keywords: ['crochet', 'handmade', 'crafts', 'crochet items', 'handmade gifts'],
  authors: [{ name: 'Rei' }],
  openGraph: {
    title: 'Crochet By Rei - Handmade Crochet Items',
    description: 'Beautiful handmade crochet items crafted with love and care.',
    type: 'website',
  },
  manifest: '/manifest.json',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#9333ea',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://sheets.googleapis.com" />
      </head>
      <body className="font-sans antialiased bg-white min-h-screen flex flex-col">
        <ToastProvider>
          <CartProvider>
            <Header />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
