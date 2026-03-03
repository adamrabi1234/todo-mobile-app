export type Priority = 'high' | 'medium' | 'low';

export type NotificationTiming =
    | 'at_due'
    | 'fifteen_min_before'
    | 'thirty_min_before'
    | 'one_hour_before'
    | 'two_hours_before'
    | 'one_day_before'
    | 'custom'
    | 'none';

export interface Task {
    id: string;
    title: string;
    description: string;
    priority: Priority;
    dueDate: string | null; // ISO string
    isLongTerm: boolean;
    notificationTimings: NotificationTiming[]; // multiple notification selections
    customNotificationDate: string | null; // ISO string for custom timing
    notificationIds: string[]; // scheduled notification identifiers
    isCompleted: boolean;
    isArchived: boolean;
    order: number;
    createdAt: string;
    completedAt: string | null;
}



export const PRIORITY_COLORS = {
    high: {
        bg: '#FEE2E2',
        accent: '#EF4444',
        text: '#991B1B',
        darkBg: '#451A1A',
        darkText: '#FCA5A5',
    },
    medium: {
        bg: '#FEF3C7',
        accent: '#F59E0B',
        text: '#92400E',
        darkBg: '#452A0A',
        darkText: '#FCD34D',
    },
    low: {
        bg: '#DBEAFE',
        accent: '#3B82F6',
        text: '#1E40AF',
        darkBg: '#1A2744',
        darkText: '#93C5FD',
    },
};

export const NOTIFICATION_LABELS: Record<NotificationTiming, string> = {
    at_due: 'At due time',
    fifteen_min_before: '15 minutes before',
    thirty_min_before: '30 minutes before',
    one_hour_before: '1 hour before',
    two_hours_before: '2 hours before',
    one_day_before: '1 day before',
    custom: 'Custom time',
    none: 'No notification',
};
