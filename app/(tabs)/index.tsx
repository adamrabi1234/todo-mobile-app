import EmptyState from '@/components/EmptyState';
import FloatingAddButton from '@/components/FloatingAddButton';
import SearchBar from '@/components/SearchBar';
import TaskCard from '@/components/TaskCard';
import TaskDetailModal from '@/components/TaskDetailModal';
import { useTaskContext } from '@/context/TaskContext';
import { Task } from '@/types/task';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Text,
  useColorScheme,
  View,
} from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ActiveTasksScreen() {
  const isDark = useColorScheme() === 'dark';
  const {
    activeTasks,
    addTask,
    updateTask,
    deleteTask,
    reorderTasks,
    toggleComplete,
    archiveTask,
    tasks,
  } = useTaskContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return activeTasks;
    const query = searchQuery.toLowerCase();
    return activeTasks.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
    );
  }, [activeTasks, searchQuery]);

  const handleTaskPress = useCallback((task: Task) => {
    setSelectedTask(task);
    setModalVisible(true);
  }, []);

  const handleAddPress = useCallback(() => {
    setSelectedTask(null);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(
    async (task: Task) => {
      if (selectedTask) {
        await updateTask(task);
      } else {
        await addTask(
          task.title,
          task.description,
          task.priority,
          task.dueDate,
          task.isLongTerm,
          task.notificationTimings,
          task.customNotificationDate
        );
      }
    },
    [selectedTask, updateTask, addTask]
  );

  const handleDragEnd = useCallback(
    async ({ data }: { data: Task[] }) => {
      const reordered = data.map((t, index) => ({ ...t, order: index }));
      const archivedTasks = tasks.filter((t) => t.isArchived);
      await reorderTasks([...reordered, ...archivedTasks]);
    },
    [tasks, reorderTasks]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<Task>) => (
      <ScaleDecorator>
        <TaskCard
          task={item}
          onPress={handleTaskPress}
          onToggleComplete={toggleComplete}
          onArchive={archiveTask}
          drag={drag}
          isActive={isActive}
        />
      </ScaleDecorator>
    ),
    [handleTaskPress, toggleComplete, archiveTask]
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
          My Tasks
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: isDark ? '#64748B' : '#94A3B8',
            marginTop: 2,
          }}
        >
          {activeTasks.filter((t) => !t.isCompleted).length} remaining
        </Text>
      </View>

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {filteredTasks.length === 0 ? (
        <EmptyState />
      ) : (
        <DraggableFlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onDragEnd={handleDragEnd}
          containerStyle={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 100 }}
          activationDistance={10}
        />
      )}

      <FloatingAddButton onPress={handleAddPress} />

      <TaskDetailModal
        visible={modalVisible}
        task={selectedTask}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        onDelete={deleteTask}
        onToggleComplete={toggleComplete}
        onArchive={archiveTask}
      />
    </SafeAreaView>
  );
}
