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
  title: 'OPEK // SPATIAL MONOLITH — Achmad Taufiqur Rachman',
  description:
    'Continuous full-viewport 3D spatial web experience by Achmad Taufiqur Rachman (Taufiq // Opek). Featuring a refractive gyroscopic monolith, CAD optical dissection, real-time Mt. Ijen 3D GLSL caldera, interactive holographic artifact portals, and Web Audio spatial acoustics.',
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
    title: 'OPEK // SPATIAL MONOLITH — 3D Spatial Architecture & Portfolio',
    description:
      'Continuous 5-chamber WebGL camera flight through an Obsidian & Solar Gold spatial monolith, optical dissection telemetry, Mt. Ijen 3D GLSL caldera, and interactive architectural artifacts.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OPEK // SPATIAL MONOLITH',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[#070709] text-[#E8E6E1] antialiased selection:bg-[#FF4D00] selection:text-[#070709]">
        {children}
      </body>
    </html>
  );
}
