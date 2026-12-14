import type { Metadata, Viewport } from 'next';
import { Caveat, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://devsaurabh.com';

export const viewport: Viewport = {
  themeColor: '#ff3b30',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Saurabh Kumar | PHP & Laravel Full Stack Developer Portfolio',
    template: '%s | Saurabh Kumar',
  },
  description:
    'Portfolio of Saurabh Kumar, a PHP, Laravel, Next.js & Full Stack Developer specializing in scalable web applications, REST APIs, and MongoDB/MySQL solutions.',
  keywords: [
    'Saurabh Kumar',
    'PHP Developer',
    'Laravel Developer',
    'Next.js Developer',
    'Full Stack Developer',
    'Web Developer Lucknow',
    'Portfolio',
  ],
  authors: [{ name: 'Saurabh Kumar', url: siteUrl }],
  creator: 'Saurabh Kumar',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Saurabh Kumar Portfolio',
    title: 'Saurabh Kumar | PHP & Laravel Full Stack Developer Portfolio',
    description:
      'Explore live projects, technical skills, and experience of Saurabh Kumar — Full Stack Developer.',
    images: [
      {
        url: '/images/saurabh_hero.png',
        width: 1000,
        height: 1000,
        alt: 'Saurabh Kumar - Full Stack Developer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Saurabh Kumar | PHP & Laravel Full Stack Developer',
    description:
      'Explore live projects, technical skills, and experience of Saurabh Kumar.',
    images: ['/images/saurabh_hero.png'],
  },
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${plusJakarta.variable} ${caveat.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://cdnjs.cloudflare.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body className="bg-slate-50/50 text-slate-800 font-sans antialiased selection:bg-[#ff3b30] selection:text-white">
        {children}
      </body>
    </html>
  );
}
