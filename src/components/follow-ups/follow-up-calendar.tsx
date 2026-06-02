'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { formatLabel } from '@/lib/utils';
import type { FollowUp } from '@/types/followUp.types';

interface FollowUpCalendarProps {
  followUps: FollowUp[];
  month: Date;
  onSelect?: (followUp: FollowUp) => void;
}

export function FollowUpCalendar({ followUps, month, onSelect }: FollowUpCalendarProps) {
  const { days, startPad } = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(year, m, 1);
    const last = new Date(year, m + 1, 0);
    const startPad = first.getDay();
    const days: Date[] = [];
    for (let d = 1; d <= last.getDate(); d++) {
      days.push(new Date(year, m, d));
    }
    return { days, startPad };
  }, [month]);

  const byDate = useMemo(() => {
    const map = new Map<string, FollowUp[]>();
    for (const fu of followUps) {
      const key = fu.followUpDate.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(fu);
    }
    return map;
  }, [followUps]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} className="min-h-[72px]" />
        ))}
        {days.map((day) => {
          const key = day.toISOString().slice(0, 10);
          const items = byDate.get(key) ?? [];
          const isToday = key === new Date().toISOString().slice(0, 10);
          return (
            <div
              key={key}
              className={cn(
                'min-h-[72px] rounded-md border p-1 text-xs',
                isToday && 'border-primary bg-primary/5'
              )}
            >
              <div className="font-medium text-muted-foreground mb-1">{day.getDate()}</div>
              <div className="space-y-0.5">
                {items.slice(0, 2).map((fu) => (
                  <button
                    key={fu.id}
                    type="button"
                    onClick={() => onSelect?.(fu)}
                    className="w-full truncate rounded bg-primary/10 px-1 py-0.5 text-left text-[10px] hover:bg-primary/20"
                  >
                    {formatLabel(fu.followUpType)}
                  </button>
                ))}
                {items.length > 2 && (
                  <span className="text-[10px] text-muted-foreground">+{items.length - 2}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
