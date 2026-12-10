import { TransactionType } from '../types/budget';

export function centsToMadNumber(cents: number): number {
    return Number((cents / 100).toFixed(2));
}

export function formatMad(cents: number): string {
    const sign = cents < 0 ? '-' : '';
    const absCents = Math.abs(Math.round(cents));
    const dirhams = Math.floor(absCents / 100);
    const remCents = absCents % 100;
    const formattedDecimal = remCents.toString().padStart(2, '0');
    return `${sign}${dirhams},${formattedDecimal} MAD`;
}

export function parseMadInputToCents(rawInput: string): { cents?: number; error?: string } {
    const trimmed = rawInput.trim();
    if (!trimmed) {
        return { error: 'Le montant est obligatoire.' };
    }

    const normalized = trimmed.replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
        return {
            error: 'Saisissez un montant valide positif avec au maximum 2 décimales.',
        };
    }

    const value = Number(normalized);
    if (!Number.isFinite(value) || value <= 0) {
        return { error: 'Le montant doit être strictement positif.' };
    }

    const cents = Math.round(value * 100);
    if (cents <= 0) {
        return { error: 'Le montant doit être supérieur à 0.' };
    }

    return { cents };
}

export function isValidIsoDate(dateStr: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return false;
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return (
        date.getUTCFullYear() === y &&
        date.getUTCMonth() === m - 1 &&
        date.getUTCDate() === d
    );
}

export function validateTransactionForm(input: {
    label: string;
    amountText: string;
    type: TransactionType;
    category: string;
    date: string;
}): { error?: string; amountCents?: number } {
    if (!input.label.trim()) {
        return { error: 'Le libellé est obligatoire.' };
    }
    if (!input.category.trim()) {
        return { error: 'La catégorie est obligatoire.' };
    }
    if (!isValidIsoDate(input.date.trim())) {
        return { error: 'La date doit être valide (format AAAA-MM-JJ).' };
    }

    const amountCheck = parseMadInputToCents(input.amountText);
    if (amountCheck.error || amountCheck.cents === undefined) {
        return { error: amountCheck.error || 'Montant invalide.' };
    }

    return { amountCents: amountCheck.cents };
}