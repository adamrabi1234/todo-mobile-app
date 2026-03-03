import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity, useColorScheme } from 'react-native';

interface FloatingAddButtonProps {
    onPress: () => void;
}

export default function FloatingAddButton({ onPress }: FloatingAddButtonProps) {
    const isDark = useColorScheme() === 'dark';

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.85}
            style={{
                position: 'absolute',
                bottom: 24,
                right: 24,
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#6366F1',
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#6366F1',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 8,
                elevation: 6,
            }}
        >
            <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
    );
}
