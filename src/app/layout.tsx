import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './legacy.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import UIProvider from '@/components/UI';
import ScrollRestorer from '@/components/ScrollRestorer';
import { SITE } from '@/lib/site';
import { GA_INICIO } from '@/lib/medir';
import Analytics from '@/components/Analytics';

const bricolage = localFont({ src: '../fonts/bricolage.woff2', variable: '--font-bricolage', weight: '200 800', display: 'swap' });
const geist = localFont({ src: '../fonts/geist.woff2', variable: '--font-geist', weight: '100 900', display: 'swap' });
const geistMono = localFont({ src: '../fonts/geist-mono.woff2', variable: '--font-geist-mono', weight: '100 900', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Desde El Lab: péptidos explicados con estudios', template: '%s | Desde El Lab' },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'es_US',
    url: SITE.url,
    title: 'Desde El Lab: péptidos explicados con estudios',
    description: SITE.description,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Desde El Lab' }],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#05080a',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#sitio`,
      url: SITE.url,
      name: SITE.name,
      inLanguage: 'es',
      description: SITE.description,
      publisher: { '@id': `${SITE.url}/#autor` },
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${SITE.url}/videos/?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Person',
      '@id': `${SITE.url}/#autor`,
      name: SITE.author,
      alternateName: 'El Desarrollador',
      url: SITE.url,
      sameAs: [SITE.instagram],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${bricolage.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: GA_INICIO }} />
        <a href="#contenido" className="skip">
          Saltar al contenido
        </a>
        <UIProvider>
          <Header />
          <main id="contenido">{children}</main>
          <Footer />
        </UIProvider>
        <ScrollRestorer />
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
