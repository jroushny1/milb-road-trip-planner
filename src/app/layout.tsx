import type { Metadata } from 'next';
import { Inter, Oswald } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'MiLB Road Trip Planner | Plan Your Baseball Adventure',
  description: 'Plan the ultimate Minor League Baseball road trip. Our optimizer finds the best route to maximize games across 171 ballparks while keeping your driving manageable.',
  keywords: ['MiLB', 'Minor League Baseball', 'road trip', 'baseball', 'trip planner', 'ballpark tour'],
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'MiLB Road Trip Planner',
    description: 'Plan your perfect Minor League Baseball road trip across 171 ballparks',
    type: 'website',
    siteName: 'MiLB Road Trip Planner',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MiLB Road Trip Planner',
    description: 'Plan your perfect Minor League Baseball road trip across 171 ballparks',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body className="font-sans bg-gray-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
