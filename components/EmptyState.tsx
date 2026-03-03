import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, useColorScheme, View } from 'react-native';

interface EmptyStateProps {
    isArchived?: boolean;
}

export default function EmptyState({ isArchived = false }: EmptyStateProps) {
    const isDark = useColorScheme() === 'dark';

    return (
        <View
            style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 40,
                paddingTop: 80,
            }}
        >
            <View
                style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    backgroundColor: isDark
                        ? 'rgba(99,102,241,0.15)'
                        : 'rgba(99,102,241,0.1)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 20,
                }}
            >
                <Ionicons
                    name={isArchived ? 'archive-outline' : 'checkbox-outline'}
                    size={36}
                    color="#6366F1"
                />
            </View>
            <Text
                style={{
                    fontSize: 18,
                    fontWeight: '600',
                    color: isDark ? '#E2E8F0' : '#1E293B',
                    marginBottom: 8,
                }}
            >
                {isArchived ? 'No archived tasks' : 'No tasks yet'}
            </Text>
            <Text
                style={{
                    fontSize: 14,
                    color: isDark ? '#64748B' : '#94A3B8',
                    textAlign: 'center',
                    lineHeight: 20,
                }}
            >
                {isArchived
                    ? 'Archived tasks will appear here'
                    : 'Tap the + button to create your first task'}
            </Text>
        </View>
    );
}
