import { PRIORITY_COLORS, Task } from '@/types/task';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useRef } from 'react';
import {
    Animated,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

interface TaskCardProps {
    task: Task;
    onPress: (task: Task) => void;
    onToggleComplete: (id: string) => void;
    onArchive?: (id: string) => void;
    drag?: () => void;
    isActive?: boolean;
}

export default function TaskCard({
    task,
    onPress,
    onToggleComplete,
    onArchive,
    drag,
    isActive,
}: TaskCardProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const colors = PRIORITY_COLORS[task.priority];
    const swipeableRef = useRef<Swipeable>(null);

    const cardBg = task.isCompleted
        ? isDark
            ? '#374151'
            : '#F3F4F6'
        : isDark
            ? colors.darkBg
            : colors.bg;

    const textColor = task.isCompleted
        ? isDark
            ? '#9CA3AF'
            : '#6B7280'
        : isDark
            ? colors.darkText
            : colors.text;

    const accentColor = task.isCompleted ? '#9CA3AF' : colors.accent;

    const formatDueDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = date.getTime() - now.getTime();
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

        if (days < 0) return 'Overdue';
        if (days === 0) return 'Today';
        if (days === 1) return 'Tomorrow';
        if (days < 7) return `${days} days`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const handleSwipeComplete = useCallback(() => {
        swipeableRef.current?.close();
        onToggleComplete(task.id);
    }, [task.id, onToggleComplete]);

    const handleSwipeArchive = useCallback(() => {
        swipeableRef.current?.close();
        if (onArchive) {
            onArchive(task.id);
        }
    }, [task.id, onArchive]);

    // Render right action (swipe left -> archive)
    const renderRightActions = useCallback(
        (progress: Animated.AnimatedInterpolation<number>) => {
            const scale = progress.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.3, 0.8, 1],
                extrapolate: 'clamp',
            });

            const opacity = progress.interpolate({
                inputRange: [0, 0.3, 1],
                outputRange: [0, 0.6, 1],
                extrapolate: 'clamp',
            });

            return (
                <View
                    style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: 80,
                        marginHorizontal: 18,
                        marginVertical: 7,
                        borderRadius: 10,
                        backgroundColor: task.isArchived
                            ? '#6366F1'
                            : '#F59E0B',
                    }}
                >
                    <Animated.View
                        style={{
                            transform: [{ scale }],
                            opacity,
                            alignItems: 'center',
                        }}
                    >
                        <Ionicons
                            name={task.isArchived ? 'arrow-undo' : 'archive'}
                            size={24}
                            color="#FFFFFF"
                        />
                        <Text
                            style={{
                                color: '#FFFFFF',
                                fontSize: 12,
                                fontWeight: '700',
                                marginTop: 4,
                            }}
                        >
                            {task.isArchived ? 'Restore' : 'Archive'}
                        </Text>
                    </Animated.View>
                </View>
            );
        },
        [task.isArchived]
    );

    // Render left action (swipe right -> complete/uncomplete)
    const renderLeftActions = useCallback(
        (progress: Animated.AnimatedInterpolation<number>) => {
            const scale = progress.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.3, 0.8, 1],
                extrapolate: 'clamp',
            });

            const opacity = progress.interpolate({
                inputRange: [0, 0.3, 1],
                outputRange: [0, 0.6, 1],
                extrapolate: 'clamp',
            });

            return (
                <View
                    style={{
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: 80,
                        marginHorizontal: 18,
                        marginVertical: 7,
                        borderRadius: 10,
                        backgroundColor: task.isCompleted
                            ? '#3B82F6'
                            : '#16A34A',
                    }}
                >
                    <Animated.View
                        style={{
                            transform: [{ scale }],
                            opacity,
                            alignItems: 'center',
                        }}
                    >
                        <Ionicons
                            name={task.isCompleted
                                ? 'arrow-undo'
                                : 'checkmark-circle'
                            }
                            size={24}
                            color="#FFFFFF"
                        />
                        <Text
                            style={{
                                color: '#FFFFFF',
                                fontSize: 12,
                                fontWeight: '700',
                                marginTop: 4,
                            }}
                        >
                            {task.isCompleted ? 'Undo' : 'Done'}
                        </Text>
                    </Animated.View>
                </View>
            );
        },
        [task.isCompleted]
    );

    return (
        <Swipeable
            ref={swipeableRef}
            renderLeftActions={renderLeftActions}
            renderRightActions={onArchive ? renderRightActions : undefined}
            leftThreshold={60}
            rightThreshold={60}
            overshootLeft={false}
            overshootRight={false}
            friction={2}
            onSwipeableOpen={(direction) => {
                if (direction === 'left') {
                    handleSwipeComplete();
                } else if (direction === 'right') {
                    handleSwipeArchive();
                }
            }}
        >
            <TouchableOpacity
                onPress={() => onPress(task)}
                onLongPress={drag}
                activeOpacity={0.7}
                disabled={isActive}
                style={{
                    backgroundColor: cardBg,
                    borderLeftWidth: 4,
                    borderLeftColor: accentColor,
                    borderRadius: 12,
                    padding: 16,
                    marginHorizontal: 16,
                    marginVertical: 5,
                    opacity: isActive ? 0.95 : 1,
                    transform: isActive ? [{ scale: 1.03 }] : [{ scale: 1 }],
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: isActive ? 8 : 2 },
                    shadowOpacity: isActive ? 0.25 : 0.1,
                    shadowRadius: isActive ? 12 : 4,
                    elevation: isActive ? 8 : 2,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {/* Content */}
                    <View style={{ flex: 1 }}>
                        <Text
                            numberOfLines={1}
                            style={{
                                fontSize: 16,
                                fontWeight: '600',
                                color: textColor,
                                textDecorationLine: task.isCompleted ? 'line-through' : 'none',
                            }}
                        >
                            {task.title}
                        </Text>

                        {task.description ? (
                            <Text
                                numberOfLines={1}
                                style={{
                                    fontSize: 13,
                                    color: task.isCompleted
                                        ? isDark
                                            ? '#6B7280'
                                            : '#9CA3AF'
                                        : isDark
                                            ? '#94A3B8'
                                            : '#64748B',
                                    marginTop: 2,
                                }}
                            >
                                {task.description}
                            </Text>
                        ) : null}
                    </View>

                    {/* Right side info */}
                    <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                        {task.dueDate && !task.isCompleted && (
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: isDark
                                        ? 'rgba(255,255,255,0.1)'
                                        : 'rgba(0,0,0,0.05)',
                                    paddingHorizontal: 8,
                                    paddingVertical: 3,
                                    borderRadius: 10,
                                }}
                            >
                                <Ionicons
                                    name={task.isLongTerm ? 'calendar-outline' : 'time-outline'}
                                    size={12}
                                    color={accentColor}
                                    style={{ marginRight: 4 }}
                                />
                                <Text
                                    style={{
                                        fontSize: 11,
                                        fontWeight: '500',
                                        color: textColor,
                                    }}
                                >
                                    {task.isLongTerm ? 'Long-term' : formatDueDate(task.dueDate)}
                                </Text>
                            </View>
                        )}

                        {/* Drag handle */}
                        {drag && (
                            <Ionicons
                                name="reorder-three"
                                size={20}
                                color={isDark ? '#64748B' : '#94A3B8'}
                                style={{ marginTop: 4 }}
                            />
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        </Swipeable>
    );
}
