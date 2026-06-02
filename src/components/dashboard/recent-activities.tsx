'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatLabel } from '@/lib/utils';
import type { RecentActivity } from '@/types';

interface RecentActivitiesProps {
  activities?: RecentActivity[];
  isLoading?: boolean;
}

export function RecentActivities({ activities = [], isLoading }: RecentActivitiesProps) {
  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-base">Recent Activities</CardTitle>
        <CardDescription>Latest CRM actions across the system</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No recent activities</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">User</th>
                  <th className="pb-3 pr-4 font-medium">Activity</th>
                  <th className="pb-3 pr-4 font-medium">Entity</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.id} className="border-b last:border-0">
                    <td className="py-3 pr-4">
                      {activity.user.firstName} {activity.user.lastName}
                    </td>
                    <td className="py-3 pr-4 max-w-xs">
                      {activity.description}
                    </td>
                    <td className="py-3 pr-4">
                      {formatLabel(activity.entityType)}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(activity.createdAt).toLocaleString('en-AE', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
