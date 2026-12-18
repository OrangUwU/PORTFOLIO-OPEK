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
  title: 'OPEK // SPATIAL MONOLITH v3.0 — Achmad Taufiqur Rachman',
  description:
    'Continuous full-viewport 3D spatial web experience by Achmad Taufiqur Rachman (Taufiq // Opek). Featuring free-orbit 3D inspection, projected SVG leader lines, 3 live shader palettes, real-time Mt. Ijen 3D GIS caldera, live GitHub & Banyuwangi atmospheric telemetry, and procedural Web Audio acoustics.',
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
    title: 'OPEK // SPATIAL MONOLITH v3.0 — 3D Spatial Architecture & Portfolio',
    description:
      'Continuous 5-chamber WebGL camera flight through an Obsidian & Solar Gold spatial monolith, optical dissection telemetry, Mt. Ijen 3D GLSL caldera, and interactive architectural artifacts.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OPEK // SPATIAL MONOLITH v3.0',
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
  jobTitle: 'Spatial & Full-Stack Software Architect',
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
