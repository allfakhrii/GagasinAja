import type { PackageCode, ParticipationMode } from '../types/lms';

export const BRAND_CONTACTS = {
  whatsappRaw: '6289626369749',
  whatsappDisplay: '+62 896-2636-9749',
  whatsappUrl: 'https://wa.me/6289626369749',
  instagramHandle: '@gagasinaja',
  instagramUrl: 'https://www.instagram.com/gagasinaja/',
  linktreeUrl: 'https://linktr.ee/Gagasin.aja1',
};

export function formatIDR(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}

export function calculateProofreadingPrice(pages: number): {
  price: number;
  tierLabel: string;
} {
  const safePages = Math.max(1, Math.floor(pages || 1));
  if (safePages <= 7) {
    return { price: 20000, tierLabel: 'Maksimal 7 halaman (1x Revisi)' };
  }
  if (safePages <= 12) {
    return { price: 35000, tierLabel: '8–12 halaman (1x Revisi)' };
  }
  if (safePages <= 15) {
    return { price: 40000, tierLabel: '13–15 halaman (1x Revisi)' };
  }
  const extraPages = safePages - 15;
  return {
    price: 40000 + extraPages * 1000,
    tierLabel: `16+ halaman (Rp40.000 + ${extraPages} hal x Rp1.000)`,
  };
}

export function calculateOneOnOnePrice(mode: ParticipationMode): number {
  return mode === 'TIM' ? 80000 : 65000;
}

export const REGULER_BATCH_PRICE = 20000;

export function calculateMultiPackageTotal(params: {
  selectedPackages: PackageCode[];
  proofPages: number;
  oneOnOneMode: ParticipationMode;
  promoCode?: string;
}): {
  items: {
    packageCode: PackageCode;
    packageLabel: string;
    participationMode: ParticipationMode;
    pageCount: number;
    subtotal: number;
  }[];
  grossTotal: number;
  discountAmount: number;
  promoApplied: string | null;
  promoNote: string | null;
  finalTotal: number;
} {
  const items: {
    packageCode: PackageCode;
    packageLabel: string;
    participationMode: ParticipationMode;
    pageCount: number;
    subtotal: number;
  }[] = [];

  if (params.selectedPackages.includes('PROOFREADING')) {
    const pages = Math.max(1, Math.floor(params.proofPages || 7));
    const { price } = calculateProofreadingPrice(pages);
    items.push({
      packageCode: 'PROOFREADING',
      packageLabel: `01. Proofreading (${pages} halaman)`,
      participationMode: 'INDIVIDU',
      pageCount: pages,
      subtotal: price,
    });
  }

  if (params.selectedPackages.includes('REGULER_BATCH')) {
    items.push({
      packageCode: 'REGULER_BATCH',
      packageLabel: '02. Kelas Reguler Mentoring / Batch',
      participationMode: 'INDIVIDU',
      pageCount: 0,
      subtotal: REGULER_BATCH_PRICE,
    });
  }

  if (params.selectedPackages.includes('ONE_ON_ONE')) {
    const price = calculateOneOnOnePrice(params.oneOnOneMode);
    items.push({
      packageCode: 'ONE_ON_ONE',
      packageLabel: `03. Kelas One on One (${params.oneOnOneMode === 'TIM' ? 'Tim' : 'Individu'})`,
      participationMode: params.oneOnOneMode,
      pageCount: 0,
      subtotal: price,
    });
  }

  const grossTotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const code = (params.promoCode || '').trim().toUpperCase();

  let discountAmount = 0;
  let promoApplied: string | null = null;
  let promoNote: string | null = null;

  if (grossTotal > 0 && code === 'PEJUANG10') {
    discountAmount = Math.round(grossTotal * 0.1);
    promoApplied = 'PEJUANG10';
    promoNote = 'Diskon 10% Pejuang Esai aktif!';
  } else if (grossTotal > 0 && code === 'GAGASIN5K') {
    discountAmount = Math.min(5000, grossTotal);
    promoApplied = 'GAGASIN5K';
    promoNote = 'Potongan Rp5.000 aktif!';
  }

  return {
    items,
    grossTotal,
    discountAmount,
    promoApplied,
    promoNote,
    finalTotal: Math.max(0, grossTotal - discountAmount),
  };
}

export function buildWhatsappLink(message: string): string {
  return `${BRAND_CONTACTS.whatsappUrl}?text=${encodeURIComponent(message)}`;
}
