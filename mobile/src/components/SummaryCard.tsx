import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SummaryCardProps {
    title: string;
    value: string;
    subtitle?: string;
    accentColor?: string;
}

export function SummaryCard({
    title,
    value,
    subtitle,
    accentColor = '#1E3A8A',
}: SummaryCardProps) {
    return (
        <View style={[styles.card, { borderLeftColor: accentColor }]}>
            <Text style={styles.title} numberOfLines={1}>
                {title}
            </Text>
            <Text style={[styles.value, { color: accentColor }]} numberOfLines={1}>
                {value}
            </Text>
            {subtitle ? (
                <Text style={styles.subtitle} numberOfLines={2}>
                    {subtitle}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        borderLeftWidth: 4,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        flex: 1,
        minWidth: '46%',
    },
    title: {
        fontSize: 12,
        color: '#6B7280',
        fontWeight: '600',
        marginBottom: 4,
    },
    value: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 2,
    },
    subtitle: {
        fontSize: 11,
        color: '#4B5563',
    },
});