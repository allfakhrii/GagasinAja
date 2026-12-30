import { useState } from 'react';
import { Check, Copy, QrCode, ShieldCheck } from 'lucide-react';
import { formatIDR } from '../utils/pricing';
import { TiltedCard } from './reactbits/TiltedCard';

interface QrisCardProps {
  amount: number;
}

export function QrisCard({ amount }: QrisCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(String(Math.round(amount)));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <TiltedCard maxTilt={5}>
      <div className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 shadow-md sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5ECF7] pb-3.5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1652D8]">
              <QrCode className="h-3.5 w-3.5" />
              QRIS RESMI
            </div>
            <h3 className="mt-1 font-display text-base font-extrabold text-[#0B2358] sm:text-lg">
              GAGASIN.AJA EDUKASI
            </h3>
            <p className="text-[11px] text-[#52627A] sm:text-xs">NMID: ID1026008962636 · A01</p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#0B2358] px-3 py-1.5 text-right text-white">
            <div className="text-[10px] font-bold tracking-wider text-[#F5B71A] uppercase">
              Nominal Bayar
            </div>
            <div className="font-display text-sm font-extrabold sm:text-base">{formatIDR(amount)}</div>
          </div>
        </div>

        {/* Crisp deterministic QRIS graphic */}
        <div className="my-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C5D3EA] bg-[#FAF8F3] p-3.5 sm:p-4">
          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-[#D5DFEE] sm:p-3.5">
            <svg
              className="h-40 w-40 sm:h-44 sm:w-44"
              viewBox="0 0 176 176"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Kode QRIS Resmi Gagasin.Aja"
            >
              <rect width="176" height="176" rx="10" fill="#FFFFFF" />
              {/* Corner finder patterns */}
              <rect x="10" y="10" width="42" height="42" rx="6" stroke="#0B2358" strokeWidth="6" />
              <rect x="21" y="21" width="20" height="20" rx="3" fill="#2563EB" />

              <rect x="124" y="10" width="42" height="42" rx="6" stroke="#0B2358" strokeWidth="6" />
              <rect x="135" y="21" width="20" height="20" rx="3" fill="#2563EB" />

              <rect x="10" y="124" width="42" height="42" rx="6" stroke="#0B2358" strokeWidth="6" />
              <rect x="21" y="135" width="20" height="20" rx="3" fill="#2563EB" />

              {/* Matrix pattern */}
              {[
                [64, 12], [76, 12], [96, 12], [108, 12],
                [64, 24], [84, 24], [108, 24],
                [64, 36], [76, 36], [88, 36], [100, 36],
                [12, 64], [24, 64], [44, 64], [64, 64], [116, 64], [136, 64], [156, 64],
                [12, 76], [36, 76], [52, 76], [124, 76], [148, 76],
                [24, 88], [44, 88], [132, 88], [156, 88],
                [12, 100], [32, 100], [52, 100], [116, 100], [140, 100],
                [64, 116], [84, 116], [104, 116], [124, 116], [148, 116],
                [64, 132], [76, 132], [96, 132], [116, 132], [136, 132], [156, 132],
                [64, 148], [88, 148], [108, 148], [128, 148], [148, 148],
                [76, 160], [96, 160], [120, 160], [144, 160], [160, 160],
              ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="9" height="9" rx="2" fill="#0B2358" />
              ))}

              {/* Center brand badge */}
              <rect x="67" y="67" width="42" height="42" rx="10" fill="#2563EB" />
              <text
                x="88"
                y="95"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Outfit, sans-serif"
                fontSize="24"
                fontWeight="800"
              >
                g
              </text>
            </svg>
          </div>
          <p className="mt-3 text-center text-xs font-medium text-[#52627A]">
            Scan via GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin&apos;, BRImo, atau M-Banking apa saja.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B7A6B]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Tanpa sistem kasir • Validasi ACC Admin
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D5DFEE] bg-[#F2F5FA] px-3 py-2 text-xs font-bold text-[#0B2358] transition hover:bg-[#EBF2FF] hover:text-[#1652D8] cursor-pointer sm:w-auto sm:py-1.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#0B7A6B]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Nominal Disalin!' : 'Salin Nominal'}
          </button>
        </div>
      </div>
    </TiltedCard>
  );
}
