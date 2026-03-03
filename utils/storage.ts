import { Task } from '@/types/task';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_KEY = '@todo_tasks';

export async function loadTasks(): Promise<Task[]> {
    try {
        const json = await AsyncStorage.getItem(TASKS_KEY);
        if (json) {
            return JSON.parse(json) as Task[];
        }
        return [];
    } catch (error) {
        console.error('Failed to load tasks:', error);
        return [];
    }
}

export async function saveTasks(tasks: Task[]): Promise<void> {
    try {
        const json = JSON.stringify(tasks);
        await AsyncStorage.setItem(TASKS_KEY, json);
    } catch (error) {
        console.error('Failed to save tasks:', error);
    }
}
