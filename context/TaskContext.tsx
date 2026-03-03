import { NotificationTiming, Priority, Task } from '@/types/task';
import {
    cancelTaskNotifications,
    scheduleTaskNotifications,
} from '@/utils/notifications';
import { loadTasks, saveTasks } from '@/utils/storage';
import { randomUUID } from 'expo-crypto';
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useReducer,
} from 'react';

// --- State ---
interface TaskState {
    tasks: Task[];
    isLoading: boolean;
}

// --- Actions ---
type TaskAction =
    | { type: 'SET_TASKS'; payload: Task[] }
    | { type: 'ADD_TASK'; payload: Task }
    | { type: 'UPDATE_TASK'; payload: Task }
    | { type: 'DELETE_TASK'; payload: string }
    | { type: 'REORDER_TASKS'; payload: Task[] }
    | { type: 'TOGGLE_COMPLETE'; payload: string }
    | { type: 'ARCHIVE_TASK'; payload: string }
    | { type: 'UNARCHIVE_TASK'; payload: string }
    | { type: 'SET_LOADING'; payload: boolean };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
    switch (action.type) {
        case 'SET_TASKS':
            return { ...state, tasks: action.payload, isLoading: false };

        case 'ADD_TASK': {
            // Insert new task at the correct position based on priority.
            // High → top, Medium → after highs, Low → bottom.
            const priorityWeight: Record<string, number> = {
                high: 0,
                medium: 1,
                low: 2,
            };
            const active = state.tasks
                .filter((t) => !t.isArchived)
                .sort((a, b) => a.order - b.order);

            const newPW = priorityWeight[action.payload.priority] ?? 2;

            // Find the index of the first task whose priority is lower (higher number)
            let insertIndex = active.length;
            for (let i = 0; i < active.length; i++) {
                const taskPW = priorityWeight[active[i].priority] ?? 2;
                if (taskPW > newPW) {
                    insertIndex = i;
                    break;
                }
            }

            // The order value for the new task sits between the tasks above & below
            const orderBefore = insertIndex > 0 ? active[insertIndex - 1].order : -1;
            const orderAfter = insertIndex < active.length ? active[insertIndex].order : orderBefore + 2;
            const newOrder = (orderBefore + orderAfter) / 2;

            const task = { ...action.payload, order: newOrder };
            return { ...state, tasks: [...state.tasks, task] };
        }

        case 'UPDATE_TASK': {
            const updated = state.tasks.map((t) =>
                t.id === action.payload.id ? action.payload : t
            );
            return { ...state, tasks: updated };
        }

        case 'DELETE_TASK': {
            const filtered = state.tasks.filter((t) => t.id !== action.payload);
            return { ...state, tasks: filtered };
        }

        case 'REORDER_TASKS':
            return { ...state, tasks: action.payload };

        case 'TOGGLE_COMPLETE': {
            const toggled = state.tasks.map((t) =>
                t.id === action.payload
                    ? {
                        ...t,
                        isCompleted: !t.isCompleted,
                        completedAt: !t.isCompleted ? new Date().toISOString() : null,
                    }
                    : t
            );
            return { ...state, tasks: toggled };
        }

        case 'ARCHIVE_TASK': {
            const archived = state.tasks.map((t) =>
                t.id === action.payload ? { ...t, isArchived: true } : t
            );
            return { ...state, tasks: archived };
        }

        case 'UNARCHIVE_TASK': {
            const unarchived = state.tasks.map((t) =>
                t.id === action.payload ? { ...t, isArchived: false } : t
            );
            return { ...state, tasks: unarchived };
        }

        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };

        default:
            return state;
    }
}

