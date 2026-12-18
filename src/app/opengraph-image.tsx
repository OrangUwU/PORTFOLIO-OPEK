import { ImageResponse } from 'next/og';

export const alt = 'OPEK // SPATIAL MONOLITH — Achmad Taufiqur Rachman';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          backgroundColor: '#070709',
          backgroundImage:
            'radial-gradient(circle at 78% 45%, rgba(255, 77, 0, 0.24) 0%, rgba(212, 175, 55, 0.1) 28%, rgba(7, 7, 9, 0) 62%)',
          color: '#E8E6E1',
          fontFamily: 'sans-serif',
          position: 'relative',
          border: '2px solid rgba(212, 175, 55, 0.28)',
        }}
      >
        {/* Top Telemetry Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            fontSize: 20,
            letterSpacing: '0.2em',
            color: '#D4AF37',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: '#FF4D00',
              }}
            />
            <span>OPEK // SPATIAL MONOLITH v3.0</span>
          </div>
          <span style={{ color: '#E8E6E1', opacity: 0.72 }}>-8.2162°, 114.3725°</span>
        </div>

        {/* Center Monumental Typography & Geometric Monolith Emblem */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 32,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 740 }}>
            <div
              style={{
                fontSize: 22,
                letterSpacing: '0.24em',
                color: '#FF4D00',
                fontWeight: 700,
                marginBottom: 18,
              }}
            >
              OBSIDIAN &amp; SOLAR GOLD 3D WEB EXPERIENCE
            </div>
            <div
              style={{
                fontSize: 66,
                fontWeight: 800,
                lineHeight: 0.96,
                letterSpacing: '-0.03em',
                color: '#E8E6E1',
              }}
            >
              ACHMAD TAUFIQUR RACHMAN
            </div>
            <div
              style={{
                fontSize: 26,
                color: 'rgba(232, 230, 225, 0.75)',
                marginTop: 22,
                lineHeight: 1.35,
              }}
            >
              Spatial &amp; Full-Stack Architect · Mt. Ijen 3D GIS Twin · WebGL / GLSL · OPSI &amp; IEFC 2026
            </div>
          </div>

          {/* Monolith Diamond Geometric Core */}
          <div
            style={{
              width: 240,
              height: 240,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 999,
              border: '2px solid rgba(212, 175, 55, 0.5)',
              backgroundColor: 'rgba(18, 18, 24, 0.85)',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: 146,
                height: 146,
                transform: 'rotate(45deg)',
                border: '3px solid #FF4D00',
                backgroundColor: 'rgba(255, 77, 0, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  backgroundColor: '#D4AF37',
                  border: '2px solid #E8E6E1',
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer Metadata Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: '1px solid rgba(232, 230, 225, 0.16)',
            paddingTop: 24,
            fontSize: 20,
            letterSpacing: '0.14em',
            color: 'rgba(232, 230, 225, 0.78)',
          }}
        >
          <span>PORTFOLIOOPEK.VERCEL.APP</span>
          <span style={{ color: '#FF4D00' }}>GITHUB @ORANGUWU · IG @OKAYOPEK</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
