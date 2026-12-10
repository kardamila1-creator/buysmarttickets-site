import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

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

export function formatReadableDate(key: string): string {
  const d = parseLocalDateKey(key);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(key: string): string {
  const d = parseLocalDateKey(key);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface MonthCalendarGridProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onClose?: () => void;
}

export const MonthCalendarGrid: React.FC<MonthCalendarGridProps> = ({
  selectedDate,
  onSelectDate,
  onClose,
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

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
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
      { label: 'Today', key: toLocalDateKey(d0) },
      { label: 'Tomorrow', key: toLocalDateKey(d1) },
      { label: 'Next Saturday', key: toLocalDateKey(dWeekend) },
    ];
  }, [today]);

  return (
    <div className="w-full min-w-[272px] max-w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-4 text-[#0B132B] shadow-2xl">
      {onClose && (
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F2B6B]">
            Select Visit Date
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Month & Year Navigation */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={handlePrevMonth}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
            canGoPrev
              ? 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
          }`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="font-display text-sm font-bold text-[#0F2B6B]">
          {monthLabel}
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Next month"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Date Shortcuts */}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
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
              className={`min-h-[44px] cursor-pointer rounded-lg border px-2 py-2 text-[11px] font-bold transition-colors whitespace-nowrap ${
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
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-1 text-[11px] font-bold uppercase tracking-wide text-slate-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="mt-1 grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-11" />;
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
              aria-label={formatReadableDate(cell.dateKey)}
              aria-pressed={cell.isSelected}
              className={`relative flex h-11 w-full items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors tabular-nums ${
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

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <span>Selected:</span>
        <span className="font-bold text-[#0F2B6B]">
          {formatReadableDate(selectedDate)}
        </span>
      </div>
    </div>
  );
};

interface VisitCalendarBarProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  cityName: string;
}

export const VisitCalendarBar: React.FC<VisitCalendarBarProps> = ({
  selectedDate,
  onSelectDate,
  cityName,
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
          ? 'Today'
          : i === 1
            ? 'Tomorrow'
            : d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayLabel = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      days.push({ key, topLabel, dayLabel });
    }
    return days;
  }, []);

  return (
    <div ref={popoverRef} className="relative">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0F2B6B]">
          <CalendarIcon className="h-4 w-4 text-[#0066FF] shrink-0" aria-hidden="true" />
          <span>Select Visit Date in {cityName}:</span>
          <span className="font-mono text-[#FF5A1F]">
            {formatReadableDate(selectedDate)}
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
              className={`flex min-w-[74px] cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors ${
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
          className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
            calendarOpen
              ? 'border-[#FF5A1F] bg-[#FF5A1F] text-white shadow-sm'
              : 'border-[#0F2B6B]/25 bg-blue-50/70 text-[#0F2B6B] hover:border-[#0066FF] hover:bg-blue-50'
          }`}
        >
          <CalendarIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{calendarOpen ? 'Hide Calendar' : 'Full Calendar'}</span>
        </button>
      </div>

      {calendarOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 flex justify-start sm:right-auto">
          <MonthCalendarGrid
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onClose={() => setCalendarOpen(false)}
          />
        </div>
      )}
    </div>
  );
};
