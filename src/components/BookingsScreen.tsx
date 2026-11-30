import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Booking, Language } from '../types';
import { Translations } from '../i18n/translations';
import { localizeLabel } from '../utils/stationHelpers';
import { Portal } from './Portal';

interface BookingsScreenProps {
  bookings: Booking[];
  lang: Language;
  t: Translations;
  onCancelBooking: (bookingId: string) => void;
  onStartFromBooking: (booking: Booking) => void;
  onViewStationById: (stationId: string) => void;
  onOpenExplore: () => void;
}

export const BookingsScreen: React.FC<BookingsScreenProps> = ({
  bookings,
  lang,
  t,
  onCancelBooking,
  onStartFromBooking,
  onViewStationById,
  onOpenExplore,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'upcoming' | 'active' | 'completed'>('active');
  const [now, setNow] = useState(Date.now());
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (activeSubTab === 'upcoming') return b.status === 'upcoming';
    if (activeSubTab === 'active') return b.status === 'active';
    return b.status === 'completed' || b.status === 'cancelled' || b.status === 'expired';
  });

  const formatCountdown = (expiresAt: number) => {
    const diffSec = Math.max(0, Math.floor((expiresAt - now) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const statusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'active':
        return 'bg-[#E7F7EF] text-[#16A36A]';
      case 'upcoming':
        return 'bg-[#142B3D]/10 text-[#142B3D]';
      case 'completed':
        return 'bg-[#E7F7EF]/80 text-[#142B3D]';
      case 'expired':
        return 'bg-[#F2A43A]/15 text-[#A66E12]';
      default:
        return 'bg-[#F6FAF8] text-[#718096]';
    }
  };

  const statusText = (status: Booking['status']) => {
    switch (status) {
      case 'active':
        return t.bookings.statusActive;
      case 'upcoming':
        return t.bookings.tabUpcoming;
      case 'completed':
        return t.bookings.statusCompleted;
      case 'expired':
        return t.bookings.statusExpired;
      default:
        return t.bookings.statusCancelled;
    }
  };

  return (
    <div className="animate-soft-fade mx-auto max-w-2xl space-y-4 pb-6">
      <h1 className="text-lg font-bold text-[#142B3D]">{t.bookings.title}</h1>

      {/* Three Tabs: Upcoming | Active | Completed */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[#E4ECE8] bg-white p-1">
        {(
          [
            { id: 'upcoming', label: t.bookings.tabUpcoming },
            { id: 'active', label: t.bookings.tabActive },
            { id: 'completed', label: t.bookings.tabCompleted },
          ] as const
        ).map((tab) => {
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-[#142B3D] text-white' : 'text-[#718096]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Booking Cards or Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="card-shadow rounded-2xl border border-[#E4ECE8] bg-white px-5 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F7EF] text-[#16A36A]">
            <Calendar className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-[#142B3D]">{t.bookings.emptyTitle}</h2>
          <p className="mt-1 text-xs text-[#718096]">{t.bookings.emptyBody}</p>
          <button
            type="button"
            onClick={onOpenExplore}
            className="mt-5 h-11 rounded-xl bg-[#16A36A] px-6 text-xs font-semibold text-white active:scale-[0.99] hover:bg-[#128757]"
          >
            {t.bookings.findStationBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="card-shadow rounded-2xl border border-[#E4ECE8] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#142B3D]">
                    {lang === 'hi' ? booking.stationNameHi : booking.stationNameEn}
                  </h3>
                  <p className="mt-1 text-xs text-[#718096] tabular-nums">
                    {booking.scheduledSlotLabel ?? localizeLabel(booking.createdAt, lang)} ·{' '}
                    {booking.connector} ({localizeLabel(booking.bayLabel, lang)})
                    {booking.status === 'active'
                      ? ` · ${formatCountdown(booking.expiresAtTimestamp)}`
                      : ''}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#142B3D] tabular-nums">
                    {lang === 'hi' ? 'अनुमानित खर्च' : 'Est. cost'}: ₹
                    {booking.estimatedCostInr.toFixed(2)}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(
                    booking.status
                  )}`}
                >
                  {statusText(booking.status)}
                </span>
              </div>

              <div className="mt-3.5 flex gap-2">
                {booking.status === 'active' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onStartFromBooking(booking)}
                      className="h-10 flex-1 rounded-xl bg-[#16A36A] text-xs font-semibold text-white active:scale-[0.99]"
                    >
                      {t.bookings.scanToStart}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(booking.id)}
                      className="h-10 rounded-xl border border-[#E4ECE8] px-3.5 text-xs font-semibold text-[#718096]"
                    >
                      {t.bookings.cancelBooking}
                    </button>
                  </>
                ) : booking.status === 'upcoming' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onViewStationById(booking.stationId)}
                      className="h-10 flex-1 rounded-xl bg-[#F6FAF8] text-xs font-semibold text-[#142B3D]"
                    >
                      {t.bookings.viewStationBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(booking.id)}
                      className="h-10 rounded-xl border border-[#E4ECE8] px-3.5 text-xs font-semibold text-[#718096]"
                    >
                      {t.bookings.cancelBooking}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onViewStationById(booking.stationId)}
                    className="h-10 w-full rounded-xl bg-[#F6FAF8] text-xs font-semibold text-[#142B3D]"
                  >
                    {t.bookings.viewStationBtn}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {cancelTargetId && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.bookings.cancelConfirmTitle}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <h3 className="text-base font-semibold text-[#142B3D]">
                {t.bookings.cancelConfirmTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#718096]">
                {t.bookings.cancelConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTargetId(null)}
                  className="h-11 flex-1 rounded-xl border border-[#E4ECE8] text-xs font-semibold text-[#142B3D]"
                >
                  {t.common.back}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCancelBooking(cancelTargetId);
                    setCancelTargetId(null);
                  }}
                  className="h-11 flex-1 rounded-xl bg-[#142B3D] text-xs font-semibold text-white"
                >
                  {t.bookings.cancelBooking}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
