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
        return 'bg-[#E0F3E9] text-[#239B68]';
      case 'upcoming':
        return 'bg-[#142C40]/10 text-[#142C40]';
      case 'completed':
        return 'bg-[#E0F3E9]/70 text-[#142C40]';
      case 'expired':
        return 'bg-[#E5A23B]/15 text-[#A66E12]';
      default:
        return 'bg-[#F5F8F6] text-[#718078]';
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
    <div className="animate-soft-fade space-y-4 pb-6">
      <h1 className="text-lg font-semibold text-[#142C40]">{t.bookings.title}</h1>

      {/* 3 Simple Tabs: Upcoming | Active | Completed */}
      <div className="grid grid-cols-3 gap-1 rounded-[14px] border border-[#E5ECE7] bg-white p-1">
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
              className={`h-9 rounded-[10px] text-xs font-medium transition-colors ${
                active ? 'bg-[#142C40] text-white' : 'text-[#718078]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Booking List or Simple Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E5ECE7] bg-white px-5 py-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F8F6] text-[#718078]">
            <Calendar className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-[#142C40]">{t.bookings.emptyTitle}</h2>
          <p className="mt-1 text-xs text-[#718078]">{t.bookings.emptyBody}</p>
          <button
            type="button"
            onClick={onOpenExplore}
            className="mt-5 h-11 rounded-[14px] bg-[#239B68] px-6 text-xs font-medium text-white active:scale-[0.99] hover:bg-[#1E875A]"
          >
            {t.bookings.findStationBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl border border-[#E5ECE7] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#142C40]">
                    {lang === 'hi' ? booking.stationNameHi : booking.stationNameEn}
                  </h3>
                  <p className="mt-1 text-xs text-[#718078] tabular-nums">
                    {localizeLabel(booking.createdAt, lang)} · {localizeLabel(booking.bayLabel, lang)}
                    {booking.status === 'active'
                      ? ` · ${formatCountdown(booking.expiresAtTimestamp)}`
                      : ''}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusBadge(
                    booking.status
                  )}`}
                >
                  {statusText(booking.status)}
                </span>
              </div>

              {/* Single Relevant Action */}
              <div className="mt-3.5">
                {booking.status === 'active' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onStartFromBooking(booking)}
                      className="h-10 flex-1 rounded-xl bg-[#239B68] text-xs font-medium text-white active:scale-[0.99]"
                    >
                      {t.bookings.scanToStart}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelTargetId(booking.id)}
                      className="h-10 rounded-xl border border-[#E5ECE7] px-3.5 text-xs font-medium text-[#718078]"
                    >
                      {t.bookings.cancelBooking}
                    </button>
                  </div>
                ) : booking.status === 'upcoming' ? (
                  <button
                    type="button"
                    onClick={() => setCancelTargetId(booking.id)}
                    className="h-10 w-full rounded-xl border border-[#E5ECE7] text-xs font-medium text-[#182630]"
                  >
                    {t.bookings.cancelBooking}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onViewStationById(booking.stationId)}
                    className="h-10 w-full rounded-xl bg-[#F5F8F6] text-xs font-medium text-[#142C40]"
                  >
                    {t.bookings.viewStationBtn}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Bottom Sheet */}
      {cancelTargetId && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.bookings.cancelConfirmTitle}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <h3 className="text-base font-semibold text-[#142C40]">{t.bookings.cancelConfirmTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#718078]">
                {t.bookings.cancelConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTargetId(null)}
                  className="h-11 flex-1 rounded-[14px] border border-[#E5ECE7] text-xs font-medium text-[#182630]"
                >
                  {t.common.back}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCancelBooking(cancelTargetId);
                    setCancelTargetId(null);
                  }}
                  className="h-11 flex-1 rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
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
