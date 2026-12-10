import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    createTransaction,
    fetchTransactionById,
    updateTransaction,
} from '../src/services/api';
import { TransactionType } from '../src/types/budget';
import { centsToMadNumber, validateTransactionForm } from '../src/utils/finance';

const CATEGORIES = [
    'Alimentation',
    'Transport',
    'Logement',
    'Études',
    'Loisirs',
    'Bourse',
    'Autre',
];

export default function TransactionFormScreen() {
    const params = useLocalSearchParams<{ id?: string; month?: string }>();
    const editId = typeof params.id === 'string' ? params.id : undefined;
    const defaultMonth =
        typeof params.month === 'string' && /^\d{4}-\d{2}$/.test(params.month)
            ? params.month
            : '2026-12';

    const [label, setLabel] = useState<string>('');
    const [amountText, setAmountText] = useState<string>('');
    const [type, setType] = useState<TransactionType>('expense');
    const [category, setCategory] = useState<string>('Alimentation');
    const [date, setDate] = useState<string>(`${defaultMonth}-10`);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [loadingExisting, setLoadingExisting] = useState<boolean>(Boolean(editId));

    useEffect(() => {
        if (!editId) return;

        let active = true;
        (async () => {
            try {
                const tx = await fetchTransactionById(editId);
                if (!active) return;
                setLabel(tx.label);
                setAmountText(String(centsToMadNumber(tx.amountCents)));
                setType(tx.type);
                setCategory(tx.category);
                setDate(tx.date);
            } catch (err) {
                if (!active) return;
                Alert.alert(
                    'Erreur',
                    err instanceof Error ? err.message : 'Impossible de charger la transaction.'
                );
            } finally {
                if (active) setLoadingExisting(false);
            }
        })();

        return () => {
            active = false;
        };
    }, [editId]);

    const handleSubmit = async () => {
        const check = validateTransactionForm({
            label,
            amountText,
            type,
            category,
            date,
        });

        if (check.error) {
            Alert.alert('Champ invalide', check.error);
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                label: label.trim(),
                amount: amountText.trim(),
                type,
                category: category.trim(),
                date: date.trim(),
            };

            if (editId) {
                await updateTransaction(editId, payload);
                Alert.alert('Succès', 'Transaction modifiée avec succès.');
            } else {
                await createTransaction(payload);
                Alert.alert('Succès', 'Transaction ajoutée avec succès.');
            }
            router.back();
        } catch (err) {
            Alert.alert(
                'Erreur',
                err instanceof Error ? err.message : "Impossible d'enregistrer la transaction."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingExisting) {
        return (
            <View style={styles.center}>
                <Text style={styles.infoText}>Chargement de la transaction...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>
                {editId ? 'Modifier la transaction' : 'Nouvelle transaction'}
            </Text>

            <Text style={styles.label}>Type</Text>
            <View style={styles.typeRow}>
                <TouchableOpacity
                    style={[styles.typeBtn, type === 'expense' && styles.expenseActive]}
                    onPress={() => setType('expense')}
                >
                    <Text
                        style={[styles.typeText, type === 'expense' && styles.typeTextActive]}
                    >
                        Dépense
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.typeBtn, type === 'income' && styles.incomeActive]}
                    onPress={() => setType('income')}
                >
                    <Text
                        style={[styles.typeText, type === 'income' && styles.typeTextActive]}
                    >
                        Revenu
                    </Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Libellé</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: Courses ou Bourse"
                value={label}
                onChangeText={setLabel}
            />

            <Text style={styles.label}>Montant (MAD)</Text>
            <TextInput
                style={styles.input}
                placeholder="Ex: 120 ou 45.50"
                value={amountText}
                onChangeText={setAmountText}
                keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Catégorie</Text>
            <View style={styles.catGrid}>
                {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.catChip, active && styles.catChipActive]}
                            onPress={() => setCategory(cat)}
                        >
                            <Text style={[styles.catText, active && styles.catTextActive]}>
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={styles.label}>Date (AAAA-MM-JJ)</Text>
            <TextInput
                style={styles.input}
                placeholder="2026-12-10"
                value={date}
                onChangeText={setDate}
            />

            <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.disabledBtn]}
                onPress={handleSubmit}
                disabled={submitting}
            >
                <Text style={styles.submitText}>
                    {submitting
                        ? 'Enregistrement...'
                        : editId
                            ? 'Enregistrer les modifications'
                            : 'Ajouter la transaction'}
                </Text>
            </TouchableOpacity>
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
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoText: {
        color: '#4B5563',
        fontSize: 14,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#111827',
        marginBottom: 14,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 6,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
    },
    typeBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        alignItems: 'center',
    },
    expenseActive: {
        backgroundColor: '#DC2626',
        borderColor: '#DC2626',
    },
    incomeActive: {
        backgroundColor: '#16A34A',
        borderColor: '#16A34A',
    },
    typeText: {
        fontWeight: '700',
        color: '#374151',
    },
    typeTextActive: {
        color: '#FFFFFF',
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#111827',
        marginBottom: 14,
    },
    catGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 14,
    },
    catChip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    catChipActive: {
        backgroundColor: '#1E3A8A',
        borderColor: '#1E3A8A',
    },
    catText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#374151',
    },
    catTextActive: {
        color: '#FFFFFF',
    },
    submitBtn: {
        backgroundColor: '#1E3A8A',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 6,
    },
    disabledBtn: {
        opacity: 0.6,
    },
    submitText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
    },
});