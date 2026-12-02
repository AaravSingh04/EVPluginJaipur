import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { Booking, Language } from '../types';
import { Translations } from '../i18n/translations';
import { isBookingValidAndUnexpired, localizeLabel } from '../utils/stationHelpers';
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
    const isActuallyExpired = b.status === 'active' && !isBookingValidAndUnexpired(b, now);
    if (activeSubTab === 'upcoming') return b.status === 'upcoming';
    if (activeSubTab === 'active') return b.status === 'active' && !isActuallyExpired;
    return (
      b.status === 'completed' ||
      b.status === 'cancelled' ||
      b.status === 'expired' ||
      isActuallyExpired
    );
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
        return 'bg-[#E8F1EA] text-[#245C43]';
      case 'upcoming':
        return 'bg-[#252C29]/8 text-[#252C29]';
      case 'completed':
        return 'bg-[#E8F1EA]/70 text-[#245C43]';
      case 'expired':
        return 'bg-[#E5A13B]/15 text-[#9B6612]';
      default:
        return 'bg-[#F5F5EF] text-[#777F78]';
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
      <h1 className="text-lg font-semibold text-[#252C29]">{t.bookings.title}</h1>

      {/* Compact Segmented Control */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#E5E8E1]/65 p-1">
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
              className={`h-8 rounded-lg text-xs font-medium transition-all ${
                active ? 'bg-white text-[#252C29] shadow-2xs' : 'text-[#777F78]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Compact Empty State or Booking Cards */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E8E1] bg-white px-5 py-7 text-center">
          <Calendar className="mx-auto h-7 w-7 text-[#245C43]" strokeWidth={1.6} />
          <h2 className="mt-2.5 text-sm font-semibold text-[#252C29]">{t.bookings.emptyTitle}</h2>
          <p className="mt-0.5 text-xs text-[#777F78]">{t.bookings.emptyBody}</p>
          <button
            type="button"
            onClick={onOpenExplore}
            className="mt-4 h-10 rounded-xl bg-[#245C43] px-5 text-xs font-medium text-white active:scale-[0.99] hover:bg-[#3A7959]"
          >
            {t.bookings.findStationBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredBookings.map((booking) => {
            const isExpiredNow =
              booking.status === 'expired' ||
              (booking.status === 'active' && !isBookingValidAndUnexpired(booking, now));
            const displayStatus: Booking['status'] = isExpiredNow ? 'expired' : booking.status;

            return (
            <div
              key={booking.id}
              className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#252C29]">
                    {lang === 'hi' ? booking.stationNameHi : booking.stationNameEn}
                  </h3>
                  <p className="mt-1 text-xs text-[#777F78] tabular-nums">
                    {booking.scheduledSlotLabel ?? localizeLabel(booking.createdAt, lang)} ·{' '}
                    {booking.connector} ({localizeLabel(booking.bayLabel, lang)})
                    {displayStatus === 'active'
                      ? ` · ${formatCountdown(booking.expiresAtTimestamp)}`
                      : ''}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#245C43] tabular-nums">
                    {lang === 'hi' ? 'अनुमानित खर्च' : 'Est. cost'}: ₹
                    {booking.estimatedCostInr.toFixed(2)}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusBadge(
                    displayStatus
                  )}`}
                >
                  {statusText(displayStatus)}
                </span>
              </div>

              <div className="mt-3 flex gap-2">
                {displayStatus === 'active' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onStartFromBooking(booking)}
                      className="h-10 flex-1 rounded-xl bg-[#245C43] text-xs font-medium text-white active:scale-[0.99]"
                    >
                      {t.bookings.scanToStart}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(booking.id)}
                      className="h-10 rounded-xl border border-[#E5E8E1] px-3.5 text-xs font-medium text-[#777F78]"
                    >
                      {t.bookings.cancelBooking}
                    </button>
                  </>
                ) : displayStatus === 'upcoming' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onViewStationById(booking.stationId)}
                      className="h-10 flex-1 rounded-xl bg-[#F5F5EF] text-xs font-medium text-[#252C29]"
                    >
                      {t.bookings.viewStationBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(booking.id)}
                      className="h-10 rounded-xl border border-[#E5E8E1] px-3.5 text-xs font-medium text-[#777F78]"
                    >
                      {t.bookings.cancelBooking}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onViewStationById(booking.stationId)}
                    className="h-10 w-full rounded-xl bg-[#F5F5EF] text-xs font-medium text-[#252C29]"
                  >
                    {t.bookings.viewStationBtn}
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {cancelTargetId && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.bookings.cancelConfirmTitle}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <h3 className="text-base font-semibold text-[#252C29]">
                {t.bookings.cancelConfirmTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#777F78]">
                {t.bookings.cancelConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTargetId(null)}
                  className="h-11 flex-1 rounded-xl border border-[#E5E8E1] text-xs font-medium text-[#252C29]"
                >
                  {t.common.back}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCancelBooking(cancelTargetId);
                    setCancelTargetId(null);
                  }}
                  className="h-11 flex-1 rounded-xl bg-[#252C29] text-xs font-medium text-white"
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
