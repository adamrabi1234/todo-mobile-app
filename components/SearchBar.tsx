import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TextInput, useColorScheme, View } from 'react-native';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export default function SearchBar({
    value,
    onChangeText,
    placeholder = 'Search tasks...',
}: SearchBarProps) {
    const isDark = useColorScheme() === 'dark';

    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderRadius: 12,
                marginHorizontal: 16,
                marginVertical: 8,
                paddingHorizontal: 14,
                paddingVertical: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 3,
                elevation: 1,
            }}
        >
            <Ionicons
                name="search"
                size={18}
                color={isDark ? '#64748B' : '#94A3B8'}
                style={{ marginRight: 8 }}
            />
            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
                style={{
                    flex: 1,
                    fontSize: 15,
                    color: isDark ? '#E2E8F0' : '#1E293B',
                    padding: 0,
                }}
            />
            {value.length > 0 && (
                <Ionicons
                    name="close-circle"
                    size={18}
                    color={isDark ? '#64748B' : '#94A3B8'}
                    onPress={() => onChangeText('')}
                />
            )}
        </View>
    );
}
