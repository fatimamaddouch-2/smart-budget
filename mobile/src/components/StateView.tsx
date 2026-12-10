import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface StateViewProps {
    mode: 'loading' | 'error' | 'empty';
    message?: string;
    onRetry?: () => void;
}

export function StateView({ mode, message, onRetry }: StateViewProps) {
    if (mode === 'loading') {
        return (
            <View style={styles.centerBox}>
                <ActivityIndicator size="large" color="#1E3A8A" />
                <Text style={styles.text}>{message || 'Chargement en cours...'}</Text>
            </View>
        );
    }

    if (mode === 'error') {
        return (
            <View style={styles.centerBox}>
                <Text style={styles.errorTitle}>Une erreur est survenue</Text>
                <Text style={styles.errorText}>
                    {message || 'Impossible de charger les données.'}
                </Text>
                {onRetry ? (
                    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
                        <Text style={styles.retryButtonText}>Réessayer</Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        );
    }

    return (
        <View style={styles.centerBox}>
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.text}>
                {message || 'Aucune transaction ne correspond aux critères sélectionnés.'}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    centerBox: {
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginVertical: 12,
    },
    text: {
        marginTop: 10,
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
    },
    errorTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#B91C1C',
        marginBottom: 4,
    },
    errorText: {
        fontSize: 13,
        color: '#4B5563',
        textAlign: 'center',
        marginBottom: 14,
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#374151',
    },
    retryButton: {
        backgroundColor: '#1E3A8A',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 13,
    },
});