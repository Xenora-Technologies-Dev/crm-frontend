'use client';

import { useQuery } from '@tanstack/react-query';
import { formatLabel } from '@/lib/utils';
import type { Activity } from '@/types/activity.types';

interface ActivityTimelineProps {
  queryKey: string[];
  queryFn: () => Promise<Activity[]>;
}

export function ActivityTimeline({ queryKey, queryFn }: ActivityTimelineProps) {
  const { data = [], isLoading } = useQuery({ queryKey, queryFn });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading timeline...</p>;
  }

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No activity yet</p>;
  }

  return (
    <div className="space-y-4">
      {data.map((activity) => (
        <div key={activity.id} className="flex gap-3 border-l-2 border-primary/30 pl-4">
          <div className="flex-1">
            <p className="text-sm font-medium">{activity.description}</p>
            <p className="text-xs text-muted-foreground">
              {activity.user.firstName} {activity.user.lastName} ·{' '}
              {formatLabel(activity.action)} ·{' '}
              {new Date(activity.createdAt).toLocaleString('en-AE')}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
