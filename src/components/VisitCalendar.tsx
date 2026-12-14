import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EN_UI, formatTemplate } from '../i18n';
import type { LocaleUi } from '../i18n/types';

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function getTodayDateKey(): string {
  return toLocalDateKey(new Date());
}

export function getTomorrowDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toLocalDateKey(d);
}

export function formatReadableDate(key: string, intlLocale = 'en-US'): string {
  const d = parseLocalDateKey(key);
  return d.toLocaleDateString(intlLocale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(key: string, intlLocale = 'en-US'): string {
  const d = parseLocalDateKey(key);
  return d.toLocaleDateString(intlLocale, {
    month: 'short',
    day: 'numeric',
  });
}

interface MonthCalendarGridProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onClose?: () => void;
  intlLocale?: string;
  labels?: LocaleUi['calendar'];
}

export const MonthCalendarGrid: React.FC<MonthCalendarGridProps> = ({
  selectedDate,
  onSelectDate,
  onClose,
  intlLocale = 'en-US',
  labels = EN_UI.calendar,
}) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(today);

  const initialMonth = useMemo(() => {
    const sel = parseLocalDateKey(selectedDate);
    return new Date(sel.getFullYear(), sel.getMonth(), 1);
  }, [selectedDate]);

  const [viewMonth, setViewMonth] = useState<Date>(initialMonth);

  useEffect(() => {
    const sel = parseLocalDateKey(selectedDate);
    setViewMonth(new Date(sel.getFullYear(), sel.getMonth(), 1));
  }, [selectedDate]);

  const canGoPrev =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() &&
      viewMonth.getMonth() > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const monthLabel = viewMonth.toLocaleDateString(intlLocale, {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-first index (0 = Mon ... 6 = Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      dateKey: string;
      dayNum: number;
      disabled: boolean;
      isToday: boolean;
      isSelected: boolean;
    } | null> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const dateKey = toLocalDateKey(cellDate);
      const disabled = cellDate.getTime() < today.getTime();
      cells.push({
        dateKey,
        dayNum: day,
        disabled,
        isToday: dateKey === todayKey,
        isSelected: dateKey === selectedDate,
      });
    }

    return cells;
  }, [viewMonth, today, todayKey, selectedDate]);

  const quickShortcuts = useMemo(() => {
    const d0 = new Date(today);
    const d1 = new Date(today);
    d1.setDate(d1.getDate() + 1);
    const dWeekend = new Date(today);
    const dayOfWeek = dWeekend.getDay(); // 0=Sun..6=Sat
    const daysUntilSat = dayOfWeek === 6 ? 7 : (6 - dayOfWeek + 7) % 7 || 7;
    dWeekend.setDate(dWeekend.getDate() + daysUntilSat);

    return [
      { label: labels.today, key: toLocalDateKey(d0) },
      { label: labels.tomorrow, key: toLocalDateKey(d1) },
      { label: labels.nextSaturday, key: toLocalDateKey(dWeekend) },
    ];
  }, [today, labels.today, labels.tomorrow, labels.nextSaturday]);

  return (
    <div className="w-full min-w-0 max-w-full rounded-2xl border border-slate-200 bg-white p-3 text-[#0B132B] shadow-2xl sm:max-w-[360px] sm:p-4">
      {onClose && (
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B] break-words">
            {labels.selectVisitDateHeading}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeCalendarAria}
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Month & Year Navigation */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={handlePrevMonth}
          disabled={!canGoPrev}
          aria-label={labels.previousMonthAria}
          className={`flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border transition-colors ${
            canGoPrev
              ? 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
          }`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="font-display min-w-0 text-center text-sm font-bold text-[#0F2B6B] break-words">
          {monthLabel}
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          aria-label={labels.nextMonthAria}
          className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Date Shortcuts */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {quickShortcuts.map((shortcut) => {
          const active = selectedDate === shortcut.key;
          return (
            <button
              key={shortcut.label}
              type="button"
              onClick={() => {
                onSelectDate(shortcut.key);
                onClose?.();
              }}
              className={`min-h-[44px] flex-1 basis-[calc(33.333%-0.375rem)] cursor-pointer rounded-lg border px-2 py-2 text-center text-[11px] font-bold leading-tight transition-colors whitespace-normal break-words ${
                active
                  ? 'border-[#0066FF] bg-[#0066FF] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
              }`}
            >
              {shortcut.label}
            </button>
          );
        })}
      </div>

      {/* Weekday Headers */}
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {labels.weekdays.map((day) => (
          <div
            key={day}
            className="py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400 sm:text-[11px]"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
          }

          return (
            <button
              key={cell.dateKey}
              type="button"
              disabled={cell.disabled}
              onClick={() => {
                onSelectDate(cell.dateKey);
                onClose?.();
              }}
              aria-label={formatReadableDate(cell.dateKey, intlLocale)}
              aria-pressed={cell.isSelected}
              className={`relative flex h-10 w-full items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors tabular-nums sm:h-11 ${
                cell.disabled
                  ? 'cursor-not-allowed text-slate-300'
                  : cell.isSelected
                    ? 'cursor-pointer bg-[#FF5A1F] text-white shadow-sm'
                    : cell.isToday
                      ? 'cursor-pointer border border-[#0066FF] bg-blue-50 text-[#0F2B6B] hover:bg-blue-100'
                      : 'cursor-pointer text-[#0B132B] hover:bg-slate-100'
              }`}
            >
              {cell.dayNum}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <span>{labels.selectedLabel}</span>
        <span className="font-bold text-[#0F2B6B] break-words">
          {formatReadableDate(selectedDate, intlLocale)}
        </span>
      </div>
    </div>
  );
};

interface VisitCalendarBarProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  cityName: string;
  intlLocale?: string;
  labels?: LocaleUi['calendar'];
}

export const VisitCalendarBar: React.FC<VisitCalendarBarProps> = ({
  selectedDate,
  onSelectDate,
  cityName,
  intlLocale = 'en-US',
  labels = EN_UI.calendar,
}) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const upcomingDays = useMemo(() => {
    const base = new Date();
    const days: Array<{
      key: string;
      topLabel: string;
      dayLabel: string;
    }> = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const key = toLocalDateKey(d);
      const topLabel =
        i === 0
          ? labels.today
          : i === 1
            ? labels.tomorrow
            : d.toLocaleDateString(intlLocale, { weekday: 'short' });
      const dayLabel = d.toLocaleDateString(intlLocale, {
        month: 'short',
        day: 'numeric',
      });
      days.push({ key, topLabel, dayLabel });
    }
    return days;
  }, [intlLocale, labels.today, labels.tomorrow]);

  return (
    <div ref={popoverRef} className="relative">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0F2B6B]">
          <CalendarIcon className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
          <span className="break-words">{formatTemplate(labels.selectVisitDateInCity, { city: cityName })}</span>
          <span className="font-mono text-[#FF5A1F] break-words">
            {formatReadableDate(selectedDate, intlLocale)}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-stretch gap-2">
        {upcomingDays.map((day) => {
          const active = selectedDate === day.key;
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => {
                onSelectDate(day.key);
                setCalendarOpen(false);
              }}
              className={`flex min-h-[44px] min-w-[68px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors sm:flex-initial ${
                active
                  ? 'border-[#0066FF] bg-[#0066FF] text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-[#0B132B] hover:border-slate-300 hover:bg-white'
              }`}
            >
              <span
                className={`text-[10px] font-bold uppercase tracking-wide ${
                  active ? 'text-amber-200' : 'text-slate-500'
                }`}
              >
                {day.topLabel}
              </span>
              <span className="font-mono text-xs font-extrabold tabular-nums">
                {day.dayLabel}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCalendarOpen((prev) => !prev)}
          aria-expanded={calendarOpen}
          className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-center text-xs font-bold transition-colors whitespace-normal sm:w-auto ${
            calendarOpen
              ? 'border-[#FF5A1F] bg-[#FF5A1F] text-white shadow-sm'
              : 'border-[#0F2B6B]/25 bg-blue-50/70 text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50'
          }`}
        >
          <CalendarIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{calendarOpen ? labels.hideCalendar : labels.fullCalendar}</span>
        </button>
      </div>

      {calendarOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 flex justify-start sm:right-auto">
          <MonthCalendarGrid
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onClose={() => setCalendarOpen(false)}
            intlLocale={intlLocale}
            labels={labels}
          />
        </div>
      )}
    </div>
  );
};
