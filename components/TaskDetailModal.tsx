import {
    NOTIFICATION_LABELS,
    NotificationTiming,
    Priority,
    PRIORITY_COLORS,
    Task,
} from '@/types/task';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    LayoutAnimation,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    useColorScheme,
    View,
} from 'react-native';

interface TaskDetailModalProps {
    visible: boolean;
    task: Task | null; // null = create mode
    onClose: () => void;
    onSave: (task: Task) => void;
    onDelete?: (id: string) => void;
    onToggleComplete?: (id: string) => void;
    onArchive?: (id: string) => void;
    onUnarchive?: (id: string) => void;
}

const PRIORITIES: { value: Priority; label: string; icon: string }[] = [
    { value: 'high', label: 'High', icon: 'flame' },
    { value: 'medium', label: 'Medium', icon: 'alert-circle' },
    { value: 'low', label: 'Low', icon: 'leaf' },
];

const NOTIFICATION_OPTIONS: NotificationTiming[] = [
    'at_due',
    'fifteen_min_before',
    'thirty_min_before',
    'one_hour_before',
    'two_hours_before',
    'one_day_before',
    'custom',
];

const MIN_DESCRIPTION_HEIGHT = 80;

export default function TaskDetailModal({
    visible,
    task,
    onClose,
    onSave,
    onDelete,
    onToggleComplete,
    onArchive,
    onUnarchive,
}: TaskDetailModalProps) {
    const isDark = useColorScheme() === 'dark';
    const isEditMode = !!task;

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [descriptionHeight, setDescriptionHeight] = useState(MIN_DESCRIPTION_HEIGHT);
    const [priority, setPriority] = useState<Priority>('medium');
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const [isLongTerm, setIsLongTerm] = useState(false);
    const [notificationTimings, setNotificationTimings] = useState<NotificationTiming[]>([]);
    const [customNotificationDate, setCustomNotificationDate] =
        useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [showCustomNotifPicker, setShowCustomNotifPicker] = useState(false);
    const [showCustomNotifTimePicker, setShowCustomNotifTimePicker] =
        useState(false);
    const [showNotificationOptions, setShowNotificationOptions] = useState(false);

    // Reset form when modal opens
    useEffect(() => {
        if (visible) {
            if (task) {
                setTitle(task.title);
                setDescription(task.description);
                setPriority(task.priority);
                setDueDate(task.dueDate ? new Date(task.dueDate) : null);
                setIsLongTerm(task.isLongTerm);
                setNotificationTimings(task.notificationTimings || []);
                setCustomNotificationDate(
                    task.customNotificationDate
                        ? new Date(task.customNotificationDate)
                        : null
                );
            } else {
                setTitle('');
                setDescription('');
                setPriority('medium');
                setDueDate(null);
                setIsLongTerm(false);
                setNotificationTimings([]);
                setCustomNotificationDate(null);
            }
            setDescriptionHeight(MIN_DESCRIPTION_HEIGHT);

            setShowDatePicker(false);
            setShowTimePicker(false);
            setShowCustomNotifPicker(false);
            setShowCustomNotifTimePicker(false);
            setShowNotificationOptions(false);
        }
    }, [visible, task]);

    const toggleNotificationTiming = (timing: NotificationTiming) => {
        setNotificationTimings((prev) => {
            if (prev.includes(timing)) {
                return prev.filter((t) => t !== timing);
            }
            return [...prev, timing];
        });
    };

    const getNotificationSummary = (): string => {
        if (notificationTimings.length === 0) {
            return 'No notification';
        }
        if (notificationTimings.length === 1) {
            return NOTIFICATION_LABELS[notificationTimings[0]];
        }
        return `${notificationTimings.length} reminders`;
    };

    const handleSave = () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Please enter a task title');
            return;
        }

        const savedTask: Task = {
            id: task?.id || '',
            title: title.trim(),
            description: description.trim(),
            priority,
            dueDate: dueDate ? dueDate.toISOString() : null,
            isLongTerm,
            notificationTimings,
            customNotificationDate: customNotificationDate
                ? customNotificationDate.toISOString()
                : null,
            notificationIds: task?.notificationIds || [],
            isCompleted: task?.isCompleted || false,
            isArchived: task?.isArchived || false,
            order: task?.order || 0,
            createdAt: task?.createdAt || new Date().toISOString(),
            completedAt: task?.completedAt || null,
        };

        onSave(savedTask);
        onClose();
    };

    const handleDelete = () => {
        if (task && onDelete) {
            Alert.alert(
                'Delete Task',
                'Are you sure you want to delete this task?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => {
                            onDelete(task.id);
                            onClose();
                        },
                    },
                ]
            );
        }
    };

    const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        if (event.type === 'set' && selectedDate) {
            const newDate = new Date(selectedDate);
            if (dueDate) {
                newDate.setHours(dueDate.getHours(), dueDate.getMinutes());
            }
            setDueDate(newDate);
            if (Platform.OS === 'android') {
                setShowTimePicker(true);
            }
        }
    };

    const onTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowTimePicker(false);
        }
        if (event.type === 'set' && selectedDate && dueDate) {
            const newDate = new Date(dueDate);
            newDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
            setDueDate(newDate);
        }
    };

    const onCustomNotifDateChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date
    ) => {
        if (Platform.OS === 'android') {
            setShowCustomNotifPicker(false);
        }
        if (event.type === 'set' && selectedDate) {
            const newDate = new Date(selectedDate);
            if (customNotificationDate) {
                newDate.setHours(
                    customNotificationDate.getHours(),
                    customNotificationDate.getMinutes()
                );
            }
            setCustomNotificationDate(newDate);
            if (Platform.OS === 'android') {
                setShowCustomNotifTimePicker(true);
            }
        }
    };

    const onCustomNotifTimeChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date
    ) => {
        if (Platform.OS === 'android') {
            setShowCustomNotifTimePicker(false);
        }
        if (event.type === 'set' && selectedDate && customNotificationDate) {
            const newDate = new Date(customNotificationDate);
            newDate.setHours(selectedDate.getHours(), selectedDate.getMinutes());
            setCustomNotificationDate(newDate);
        }
    };


    const bg = isDark ? '#0F172A' : '#F8FAFC';
    const surfaceBg = isDark ? '#1E293B' : '#FFFFFF';
    const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
    const textSecondary = isDark ? '#94A3B8' : '#64748B';
    const border = isDark ? '#334155' : '#E2E8F0';

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, backgroundColor: bg }}
            >
                {/* Header */}
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingHorizontal: 20,
                        paddingTop: 40,
                        paddingBottom: 12,
                        borderBottomWidth: 1,
                        borderBottomColor: border,
                    }}
                >
                    <TouchableOpacity onPress={onClose}>
                        <Text style={{ fontSize: 16, color: '#6366F1' }}>Cancel</Text>
                    </TouchableOpacity>
                    <Text
                        style={{
                            fontSize: 17,
                            fontWeight: '600',
                            color: textPrimary,
                        }}
                    >
                        {isEditMode ? 'Edit Task' : 'New Task'}
                    </Text>
                    <TouchableOpacity onPress={handleSave}>
                        <Text style={{ fontSize: 16, fontWeight: '600', color: '#6366F1' }}>
                            Save
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 20 }}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Title */}
                    <View style={{ marginBottom: 20 }}>
                        <Text
                            style={{
                                fontSize: 13,
                                fontWeight: '600',
                                color: textSecondary,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                marginBottom: 8,
                            }}
                        >
                            Title
                        </Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="What needs to be done?"
                            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
                            style={{
                                backgroundColor: surfaceBg,
                                borderRadius: 10,
                                paddingHorizontal: 14,
                                paddingVertical: 12,
                                fontSize: 16,
                                color: textPrimary,
                                borderWidth: 1,
                                borderColor: border,
                            }}
                        />
                    </View>

                    {/* Description — auto-resize */}
                    <View style={{ marginBottom: 20 }}>
                        <Text
                            style={{
                                fontSize: 13,
                                fontWeight: '600',
                                color: textSecondary,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                marginBottom: 8,
                            }}
                        >
                            Description
                        </Text>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Add details..."
                            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
                            multiline
                            scrollEnabled={false}
                            textAlignVertical="top"
                            onContentSizeChange={(e) => {
                                const h = e.nativeEvent.contentSize.height;
                                const newH = Math.max(MIN_DESCRIPTION_HEIGHT, Math.ceil(h) + 24);
                                if (newH !== descriptionHeight) {
                                    LayoutAnimation.configureNext(
                                        LayoutAnimation.create(150, 'easeInEaseOut', 'opacity')
                                    );
                                    setDescriptionHeight(newH);
                                }
                            }}
                            style={{
                                backgroundColor: surfaceBg,
                                borderRadius: 10,
                                paddingHorizontal: 14,
                                paddingTop: 12,
                                paddingBottom: 12,
                                fontSize: 15,
                                color: textPrimary,
                                height: descriptionHeight,
                                borderWidth: 1,
                                borderColor: border,
                            }}
                        />
                    </View>

                    {/* Priority */}
                    <View style={{ marginBottom: 20 }}>
                        <Text
                            style={{
                                fontSize: 13,
                                fontWeight: '600',
                                color: textSecondary,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                marginBottom: 8,
                            }}
                        >
                            Priority
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            {PRIORITIES.map((p) => {
                                const selected = priority === p.value;
                                const pColors = PRIORITY_COLORS[p.value];
                                return (
                                    <TouchableOpacity
                                        key={p.value}
                                        onPress={() => setPriority(p.value)}
                                        style={{
                                            flex: 1,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            paddingVertical: 12,
                                            borderRadius: 10,
                                            backgroundColor: selected
                                                ? isDark
                                                    ? pColors.darkBg
                                                    : pColors.bg
                                                : surfaceBg,
                                            borderWidth: selected ? 2 : 1,
                                            borderColor: selected ? pColors.accent : border,
                                        }}
                                    >
                                        <Ionicons
                                            name={p.icon as any}
                                            size={16}
                                            color={selected ? pColors.accent : textSecondary}
                                            style={{ marginRight: 6 }}
                                        />
                                        <Text
                                            style={{
                                                fontSize: 14,
                                                fontWeight: selected ? '600' : '400',
                                                color: selected
                                                    ? isDark
                                                        ? pColors.darkText
                                                        : pColors.text
                                                    : textSecondary,
                                            }}
                                        >
                                            {p.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Due Date */}
                    <View style={{ marginBottom: 20 }}>
                        <Text
                            style={{
                                fontSize: 13,
                                fontWeight: '600',
                                color: textSecondary,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                                marginBottom: 8,
                            }}
                        >
                            Due Date & Time
                        </Text>

                        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (!dueDate) setDueDate(new Date());
                                    setShowDatePicker(true);
                                }}
                                style={{
                                    flex: 1,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: surfaceBg,
                                    borderRadius: 10,
                                    paddingHorizontal: 14,
                                    paddingVertical: 12,
                                    borderWidth: 1,
                                    borderColor: border,
                                }}
                            >
                                <Ionicons
                                    name="calendar-outline"
                                    size={18}
                                    color="#6366F1"
                                    style={{ marginRight: 8 }}
                                />
                                <Text style={{ fontSize: 14, color: textPrimary }}>
                                    {dueDate
                                        ? dueDate.toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })
                                        : 'Set date'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => {
                                    if (!dueDate) setDueDate(new Date());
                                    setShowTimePicker(true);
                                }}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: surfaceBg,
                                    borderRadius: 10,
                                    paddingHorizontal: 14,
                                    paddingVertical: 12,
                                    borderWidth: 1,
                                    borderColor: border,
                                }}
                            >
                                <Ionicons
                                    name="time-outline"
                                    size={18}
                                    color="#6366F1"
                                    style={{ marginRight: 8 }}
                                />
                                <Text style={{ fontSize: 14, color: textPrimary }}>
                                    {dueDate
                                        ? dueDate.toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })
                                        : 'Set time'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {dueDate && (
                            <TouchableOpacity
                                onPress={() => {
                                    setDueDate(null);
                                    setNotificationTimings([]);
                                }}
                                style={{
                                    alignSelf: 'flex-start',
                                    paddingVertical: 4,
                                    paddingHorizontal: 8,
                                }}
                            >
                                <Text style={{ fontSize: 13, color: '#EF4444' }}>
                                    Clear date
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Long-term toggle */}
                        <TouchableOpacity
                            onPress={() => setIsLongTerm(!isLongTerm)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginTop: 8,
                                paddingVertical: 8,
                            }}
                        >
                            <View
                                style={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: 4,
                                    borderWidth: 2,
                                    borderColor: isLongTerm ? '#6366F1' : border,
                                    backgroundColor: isLongTerm ? '#6366F1' : 'transparent',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: 10,
                                }}
                            >
                                {isLongTerm && (
                                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                                )}
                            </View>
                            <Text style={{ fontSize: 14, color: textPrimary }}>
                                Long-term task (no specific deadline)
                            </Text>
                        </TouchableOpacity>

                        {showDatePicker && (
                            <DateTimePicker
                                value={dueDate || new Date()}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={onDateChange}
                                minimumDate={new Date()}
                            />
                        )}

                        {showTimePicker && (
                            <DateTimePicker
                                value={dueDate || new Date()}
                                mode="time"
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={onTimeChange}
                            />
                        )}
                    </View>

                    {/* Notifications — multi-select checkboxes */}
                    {dueDate && !isLongTerm && (
                        <View style={{ marginBottom: 20 }}>
                            <Text
                                style={{
                                    fontSize: 13,
                                    fontWeight: '600',
                                    color: textSecondary,
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.5,
                                    marginBottom: 8,
                                }}
                            >
                                Notifications
                            </Text>

                            <TouchableOpacity
                                onPress={() =>
                                    setShowNotificationOptions(!showNotificationOptions)
                                }
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    backgroundColor: surfaceBg,
                                    borderRadius: 10,
                                    paddingHorizontal: 14,
                                    paddingVertical: 12,
                                    borderWidth: 1,
                                    borderColor: border,
                                }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Ionicons
                                        name="notifications-outline"
                                        size={18}
                                        color="#6366F1"
                                        style={{ marginRight: 8 }}
                                    />
                                    <Text style={{ fontSize: 14, color: textPrimary }}>
                                        {getNotificationSummary()}
                                    </Text>
                                </View>
                                <Ionicons
                                    name={
                                        showNotificationOptions ? 'chevron-up' : 'chevron-down'
                                    }
                                    size={18}
                                    color={textSecondary}
                                />
                            </TouchableOpacity>

                            {showNotificationOptions && (
                                <View
                                    style={{
                                        backgroundColor: surfaceBg,
                                        borderRadius: 10,
                                        marginTop: 8,
                                        borderWidth: 1,
                                        borderColor: border,
                                        overflow: 'hidden',
                                    }}
                                >
                                    {NOTIFICATION_OPTIONS.map((option, index) => {
                                        const isSelected = notificationTimings.includes(option);
                                        return (
                                            <TouchableOpacity
                                                key={option}
                                                onPress={() => toggleNotificationTiming(option)}
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    paddingHorizontal: 14,
                                                    paddingVertical: 12,
                                                    borderTopWidth: index > 0 ? 1 : 0,
                                                    borderTopColor: border,
                                                    backgroundColor: isSelected
                                                        ? isDark
                                                            ? 'rgba(99,102,241,0.15)'
                                                            : 'rgba(99,102,241,0.08)'
                                                        : 'transparent',
                                                }}
                                            >
                                                <Text
                                                    style={{
                                                        fontSize: 14,
                                                        color: isSelected ? '#6366F1' : textPrimary,
                                                        fontWeight: isSelected ? '600' : '400',
                                                    }}
                                                >
                                                    {NOTIFICATION_LABELS[option]}
                                                </Text>
                                                <View
                                                    style={{
                                                        width: 22,
                                                        height: 22,
                                                        borderRadius: 4,
                                                        borderWidth: 2,
                                                        borderColor: isSelected ? '#6366F1' : border,
                                                        backgroundColor: isSelected ? '#6366F1' : 'transparent',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    {isSelected && (
                                                        <Ionicons
                                                            name="checkmark"
                                                            size={14}
                                                            color="#FFFFFF"
                                                        />
                                                    )}
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            )}

                            {/* Custom notification date picker */}
                            {notificationTimings.includes('custom') && (
                                <View style={{ marginTop: 10 }}>
                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TouchableOpacity
                                            onPress={() => {
                                                if (!customNotificationDate)
                                                    setCustomNotificationDate(new Date());
                                                setShowCustomNotifPicker(true);
                                            }}
                                            style={{
                                                flex: 1,
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: surfaceBg,
                                                borderRadius: 10,
                                                paddingHorizontal: 14,
                                                paddingVertical: 12,
                                                borderWidth: 1,
                                                borderColor: border,
                                            }}
                                        >
                                            <Ionicons
                                                name="calendar-outline"
                                                size={16}
                                                color="#F59E0B"
                                                style={{ marginRight: 8 }}
                                            />
                                            <Text style={{ fontSize: 13, color: textPrimary }}>
                                                {customNotificationDate
                                                    ? customNotificationDate.toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                    })
                                                    : 'Notif. date'}
                                            </Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => {
                                                if (!customNotificationDate)
                                                    setCustomNotificationDate(new Date());
                                                setShowCustomNotifTimePicker(true);
                                            }}
                                            style={{
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                backgroundColor: surfaceBg,
                                                borderRadius: 10,
                                                paddingHorizontal: 14,
                                                paddingVertical: 12,
                                                borderWidth: 1,
                                                borderColor: border,
                                            }}
                                        >
                                            <Ionicons
                                                name="time-outline"
                                                size={16}
                                                color="#F59E0B"
                                                style={{ marginRight: 8 }}
                                            />
                                            <Text style={{ fontSize: 13, color: textPrimary }}>
                                                {customNotificationDate
                                                    ? customNotificationDate.toLocaleTimeString('en-US', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })
                                                    : 'Notif. time'}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>

                                    {showCustomNotifPicker && (
                                        <DateTimePicker
                                            value={customNotificationDate || new Date()}
                                            mode="date"
                                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                            onChange={onCustomNotifDateChange}
                                        />
                                    )}
                                    {showCustomNotifTimePicker && (
                                        <DateTimePicker
                                            value={customNotificationDate || new Date()}
                                            mode="time"
                                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                            onChange={onCustomNotifTimeChange}
                                        />
                                    )}
                                </View>
                            )}
                        </View>
                    )}

                    {/* Action buttons (edit mode only) */}
                    {isEditMode && (
                        <View style={{ marginTop: 10, gap: 10 }}>
                            {/* Complete button */}
                            {onToggleComplete && (
                                <TouchableOpacity
                                    onPress={() => {
                                        onToggleComplete(task!.id);
                                        onClose();
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: task!.isCompleted
                                            ? isDark
                                                ? '#1A2744'
                                                : '#DBEAFE'
                                            : isDark
                                                ? '#14532D'
                                                : '#DCFCE7',
                                        borderRadius: 10,
                                        paddingVertical: 14,
                                        gap: 8,
                                    }}
                                >
                                    <Ionicons
                                        name={
                                            task!.isCompleted
                                                ? 'arrow-undo-outline'
                                                : 'checkmark-circle-outline'
                                        }
                                        size={20}
                                        color={task!.isCompleted ? '#3B82F6' : '#16A34A'}
                                    />
                                    <Text
                                        style={{
                                            fontSize: 15,
                                            fontWeight: '600',
                                            color: task!.isCompleted ? '#3B82F6' : '#16A34A',
                                        }}
                                    >
                                        {task!.isCompleted
                                            ? 'Mark as Incomplete'
                                            : 'Mark as Complete'}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Archive button */}
                            {!task!.isArchived && onArchive && (
                                <TouchableOpacity
                                    onPress={() => {
                                        onArchive(task!.id);
                                        onClose();
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                                        borderRadius: 10,
                                        paddingVertical: 14,
                                        gap: 8,
                                    }}
                                >
                                    <Ionicons
                                        name="archive-outline"
                                        size={20}
                                        color="#6366F1"
                                    />
                                    <Text
                                        style={{
                                            fontSize: 15,
                                            fontWeight: '600',
                                            color: '#6366F1',
                                        }}
                                    >
                                        Archive
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Unarchive button */}
                            {task!.isArchived && onUnarchive && (
                                <TouchableOpacity
                                    onPress={() => {
                                        onUnarchive(task!.id);
                                        onClose();
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                                        borderRadius: 10,
                                        paddingVertical: 14,
                                        gap: 8,
                                    }}
                                >
                                    <Ionicons
                                        name="arrow-undo-outline"
                                        size={20}
                                        color="#6366F1"
                                    />
                                    <Text
                                        style={{
                                            fontSize: 15,
                                            fontWeight: '600',
                                            color: '#6366F1',
                                        }}
                                    >
                                        Unarchive
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Delete button */}
                            {onDelete && (
                                <TouchableOpacity
                                    onPress={handleDelete}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: isDark
                                            ? 'rgba(239,68,68,0.15)'
                                            : '#FEE2E2',
                                        borderRadius: 10,
                                        paddingVertical: 14,
                                        gap: 8,
                                    }}
                                >
                                    <Ionicons
                                        name="trash-outline"
                                        size={20}
                                        color="#EF4444"
                                    />
                                    <Text
                                        style={{
                                            fontSize: 15,
                                            fontWeight: '600',
                                            color: '#EF4444',
                                        }}
                                    >
                                        Delete Task
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}

                    {/* Bottom padding */}
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
}