// --- Context ---
interface TaskContextType {
    tasks: Task[];
    isLoading: boolean;
    activeTasks: Task[];
    archivedTasks: Task[];
    addTask: (
        title: string,
        description?: string,
        priority?: Priority,
        dueDate?: string | null,
        isLongTerm?: boolean,
        notificationTimings?: NotificationTiming[],
        customNotificationDate?: string | null
    ) => Promise<void>;
    updateTask: (task: Task) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    reorderTasks: (tasks: Task[]) => Promise<void>;
    toggleComplete: (id: string) => Promise<void>;
    archiveTask: (id: string) => Promise<void>;
    unarchiveTask: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(taskReducer, {
        tasks: [],
        isLoading: true,
    });

    // Load tasks from storage on mount
    useEffect(() => {
        (async () => {
            const loaded = await loadTasks();
            dispatch({ type: 'SET_TASKS', payload: loaded });
        })();
    }, []);

    // Save tasks whenever they change
    useEffect(() => {
        if (!state.isLoading) {
            saveTasks(state.tasks);
        }
    }, [state.tasks, state.isLoading]);

    // Sort active tasks by order only (user-controlled position)
    const activeTasks = [...state.tasks]
        .filter((t) => !t.isArchived)
        .sort((a, b) => a.order - b.order);

    const archivedTasks = state.tasks.filter((t) => t.isArchived);

    const addTask = useCallback(
        async (
            title: string,
            description = '',
            priority: Priority = 'medium',
            dueDate: string | null = null,
            isLongTerm = false,
            notificationTimings: NotificationTiming[] = [],
            customNotificationDate: string | null = null
        ) => {
            const newTask: Task = {
                id: randomUUID(),
                title,
                description,
                priority,
                dueDate,
                isLongTerm,
                notificationTimings,
                customNotificationDate,
                notificationIds: [],
                isCompleted: false,
                isArchived: false,
                order: 0,
                createdAt: new Date().toISOString(),
                completedAt: null,
            };

            if (dueDate && notificationTimings.length > 0 &&
                !notificationTimings.every((t) => t === 'none')) {
                newTask.notificationIds = await scheduleTaskNotifications(newTask);
            }

            dispatch({ type: 'ADD_TASK', payload: newTask });
        },
        []
    );

    const updateTask = useCallback(async (task: Task) => {
        const updatedTask = { ...task };
        if (task.dueDate && task.notificationTimings.length > 0 &&
            !task.notificationTimings.every((t) => t === 'none')) {
            updatedTask.notificationIds = await scheduleTaskNotifications(updatedTask);
        } else {
            await cancelTaskNotifications(task.notificationIds);
            updatedTask.notificationIds = [];
        }
        dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
    }, []);

    const deleteTask = useCallback(async (id: string) => {
        const task = state.tasks.find((t) => t.id === id);
        if (task) {
            await cancelTaskNotifications(task.notificationIds);
        }
        dispatch({ type: 'DELETE_TASK', payload: id });
    }, [state.tasks]);

    const reorderTasks = useCallback(async (tasks: Task[]) => {
        dispatch({ type: 'REORDER_TASKS', payload: tasks });
    }, []);

    const toggleComplete = useCallback(async (id: string) => {
        dispatch({ type: 'TOGGLE_COMPLETE', payload: id });
    }, []);

    const archiveTask = useCallback(async (id: string) => {
        dispatch({ type: 'ARCHIVE_TASK', payload: id });
    }, []);

    const unarchiveTask = useCallback(async (id: string) => {
        dispatch({ type: 'UNARCHIVE_TASK', payload: id });
    }, []);

    return (
        <TaskContext.Provider
            value={{
                tasks: state.tasks,
                isLoading: state.isLoading,
                activeTasks,
                archivedTasks,
                addTask,
                updateTask,
                deleteTask,
                reorderTasks,
                toggleComplete,
                archiveTask,
                unarchiveTask,
            }}
        >
            {children}
        </TaskContext.Provider>
    );
}

export function useTaskContext(): TaskContextType {
    const context = useContext(TaskContext);
    if (!context) {
        throw new Error('useTaskContext must be used within TaskProvider');
    }
    return context;
}
