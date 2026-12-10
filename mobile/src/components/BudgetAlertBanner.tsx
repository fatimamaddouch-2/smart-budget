import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatMad } from '../utils/finance';

interface BudgetAlertBannerProps {
    budgetCents: number;
    expenseCents: number;
    remainingBudgetCents: number;
    isOverBudget: boolean;
}

export function BudgetAlertBanner({
    budgetCents,
    expenseCents,
    remainingBudgetCents,
    isOverBudget,
}: BudgetAlertBannerProps) {
    const ratio = budgetCents > 0 ? expenseCents / budgetCents : 0;
    const visualPercent = Math.min(100, Math.max(0, Math.round(ratio * 100)));
    const realPercent = budgetCents > 0 ? Math.round(ratio * 100) : 0;

    return (
        <View
            style={[
                styles.container,
                isOverBudget ? styles.overContainer : styles.okContainer,
            ]}
        >
            <View style={styles.headerRow}>
                <Text
                    style={[
                        styles.badgeText,
                        isOverBudget ? styles.overText : styles.okText,
                    ]}
                >
                    {isOverBudget ? 'Dépassement du budget !' : 'Budget maîtrisé'}
                </Text>
                <Text style={styles.percentText}>{realPercent}% utilisé</Text>
            </View>

            <Text style={styles.summaryText}>
                {formatMad(expenseCents)} utilisés sur {formatMad(budgetCents)}
            </Text>

            <View style={styles.track}>
                <View
                    style={[
                        styles.fill,
                        {
                            width: `${visualPercent}%`,
                            backgroundColor: isOverBudget ? '#DC2626' : '#16A34A',
                        },
                    ]}
                />
            </View>

            <Text
                style={[
                    styles.remainingText,
                    isOverBudget ? styles.overText : styles.okText,
                ]}
            >
                {isOverBudget
                    ? `Budget dépassé de ${formatMad(Math.abs(remainingBudgetCents))}`
                    : `Budget restant : ${formatMad(remainingBudgetCents)}`}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        marginBottom: 14,
    },
    okContainer: {
        backgroundColor: '#F0FDF4',
        borderColor: '#BBF7D0',
    },
    overContainer: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    badgeText: {
        fontSize: 14,
        fontWeight: '700',
    },
    percentText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    okText: {
        color: '#15803D',
    },
    overText: {
        color: '#B91C1C',
    },
    summaryText: {
        fontSize: 13,
        color: '#374151',
        marginBottom: 10,
    },
    track: {
        height: 10,
        backgroundColor: '#E5E7EB',
        borderRadius: 999,
        overflow: 'hidden',
        marginBottom: 10,
    },
    fill: {
        height: '100%',
        borderRadius: 999,
    },
    remainingText: {
        fontSize: 14,
        fontWeight: '700',
    },
});