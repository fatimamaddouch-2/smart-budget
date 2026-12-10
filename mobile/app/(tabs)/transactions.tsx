import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { FilterBar } from '../../src/components/FilterBar';
import { StateView } from '../../src/components/StateView';
import { fetchTransactions } from '../../src/services/api';
import { Transaction, TransactionType } from '../../src/types/budget';
import { formatMad } from '../../src/utils/finance';

const MONTHS = [
    { label: 'Décembre 2026', value: '2026-12' },
    { label: 'Novembre 2026', value: '2026-11' },
];

export default function TransactionsScreen() {
    const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const [items, setItems] = useState<Transaction[]>([]);
    const [allMonthItems, setAllMonthItems] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [filtered, monthAll] = await Promise.all([
                fetchTransactions({
                    month: selectedMonth,
                    q: searchQuery,
                    type: selectedType,
                    category: selectedCategory,
                }),
                fetchTransactions({ month: selectedMonth }),
            ]);
            setItems(filtered);
            setAllMonthItems(monthAll);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Erreur lors du chargement des transactions.'
            );
        } finally {
            setLoading(false);
        }
    }, [selectedMonth, searchQuery, selectedType, selectedCategory]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const categories = useMemo(() => {
        const set = new Set<string>();
        for (const t of allMonthItems) {
            set.add(t.category);
        }
        return Array.from(set);
    }, [allMonthItems]);

    return (
        <View style={styles.container}>
            <View style={styles.topSection}>
                <View style={styles.monthRow}>
                    {MONTHS.map((m) => {
                        const active = selectedMonth === m.value;
                        return (
                            <TouchableOpacity
                                key={m.value}
                                style={[styles.monthChip, active && styles.monthChipActive]}
                                onPress={() => {
                                    setSelectedMonth(m.value);
                                    setSelectedCategory('all');
                                }}
                            >
                                <Text style={[styles.monthText, active && styles.monthTextActive]}>
                                    {m.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <FilterBar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedType={selectedType}
                    onTypeChange={setSelectedType}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                />

                <View style={styles.headerRow}>
                    <Text style={styles.countText}>
                        {items.length} transaction{items.length > 1 ? 's' : ''}
                    </Text>
                    <TouchableOpacity
                        style={styles.smallAddBtn}
                        onPress={() =>
                            router.push({
                                pathname: '/form',
                                params: { month: selectedMonth },
                            } as never)
                        }
                    >
                        <Text style={styles.smallAddText}>+ Ajouter</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {loading ? (
                <StateView mode="loading" message="Chargement des transactions..." />
            ) : error ? (
                <StateView mode="error" message={error} onRetry={loadData} />
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <StateView
                            mode="empty"
                            message="Aucune transaction ne correspond à votre recherche ou vos filtres."
                        />
                    }
                    renderItem={({ item }) => {
                        const isIncome = item.type === 'income';
                        return (
                            <TouchableOpacity
                                style={styles.itemCard}
                                onPress={() =>
                                    router.push({
                                        pathname: '/transaction/[id]',
                                        params: { id: item.id },
                                    } as never)
                                }
                            >
                                <View style={styles.itemLeft}>
                                    <Text style={styles.itemLabel} numberOfLines={1}>
                                        {item.label}
                                    </Text>
                                    <Text style={styles.itemMeta}>
                                        {item.category} • {item.date}
                                    </Text>
                                </View>
                                <Text
                                    style={[
                                        styles.itemAmount,
                                        isIncome ? styles.incomeText : styles.expenseText,
                                    ]}
                                >
                                    {isIncome ? '+' : '-'}
                                    {formatMad(item.amountCents)}
                                </Text>
                            </TouchableOpacity>
                        );
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    topSection: {
        paddingHorizontal: 16,
        paddingTop: 14,
    },
    monthRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 12,
    },
    monthChip: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        alignItems: 'center',
    },
    monthChipActive: {
        backgroundColor: '#1E3A8A',
        borderColor: '#1E3A8A',
    },
    monthText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    monthTextActive: {
        color: '#FFFFFF',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    countText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#4B5563',
    },
    smallAddBtn: {
        backgroundColor: '#1E3A8A',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    smallAddText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 13,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    itemCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemLeft: {
        flex: 1,
        paddingRight: 10,
    },
    itemLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 3,
    },
    itemMeta: {
        fontSize: 12,
        color: '#6B7280',
    },
    itemAmount: {
        fontSize: 15,
        fontWeight: '800',
    },
    incomeText: {
        color: '#15803D',
    },
    expenseText: {
        color: '#B91C1C',
    },
});