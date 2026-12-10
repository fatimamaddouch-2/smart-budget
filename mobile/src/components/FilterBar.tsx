import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { TransactionType } from '../types/budget';

interface FilterBarProps {
    searchQuery: string;
    onSearchChange: (text: string) => void;
    selectedType: 'all' | TransactionType;
    onTypeChange: (type: 'all' | TransactionType) => void;
    categories: string[];
    selectedCategory: string;
    onCategoryChange: (category: string) => void;
}

const TYPE_OPTIONS: { label: string; value: 'all' | TransactionType }[] = [
    { label: 'Toutes', value: 'all' },
    { label: 'Revenus', value: 'income' },
    { label: 'Dépenses', value: 'expense' },
];

export function FilterBar({
    searchQuery,
    onSearchChange,
    selectedType,
    onTypeChange,
    categories,
    selectedCategory,
    onCategoryChange,
}: FilterBarProps) {
    const categoryOptions = ['all', ...categories];

    return (
        <View style={styles.wrapper}>
            <TextInput
                style={styles.searchInput}
                placeholder="Rechercher par libellé..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={onSearchChange}
                autoCapitalize="none"
                clearButtonMode="while-editing"
            />

            <View style={styles.typeRow}>
                {TYPE_OPTIONS.map((opt) => {
                    const active = selectedType === opt.value;
                    return (
                        <TouchableOpacity
                            key={opt.value}
                            style={[styles.typeChip, active && styles.typeChipActive]}
                            onPress={() => onTypeChange(opt.value)}
                        >
                            <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>
                                {opt.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
            >
                {categoryOptions.map((cat) => {
                    const active = selectedCategory === cat;
                    const label = cat === 'all' ? 'Catégorie : toutes' : cat;
                    return (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.categoryChip, active && styles.categoryChipActive]}
                            onPress={() => onCategoryChange(cat)}
                        >
                            <Text
                                style={[
                                    styles.categoryChipText,
                                    active && styles.categoryChipTextActive,
                                ]}
                            >
                                {label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 12,
    },
    searchInput: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#111827',
        marginBottom: 10,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 10,
    },
    typeChip: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
    },
    typeChipActive: {
        backgroundColor: '#1E3A8A',
        borderColor: '#1E3A8A',
    },
    typeChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    typeChipTextActive: {
        color: '#FFFFFF',
    },
    categoryList: {
        gap: 8,
        paddingRight: 8,
    },
    categoryChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#F9FAFB',
    },
    categoryChipActive: {
        backgroundColor: '#DBEAFE',
        borderColor: '#3B82F6',
    },
    categoryChipText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4B5563',
    },
    categoryChipTextActive: {
        color: '#1D4ED8',
    },
});