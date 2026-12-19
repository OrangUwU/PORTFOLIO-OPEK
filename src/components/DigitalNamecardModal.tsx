'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, ExternalLink, QrCode, X } from 'lucide-react';
import { OPERATOR_PROFILE, UI_COPY } from '@/data/portfolio';
import { Locale, spatialState } from '@/lib/spatialState';
import { soundEngine } from '@/lib/soundEngine';
import ProfilePortrait from '@/components/ProfilePortrait';

export default function DigitalNamecardModal() {
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>(spatialState.locale);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const u1 = spatialState.subscribe('qrModal', () => setOpen(spatialState.qrModalOpen));
    const u2 = spatialState.subscribe('locale', () => setLocale(spatialState.locale));
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    if (!open || qrDataUrl) return;
    QRCode.toDataURL(OPERATOR_PROFILE.channels.portfolio, {
      width: 320,
      margin: 1,
      color: {
        dark: '#0B0B0D',
        light: '#ECEBE6',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [open, qrDataUrl]);

  if (!open) return null;

  const copy = UI_COPY[locale];

  const handleClose = () => {
    soundEngine.playClick(false);
    spatialState.setQrModalOpen(false);
  };

  const handleCopyLink = () => {
    soundEngine.playClick(true);
    navigator.clipboard?.writeText(OPERATOR_PROFILE.channels.portfolio).catch(() => {});
    spatialState.showToast(copy.copiedToast);
  };

  const handleDownloadPng = async () => {
    soundEngine.playClick(true);
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Matte obsidian anodized background
    ctx.fillStyle = '#0B0B0D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Swiss architectural frame
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 912, 512);

    // Solar orange top accent bar
    ctx.fillStyle = '#FF4D00';
    ctx.fillRect(24, 24, 912, 10);

    // Header telemetry
    ctx.fillStyle = '#FF4D00';
    ctx.font = '700 18px monospace';
    ctx.fillText('OPEK // OPERATOR CREDENTIAL CARD', 58, 78);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 16px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('BANYUWANGI_NODE // -8.2162°, 114.3725°', 902, 78);
    ctx.textAlign = 'left';

    // Operator name & title
    ctx.fillStyle = '#E8E6E1';
    ctx.font = '700 42px sans-serif';
    ctx.fillText(OPERATOR_PROFILE.fullName.toUpperCase(), 58, 162);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '700 20px monospace';
    ctx.fillText(`${OPERATOR_PROFILE.moniker.toUpperCase()}  ·  SMAN 1 GIRI BANYUWANGI`, 58, 204);

    ctx.fillStyle = 'rgba(232, 230, 225, 0.84)';
    ctx.font = '600 19px sans-serif';
    ctx.fillText(OPERATOR_PROFILE.role[locale], 58, 250);

    // Divider
    ctx.fillStyle = 'rgba(232, 230, 225, 0.16)';
    ctx.fillRect(58, 286, 540, 2);

    // Key credentials & channels
    ctx.fillStyle = '#FF4D00';
    ctx.font = '700 15px monospace';
    ctx.fillText('PORTFOLIO', 58, 330);
    ctx.fillStyle = '#E8E6E1';
    ctx.font = '600 19px monospace';
    ctx.fillText(OPERATOR_PROFILE.channels.portfolio, 58, 358);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '700 15px monospace';
    ctx.fillText('CHANNELS', 58, 412);
    ctx.fillStyle = '#E8E6E1';
    ctx.font = '600 18px monospace';
    ctx.fillText('GITHUB: @OrangUwU   ·   IG: @okayopek', 58, 440);
    ctx.fillStyle = 'rgba(232, 230, 225, 0.72)';
    ctx.font = '600 15px monospace';
    ctx.fillText('SMART WASTE TELEMETRY: waste.ijencare.my.id', 58, 474);

    // Footer status
    ctx.fillStyle = '#00DFC8';
    ctx.font = '700 14px monospace';
    ctx.fillText(`● ${OPERATOR_PROFILE.availability[locale]}`, 58, 510);

    // Draw real scannable QR code on the right
    const qrSrc =
      qrDataUrl ||
      (await QRCode.toDataURL(OPERATOR_PROFILE.channels.portfolio, {
        width: 300,
        margin: 1,
        color: { dark: '#0B0B0D', light: '#ECEBE6' },
      }));

    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ECEBE6';
        ctx.fillRect(646, 134, 256, 256);
        ctx.drawImage(img, 654, 142, 240, 240);

        ctx.fillStyle = '#D4AF37';
        ctx.font = '700 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SCAN FOR LIVE PORTFOLIO', 774, 422);
        ctx.fillStyle = 'rgba(232, 230, 225, 0.65)';
        ctx.font = '600 13px monospace';
        ctx.fillText('portfolioopek.vercel.app', 774, 446);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = qrSrc;
    });

    const link = document.createElement('a');
    link.download = 'OPEK-OPERATOR-NAMECARD.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    spatialState.showToast('Downloaded OPEK-OPERATOR-NAMECARD.png');
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Digital Operator Credential Card"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl monolith-glass-gold overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
      >
        {/* Top Accent Header */}
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary))' }}
        />

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--theme-glass-border)]">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.2em] theme-primary">
              <QrCode className="w-3.5 h-3.5" />
              OPERATOR CREDENTIAL CARD
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Credential Card"
              className="w-7 h-7 rounded-full theme-chip flex items-center justify-center theme-ink-dim hover:theme-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card Body: Natural-Color Portrait + Operator Details + Scannable QR */}
          <div className="mt-4 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5">
            <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <ProfilePortrait size="md" />
                <div>
                  <h3 className="font-display text-lg font-bold theme-ink leading-tight">
                    {OPERATOR_PROFILE.fullName}
                  </h3>
                  <div className="font-mono text-[10px] font-bold theme-secondary mt-0.5">
                    {OPERATOR_PROFILE.moniker}
                  </div>
                </div>
              </div>

              <p className="font-mono text-[11px] theme-ink-soft leading-relaxed">
                {OPERATOR_PROFILE.role[locale]}
              </p>

              <div className="rounded-xl theme-chip p-2.5 font-mono text-[10px] space-y-1 text-left">
                <div className="theme-ink">SMAN 1 Giri Banyuwangi · XI-2 Saintek (Arca Nova)</div>
                <div className="theme-ink-dim">
                  GitHub: <span className="theme-primary font-bold">@OrangUwU</span> · IG:{' '}
                  <span className="theme-secondary font-bold">@okayopek</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[#00DFC8] font-bold pt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00DFC8]" />
                  {OPERATOR_PROFILE.availability[locale]}
                </div>
              </div>
            </div>

            {/* Real Scannable QR Matrix */}
            <div className="shrink-0 flex flex-col items-center gap-1.5">
              <div className="p-2 rounded-xl bg-[#ECEBE6] border-2 border-[var(--theme-primary)] shadow-lg">
                {qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrDataUrl}
                    alt="QR Code for https://portfolioopek.vercel.app"
                    className="w-32 h-32 block"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center font-mono text-[10px] text-[#111]">
                    GENERATING QR...
                  </div>
                )}
              </div>
              <span className="font-mono text-[9px] tracking-widest theme-ink-dim">
                portfolioopek.vercel.app
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 pt-4 border-t border-[var(--theme-glass-border)] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl text-[#070709] py-2.5 px-4 font-mono text-[10.5px] font-bold tracking-[0.16em] cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              <Download className="w-3.5 h-3.5" />
              DOWNLOAD PNG CARD
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center gap-2 rounded-xl theme-chip hover:border-[var(--theme-primary)] py-2.5 px-4 font-mono text-[10.5px] font-bold tracking-[0.16em] cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5 theme-primary" />
              {copy.copyLinkBtn}
            </button>
          </div>

          <div className="mt-3 text-center">
            <a
              href="/cv"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] theme-secondary hover:theme-primary transition-colors"
            >
              {copy.openCvBtn} (/cv)
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
