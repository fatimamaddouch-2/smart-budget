import { BudgetSummary, Transaction, TransactionType } from '../types/budget';


const API_BASE_URL = 'http://10.105.221.254:3000/api';

export interface TransactionFilters {
    month: string;
    q?: string;
    type?: 'all' | TransactionType;
    category?: string;
}

export interface TransactionPayload {
    label: string;
    amount: string;
    type: TransactionType;
    category: string;
    date: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
    let response: Response;

    try {
        response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
            },
            ...init,
        });
    } catch {
        throw new Error(
            'Erreur réseau : impossible de joindre le serveur. Vérifiez votre connexion et l’adresse API.'
        );
    }

    let data: unknown = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const serverMessage =
            typeof data === 'object' &&
                data !== null &&
                'error' in data &&
                typeof (data as { error?: unknown }).error === 'string'
                ? (data as { error: string }).error
                : `Erreur HTTP (${response.status}).`;
        throw new Error(serverMessage);
    }

    return data as T;
}

export async function fetchTransactions(
    filters: TransactionFilters
): Promise<Transaction[]> {
    const params = new URLSearchParams();
    params.set('month', filters.month);

    if (filters.q && filters.q.trim().length > 0) {
        params.set('q', filters.q.trim());
    }
    if (filters.type && filters.type !== 'all') {
        params.set('type', filters.type);
    }
    if (filters.category && filters.category !== 'all') {
        params.set('category', filters.category);
    }

    return requestJson<Transaction[]>(`${API_BASE_URL}/transactions?${params.toString()}`);
}

export async function fetchTransactionById(id: string): Promise<Transaction> {
    return requestJson<Transaction>(`${API_BASE_URL}/transactions/${encodeURIComponent(id)}`);
}

export async function createTransaction(
    payload: TransactionPayload
): Promise<Transaction> {
    return requestJson<Transaction>(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

export async function updateTransaction(
    id: string,
    payload: TransactionPayload
): Promise<Transaction> {
    return requestJson<Transaction>(`${API_BASE_URL}/transactions/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

export async function deleteTransaction(
    id: string
): Promise<{ message: string; transaction: Transaction }> {
    return requestJson<{ message: string; transaction: Transaction }>(
        `${API_BASE_URL}/transactions/${encodeURIComponent(id)}`,
        {
            method: 'DELETE',
        }
    );
}

export async function fetchBudgetSummary(month: string): Promise<BudgetSummary> {
    const params = new URLSearchParams({ month });
    return requestJson<BudgetSummary>(`${API_BASE_URL}/budget?${params.toString()}`);
}

export async function updateMonthlyBudget(
    month: string,
    budget: string
): Promise<{ month: string; budgetCents: number }> {
    return requestJson<{ month: string; budgetCents: number }>(
        `${API_BASE_URL}/budget/${encodeURIComponent(month)}`,
        {
            method: 'PUT',
            body: JSON.stringify({ budget }),
        }
    );
}