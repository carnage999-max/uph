import GoogleAnalytics from "@/components/GoogleAnalytics";
import './globals.css';
import 'leaflet/dist/leaflet.css';
import AdsBySe7enInc from '@/components/AdsBySe7enInc';
import Footer from '@/components/Footer';
import NavBar from '@/components/NavBar';
import StructuredData from '@/components/StructuredData';
import { createMetadata, siteConfig } from '@/lib/metadata';
import type { Metadata } from 'next';
import { Cinzel, Montserrat, Open_Sans } from 'next/font/google';
import Script from 'next/script';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-open-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  ...createMetadata({}),
  metadataBase: new URL(siteConfig.url),
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/apple-icon.png', type: 'image/png', sizes: '180x180' }],
    shortcut: ['/favicon.ico'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }){
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${montserrat.variable} ${openSans.variable}`}
    >
      <head>
        <StructuredData type="organization" />
      </head>
      <body>
        <GoogleAnalytics />
        <NavBar />
        <main className="">{children}</main>
        <Footer />
        <AdsBySe7enInc />
        <Script
          src="https://hiring.se7eninc.com/widget.js"
          data-icon="Building2"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
