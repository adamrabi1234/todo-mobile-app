import EmptyState from '@/components/EmptyState';
import SearchBar from '@/components/SearchBar';
import TaskCard from '@/components/TaskCard';
import TaskDetailModal from '@/components/TaskDetailModal';
import { useTaskContext } from '@/context/TaskContext';
import { Task } from '@/types/task';
import React, { useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    Text,
    useColorScheme,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ArchivedTasksScreen() {
    const isDark = useColorScheme() === 'dark';
    const {
        archivedTasks,
        updateTask,
        deleteTask,
        toggleComplete,
        unarchiveTask,
    } = useTaskContext();

    const [searchQuery, setSearchQuery] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const filteredTasks = useMemo(() => {
        if (!searchQuery.trim()) return archivedTasks;
        const query = searchQuery.toLowerCase();
        return archivedTasks.filter(
            (t) =>
                t.title.toLowerCase().includes(query) ||
                t.description.toLowerCase().includes(query)
        );
    }, [archivedTasks, searchQuery]);

    const handleTaskPress = useCallback((task: Task) => {
        setSelectedTask(task);
        setModalVisible(true);
    }, []);

    const handleSave = useCallback(
        async (task: Task) => {
            await updateTask(task);
        },
        [updateTask]
    );

    const renderItem = useCallback(
        ({ item }: { item: Task }) => (
            <TaskCard
                task={item}
                onPress={handleTaskPress}
                onToggleComplete={toggleComplete}
                onArchive={unarchiveTask}
            />
        ),
        [handleTaskPress, toggleComplete, unarchiveTask]
    );

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
            }}
            edges={['top']}
        >
            {/* Header */}
            <View
                style={{
                    paddingHorizontal: 20,
                    paddingTop: 12,
                    paddingBottom: 4,
                }}
            >
                <Text
                    style={{
                        fontSize: 28,
                        fontWeight: '800',
                        color: isDark ? '#F1F5F9' : '#0F172A',
                        letterSpacing: -0.5,
                    }}
                >
                    Archived
                </Text>
                <Text
                    style={{
                        fontSize: 14,
                        color: isDark ? '#64748B' : '#94A3B8',
                        marginTop: 2,
                    }}
                >
                    {archivedTasks.length} task{archivedTasks.length !== 1 ? 's' : ''}
                </Text>
            </View>

            <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

            {filteredTasks.length === 0 ? (
                <EmptyState isArchived />
            ) : (
                <FlatList
                    data={filteredTasks}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 40 }}
                />
            )}

            <TaskDetailModal
                visible={modalVisible}
                task={selectedTask}
                onClose={() => setModalVisible(false)}
                onSave={handleSave}
                onDelete={deleteTask}
                onToggleComplete={toggleComplete}
                onUnarchive={unarchiveTask}
            />
        </SafeAreaView>
    );
}
