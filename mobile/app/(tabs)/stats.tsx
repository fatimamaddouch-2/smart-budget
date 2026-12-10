import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BudgetAlertBanner } from '../../src/components/BudgetAlertBanner';
import { StateView } from '../../src/components/StateView';
import { fetchBudgetSummary, updateMonthlyBudget } from '../../src/services/api';
import { BudgetSummary } from '../../src/types/budget';
import {
    centsToMadNumber,
    formatMad,
    parseMadInputToCents,
} from '../../src/utils/finance';

const MONTHS = [
    { label: 'Décembre 2026', value: '2026-12' },
    { label: 'Novembre 2026', value: '2026-11' },
];

export default function StatsScreen() {
    const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
    const [summary, setSummary] = useState<BudgetSummary | null>(null);
    const [budgetInput, setBudgetInput] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const loadStats = useCallback(async (month: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchBudgetSummary(month);
            setSummary(data);
            setBudgetInput(String(centsToMadNumber(data.budgetCents)));
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Erreur lors du chargement des statistiques.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadStats(selectedMonth);
        }, [loadStats, selectedMonth])
    );

    const handleSaveBudget = async () => {
        const parsed = parseMadInputToCents(budgetInput);
        if (parsed.error) {
            Alert.alert('Budget invalide', parsed.error);
            return;
        }

        setSaving(true);
        try {
            await updateMonthlyBudget(selectedMonth, budgetInput);
            await loadStats(selectedMonth);
            Alert.alert('Succès', 'Le budget mensuel a été mis à jour.');
        } catch (err) {
            Alert.alert(
                'Erreur',
                err instanceof Error
                    ? err.message
                    : 'Impossible de mettre à jour le budget.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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
                <StateView mode="loading" message="Chargement des statistiques..." />
            ) : error ? (
                <StateView
                    mode="error"
                    message={error}
                    onRetry={() => loadStats(selectedMonth)}
                />
            ) : summary ? (
                <>
                    <BudgetAlertBanner
                        budgetCents={summary.budgetCents}
                        expenseCents={summary.expenseCents}
                        remainingBudgetCents={summary.remainingBudgetCents}
                        isOverBudget={summary.isOverBudget}
                    />

                    <View style={styles.box}>
                        <Text style={styles.sectionTitle}>Budget mensuel (MAD)</Text>
                        <View style={styles.budgetRow}>
                            <TextInput
                                style={styles.budgetInput}
                                value={budgetInput}
                                onChangeText={setBudgetInput}
                                keyboardType="decimal-pad"
                                placeholder="Ex: 500"
                            />
                            <TouchableOpacity
                                style={[styles.saveButton, saving && styles.disabledBtn]}
                                onPress={handleSaveBudget}
                                disabled={saving}
                            >
                                <Text style={styles.saveButtonText}>
                                    {saving ? '...' : 'Enregistrer'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.box}>
                        <Text style={styles.sectionTitle}>Dépenses par catégorie</Text>
                        {summary.expensesByCategory.length === 0 ? (
                            <Text style={styles.emptyCategoryText}>
                                Aucune dépense enregistrée pour ce mois.
                            </Text>
                        ) : (
                            summary.expensesByCategory.map((cat) => {
                                const pct =
                                    summary.expenseCents > 0
                                        ? Math.round((cat.totalCents / summary.expenseCents) * 100)
                                        : 0;
                                return (
                                    <View key={cat.category} style={styles.catRow}>
                                        <View style={styles.catHeader}>
                                            <Text style={styles.catName}>{cat.category}</Text>
                                            <Text style={styles.catAmount}>
                                                {formatMad(cat.totalCents)} ({pct}%)
                                            </Text>
                                        </View>
                                        <View style={styles.catTrack}>
                                            <View
                                                style={[
                                                    styles.catFill,
                                                    { width: `${Math.min(100, pct)}%` },
                                                ]}
                                            />
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </View>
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
    monthRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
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
    box: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 12,
    },
    budgetRow: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
    },
    budgetInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#111827',
        backgroundColor: '#F9FAFB',
    },
    saveButton: {
        backgroundColor: '#1E3A8A',
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 10,
    },
    disabledBtn: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14,
    },
    emptyCategoryText: {
        fontSize: 13,
        color: '#6B7280',
    },
    catRow: {
        marginBottom: 12,
    },
    catHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    catName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    catAmount: {
        fontSize: 13,
        fontWeight: '700',
        color: '#374151',
    },
    catTrack: {
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 999,
        overflow: 'hidden',
    },
    catFill: {
        height: '100%',
        backgroundColor: '#2563EB',
        borderRadius: 999,
    },
});