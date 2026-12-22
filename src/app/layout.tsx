import type { Metadata } from 'next';
import { Fraunces, IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';
import Navbar from "@/components/Navbar";
import { Footer } from "@/components/brand";
import { Toaster } from "@/components/ui/toaster";

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz'], display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'NostalDamus | Is it worth bringing back?',
  description: 'Name a 1993-1998 film, show, game or toy. See whether its audience is growing or leaving, what a revival would run into, and what to consider instead.',
  openGraph: {
    title: 'Is it worth bringing back?',
    description: 'Eleven years of audience data and a clear verdict on 120 properties from 1993 to 1998.',
    type: 'website',
    url: 'https://nostalogic.cafecito-ai.com',
    images: [{ url: 'https://nostalogic.cafecito-ai.com/og.png', width: 1680, height: 945, alt: 'NostalDamus revival opportunity brief' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Is it worth bringing back?',
    description: 'Eleven years of audience data and a clear verdict on 120 properties from 1993 to 1998.',
    images: ['https://nostalogic.cafecito-ai.com/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen font-sans">
        <Navbar />
        {children}
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
