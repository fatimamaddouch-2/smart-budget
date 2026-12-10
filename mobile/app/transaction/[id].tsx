import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { StateView } from '../../src/components/StateView';
import { deleteTransaction, fetchTransactionById } from '../../src/services/api';
import { Transaction } from '../../src/types/budget';
import { formatMad } from '../../src/utils/finance';

export default function TransactionDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [tx, setTx] = useState<Transaction | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<boolean>(false);

    const loadDetail = useCallback(async () => {
        if (!id) {
            setError('Identifiant de transaction manquant.');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const data = await fetchTransactionById(id);
            setTx(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Erreur lors du chargement du détail.'
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            loadDetail();
        }, [loadDetail])
    );

    const confirmDelete = () => {
        if (!tx) return;
        Alert.alert(
            'Confirmer la suppression',
            `Voulez-vous vraiment supprimer « ${tx.label} » (${formatMad(tx.amountCents)}) ?`,
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        setDeleting(true);
                        try {
                            await deleteTransaction(tx.id);
                            Alert.alert('Supprimée', 'La transaction a été supprimée.');
                            router.back();
                        } catch (err) {
                            Alert.alert(
                                'Erreur',
                                err instanceof Error
                                    ? err.message
                                    : 'Impossible de supprimer la transaction.'
                            );
                            setDeleting(false);
                        }
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {loading ? (
                <StateView mode="loading" message="Chargement des détails..." />
            ) : error ? (
                <StateView mode="error" message={error} onRetry={loadDetail} />
            ) : tx ? (
                <>
                    <View style={styles.card}>
                        <Text style={styles.label}>{tx.label}</Text>
                        <Text
                            style={[
                                styles.amount,
                                tx.type === 'income' ? styles.income : styles.expense,
                            ]}
                        >
                            {tx.type === 'income' ? '+' : '-'}
                            {formatMad(tx.amountCents)}
                        </Text>

                        <View style={styles.row}>
                            <Text style={styles.metaKey}>Type</Text>
                            <Text style={styles.metaVal}>
                                {tx.type === 'income' ? 'Revenu' : 'Dépense'}
                            </Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.metaKey}>Catégorie</Text>
                            <Text style={styles.metaVal}>{tx.category}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.metaKey}>Date</Text>
                            <Text style={styles.metaVal}>{tx.date}</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() =>
                            router.push({
                                pathname: '/form',
                                params: { id: tx.id },
                            })
                        }
                    >
                        <Text style={styles.editText}>Modifier</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.deleteBtn, deleting && styles.disabledBtn]}
                        onPress={confirmDelete}
                        disabled={deleting}
                    >
                        <Text style={styles.deleteText}>
                            {deleting ? 'Suppression...' : 'Supprimer'}
                        </Text>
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
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 18,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 18,
    },
    label: {
        fontSize: 20,
        fontWeight: '800',
        color: '#111827',
        marginBottom: 8,
    },
    amount: {
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 16,
    },
    income: {
        color: '#15803D',
    },
    expense: {
        color: '#B91C1C',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    metaKey: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '600',
    },
    metaVal: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '700',
    },
    editBtn: {
        backgroundColor: '#1E3A8A',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 10,
    },
    editText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
    deleteBtn: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    deleteText: {
        color: '#B91C1C',
        fontSize: 15,
        fontWeight: '700',
    },
    disabledBtn: {
        opacity: 0.6,
    },
});