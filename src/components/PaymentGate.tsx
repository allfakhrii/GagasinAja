import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Lock, QrCode, ShieldAlert } from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { formatIDR } from '../utils/pricing';

interface PaymentGateProps {
  featureName: string;
  description?: string;
}

export function PaymentGate({ featureName, description }: PaymentGateProps) {
  const { currentUser, orders } = useLMS();
  const myOrders = orders.filter((o) => o.studentId === currentUser?.id);
  const pendingOrder = myOrders.find((o) => o.paymentStatus === 'PENDING');
  const rejectedOrder = myOrders.find((o) => o.paymentStatus === 'REJECTED');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl overflow-hidden rounded-[26px] border border-[#D5DFEE] bg-white shadow-sm"
    >
      <div className="relative bg-gradient-to-br from-[#0B2358] via-[#1652D8] to-[#2563EB] p-5 text-white sm:p-7">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#F5B71A] sm:text-xs">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              GERBANG AKSES LMS (PAYMENT GATE)
            </span>
            <h2 className="mt-3 font-display text-xl font-extrabold sm:text-3xl">
              {featureName} Masih Terkunci
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-blue-100 sm:text-sm">
              {description ||
                'Fitur ini otomatis terbuka setelah kamu mengajukan paket langganan, membayar via QRIS, dan bukti pembayaranmu di-ACC oleh Tim Admin Gagasin.Aja.'}
            </p>
          </div>
          <img
            src="/assets/maskot.png"
            alt="Maskot Gaga Gagasin.Aja"
            className="hidden h-24 w-auto rounded-2xl border-2 border-white/25 object-cover shadow-md sm:block"
          />
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {pendingOrder ? (
          <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/60 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#F59E0B] p-2.5 text-white">
                <Clock className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-base font-extrabold text-[#78350F]">
                  Pengajuan Langgananmu Sedang Ditinjau Admin!
                </h3>
                <p className="mt-1 text-sm text-[#92400E]">
                  Pesanan <strong>{pendingOrder.id}</strong> sebesar{' '}
                  <strong>{formatIDR(pendingOrder.totalAmount)}</strong> sedang menunggu verifikasi bukti
                  QRIS dari Admin. Begitu di-ACC, seluruh akses kelas &amp; Room Chat Mentor akan langsung aktif!
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to="/orders"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2358] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1652D8]"
                  >
                    Cek Status Pengajuan
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : rejectedOrder ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#F43F5E] p-2.5 text-white">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-base font-extrabold text-rose-900">
                  Bukti Pembayaran Perlu Diperbaiki
                </h3>
                <p className="mt-1 text-sm text-rose-800">
                  Catatan Admin untuk <strong>{rejectedOrder.id}</strong>:{' '}
                  {rejectedOrder.rejectionReason || 'Silakan unggah ulang foto bukti QRIS yang lebih jelas.'}
                </p>
                <Link
                  to="/orders"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#F43F5E] px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-600"
                >
                  Unggah Ulang Bukti QRIS
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#EBF2FF] p-2.5 text-[#2563EB]">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-extrabold text-[#0B2358]">
                  Belum Punya Paket Aktif? Mulai dari Rp20.000!
                </h3>
                <p className="mt-0.5 text-sm text-[#52627A]">
                  Pilih Proofreading, Kelas Reguler, atau One on One, bayar via QRIS, lalu upload bukti bayar.
                </p>
              </div>
            </div>
            <Link
              to="/orders"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1652D8] sm:w-auto sm:py-2.5"
            >
              Ajukan Paket Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}
