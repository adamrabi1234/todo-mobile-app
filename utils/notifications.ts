import { NotificationTiming, Task } from '@/types/task';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.appOwnership === 'expo';

let notifModule: typeof import('expo-notifications') | null = null;
let moduleLoaded = false;

async function getNotifications() {
    if (isExpoGo) return null;

    if (moduleLoaded) return notifModule;
    moduleLoaded = true;

    try {
        notifModule = await import('expo-notifications');
        notifModule.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: true,
                shouldShowBanner: true,
                shouldShowList: true,
            }),
        });
        return notifModule;
    } catch (error) {
        console.warn('expo-notifications not available:', error);
        return null;
    }
}

export async function requestNotificationPermissions(): Promise<boolean> {
    try {
        const notif = await getNotifications();
        if (!notif) return false;

        const { status: existingStatus } = await notif.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await notif.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            return false;
        }

        if (Platform.OS === 'android') {
            await notif.setNotificationChannelAsync('task-reminders', {
                name: 'Task Reminders',
                importance: notif.AndroidImportance.HIGH,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#3B82F6',
            });
        }

        return true;
    } catch (error) {
        console.warn('Failed to request notification permissions:', error);
        return false;
    }
}

function getNotificationDate(
    dueDate: string,
    timing: NotificationTiming,
    customDate?: string | null
): Date | null {
    if (timing === 'none') return null;

    if (timing === 'custom' && customDate) {
        return new Date(customDate);
    }

    const due = new Date(dueDate);
    const offsetMinutes: Record<string, number> = {
        at_due: 0,
        fifteen_min_before: 15,
        thirty_min_before: 30,
        one_hour_before: 60,
        two_hours_before: 120,
        one_day_before: 1440,
    };

    const offset = offsetMinutes[timing];
    if (offset === undefined) return null;

    return new Date(due.getTime() - offset * 60 * 1000);
}

/**
 * Schedule notifications for all selected timings on a task.
 * Returns all scheduled notification IDs.
 */
export async function scheduleTaskNotifications(
    task: Task
): Promise<string[]> {
    if (!task.dueDate || task.notificationTimings.length === 0) return [];

    // Cancel any existing notifications for this task
    await cancelTaskNotifications(task.notificationIds);

    const ids: string[] = [];

    for (const timing of task.notificationTimings) {
        if (timing === 'none') continue;

        const notificationDate = getNotificationDate(
            task.dueDate,
            timing,
            task.customNotificationDate
        );

        if (!notificationDate || notificationDate.getTime() <= Date.now()) continue;

        try {
            const notif = await getNotifications();
            if (!notif) return ids;

            const timingLabel = timing === 'custom'
                ? 'Custom reminder'
                : timing === 'at_due'
                    ? 'Due now'
                    : `Reminder`;

            const id = await notif.scheduleNotificationAsync({
                content: {
                    title: `📋 ${task.title}`,
                    body: task.description || timingLabel,
                    data: { taskId: task.id },
                    sound: true,
                },
                trigger: {
                    type: notif.SchedulableTriggerInputTypes.DATE,
                    date: notificationDate,
                    channelId: Platform.OS === 'android' ? 'task-reminders' : undefined,
                },
            });
            ids.push(id);
        } catch (error) {
            console.warn('Failed to schedule notification:', error);
        }
    }

    return ids;
}

export async function cancelTaskNotifications(
    notificationIds: string[]
): Promise<void> {
    const notif = await getNotifications();
    if (!notif) return;

    for (const id of notificationIds) {
        try {
            await notif.cancelScheduledNotificationAsync(id);
        } catch (error) {
            // Notification may already have been delivered
        }
    }
}
