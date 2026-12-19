import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://portfolioopek.vercel.app'),
  title: 'OPEK // SPATIAL MONOLITH v4.0 — Achmad Taufiqur Rachman',
  description:
    'Director’s Cut continuous 3D spatial web experience by Achmad Taufiqur Rachman (Taufiq // Opek). Featuring Hubtown-style GLSL mouse-reveal CNC titanium monolith, Cartier-inspired lit 3D project alcoves, Primland atmospheric Mt. Ijen flythrough, free-orbit 3D inspect mode, and live telemetry.',
  keywords: [
    'OPEK Spatial Monolith',
    'Achmad Taufiqur Rachman',
    'Taufiq Opek',
    'OrangUwU',
    'WebGL Portfolio',
    'React Three Fiber',
    'GLSL Shaders',
    'Three.js',
    'Kawah Ijen 3D Terrain',
    'Lenis GSAP ScrollTrigger',
    'Banyuwangi',
    'SMAN 1 Giri',
  ],
  authors: [
    {
      name: 'Achmad Taufiqur Rachman (Taufiq // Opek)',
      url: 'https://github.com/OrangUwU',
    },
  ],
  creator: 'Achmad Taufiqur Rachman',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://portfolioopek.vercel.app',
    siteName: 'OPEK // SPATIAL MONOLITH',
    title: 'OPEK // SPATIAL MONOLITH v4.0 — Director’s Cut 3D Spatial Architecture',
    description:
      'Continuous 5-chamber WebGL flight through a mouse-reveal CNC titanium monolith, optical dissection, atmospheric Mt. Ijen 3D caldera, and curated 3D project alcoves.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OPEK // SPATIAL MONOLITH v4.0 — Director’s Cut',
    description:
      'Obsidian & Solar Gold full-viewport 3D spatial portfolio by Achmad Taufiqur Rachman (@okayopek / @OrangUwU).',
    creator: '@okayopek',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#070709',
};

const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Achmad Taufiqur Rachman',
  alternateName: ['Taufiq', 'Opek', 'OrangUwU'],
  birthDate: '2009-07-16',
  url: 'https://portfolioopek.vercel.app',
  jobTitle: 'Full-Stack Mobile/Web Engineer & Geospatial Researcher',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Banyuwangi',
    addressRegion: 'East Java',
    addressCountry: 'ID',
  },
  affiliation: {
    '@type': 'EducationalOrganization',
    name: 'SMAN 1 Giri Banyuwangi',
  },
  sameAs: [
    'https://github.com/OrangUwU',
    'https://instagram.com/okayopek',
    'https://portfolioopek.vercel.app',
    'https://waste.ijencare.my.id',
  ],
  knowsAbout: [
    'WebGL',
    'GLSL Shaders',
    'Three.js',
    'React Three Fiber',
    'Next.js',
    'Geospatial Telemetry',
    'DVRP Routing',
    'React Native Expo',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="obsidian"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#FF4D00] selection:text-[#070709]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
