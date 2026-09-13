import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://denolion.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Denolion | Daily Premium Sports Odds',
    template: '%s | Denolion',
  },
  description:
    "Access Denolion's daily premium sports odds and predictions. Pay securely and unlock today's premium content instantly.",
  keywords: ['sports odds', 'predictions', 'premium odds', 'daily tips', 'Denolion'],
  openGraph: {
    title: 'Denolion | Daily Premium Sports Odds',
    description:
      "Access Denolion's daily premium sports odds and predictions. Pay securely and unlock today's premium content instantly.",
    url: siteUrl,
    siteName: 'Denolion',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Denolion - Daily Premium Sports Odds',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Denolion | Daily Premium Sports Odds',
    description:
      "Access Denolion's daily premium sports odds and predictions. Pay securely and unlock today's premium content instantly.",
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
