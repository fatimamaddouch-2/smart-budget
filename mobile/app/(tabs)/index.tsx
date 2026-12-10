import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BudgetAlertBanner } from '../../src/components/BudgetAlertBanner';
import { StateView } from '../../src/components/StateView';
import { SummaryCard } from '../../src/components/SummaryCard';
import { fetchBudgetSummary } from '../../src/services/api';
import { BudgetSummary } from '../../src/types/budget';
import { formatMad } from '../../src/utils/finance';

const MONTHS = [
    { label: 'Décembre 2026', value: '2026-12' },
    { label: 'Novembre 2026', value: '2026-11' },
];

export default function HomeBudgetScreen() {
    const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
    const [summary, setSummary] = useState<BudgetSummary | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const loadSummary = useCallback(async (month: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchBudgetSummary(month);
            setSummary(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Erreur lors du chargement du budget.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSummary(selectedMonth);
    }, [loadSummary, selectedMonth]);

    useFocusEffect(
        useCallback(() => {
            loadSummary(selectedMonth);
        }, [loadSummary, selectedMonth])
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.heading}>SmartBudget — Mon budget</Text>
            <Text style={styles.subheading}>
                Suivi mensuel des revenus, dépenses et budget
            </Text>

            <View style={styles.monthRow}>
                {MONTHS.map((m) => {
                    const active = selectedMonth === m.value;
                    return (
                        <TouchableOpacity
                            key={m.value}
                            style={[styles.monthChip, active && styles.monthChipActive]}
                            onPress={() => setSelectedMonth(m.value)}
                        >
                            <Text style={[styles.monthText, active && styles.monthTextActive]}>
                                {m.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {loading ? (
                <StateView mode="loading" message="Chargement du résumé mensuel..." />
            ) : error ? (
                <StateView
                    mode="error"
                    message={error}
                    onRetry={() => loadSummary(selectedMonth)}
                />
            ) : summary ? (
                <>
                    <BudgetAlertBanner
                        budgetCents={summary.budgetCents}
                        expenseCents={summary.expenseCents}
                        remainingBudgetCents={summary.remainingBudgetCents}
                        isOverBudget={summary.isOverBudget}
                    />

                    <View style={styles.cardsGrid}>
                        <SummaryCard
                            title="Solde du mois"
                            value={formatMad(summary.balanceCents)}
                            subtitle="Revenus - Dépenses"
                            accentColor={summary.balanceCents >= 0 ? '#1E3A8A' : '#DC2626'}
                        />
                        <SummaryCard
                            title="Budget restant"
                            value={formatMad(summary.remainingBudgetCents)}
                            subtitle={`Budget : ${formatMad(summary.budgetCents)}`}
                            accentColor={summary.isOverBudget ? '#DC2626' : '#15803D'}
                        />
                        <SummaryCard
                            title="Revenus du mois"
                            value={formatMad(summary.incomeCents)}
                            accentColor="#16A34A"
                        />
                        <SummaryCard
                            title="Dépenses du mois"
                            value={formatMad(summary.expenseCents)}
                            accentColor="#D97706"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() =>
                            router.push({
                                pathname: '/form',
                                params: { month: selectedMonth },
                            } as never)
                        }
                    >
                        <Text style={styles.addButtonText}>+ Nouvelle transaction</Text>
                    </TouchableOpacity>
                </>
            ) : null}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    content: {
        padding: 16,
        paddingBottom: 32,
    },
    heading: {
        fontSize: 22,
        fontWeight: '800',
        color: '#111827',
    },
    subheading: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 14,
    },
    monthRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
    },
    monthChip: {
        flex: 1,
        paddingVertical: 9,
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
    cardsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 18,
    },
    addButton: {
        backgroundColor: '#1E3A8A',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
});