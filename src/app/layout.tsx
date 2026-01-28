import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Providers } from '@/context';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'SmartSplit - Split Bills with Friends',
  description:
    'Upload a receipt, scan with OCR, and split the bill fairly among friends. Easy, fast, and accurate.',
  keywords: ['bill split', 'receipt scanner', 'OCR', 'split expenses', 'friends'],
  authors: [{ name: 'SmartSplit' }],
  openGraph: {
    title: 'SmartSplit - Split Bills with Friends',
    description: 'Upload a receipt and split the bill fairly among friends.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#030712',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <main className="min-h-screen">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
