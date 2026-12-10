const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const budgetsByMonth = {
    '2026-12': 50000,
    '2026-11': 60000,
};

let transactions = [
    {
        id: '1',
        label: 'Bourse universitaire',
        amountCents: 80000,
        type: 'income',
        category: 'Bourse',
        date: '2026-12-01',
    },
    {
        id: '2',
        label: 'Courses alimentation',
        amountCents: 15000,
        type: 'expense',
        category: 'Alimentation',
        date: '2026-12-03',
    },
    {
        id: '3',
        label: 'Abonnement transport',
        amountCents: 10000,
        type: 'expense',
        category: 'Transport',
        date: '2026-12-05',
    },
    {
        id: '4',
        label: 'Fournitures et impressions',
        amountCents: 6000,
        type: 'expense',
        category: 'Études',
        date: '2026-12-07',
    },
    {
        id: '5',
        label: 'Café et snack campus',
        amountCents: 4000,
        type: 'expense',
        category: 'Loisirs',
        date: '2026-12-09',
    },
    {
        id: '6',
        label: 'Bourse novembre',
        amountCents: 80000,
        type: 'income',
        category: 'Bourse',
        date: '2026-11-02',
    },
    {
        id: '7',
        label: 'Loyer chambre',
        amountCents: 35000,
        type: 'expense',
        category: 'Logement',
        date: '2026-11-05',
    },
    {
        id: '8',
        label: 'Courses mensuelles',
        amountCents: 18000,
        type: 'expense',
        category: 'Alimentation',
        date: '2026-11-12',
    },
];

function isValidDateString(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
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

function parseAndValidateTransaction(body) {
    const { label, amount, type, category, date } = body;

    if (typeof label !== 'string' || label.trim().length === 0) {
        return { error: 'Le libellé est obligatoire.' };
    }
    if (typeof category !== 'string' || category.trim().length === 0) {
        return { error: 'La catégorie est obligatoire.' };
    }
    if (type !== 'income' && type !== 'expense') {
        return { error: 'Le type doit être "income" ou "expense".' };
    }
    if (!isValidDateString(date)) {
        return { error: 'La date doit être valide au format AAAA-MM-JJ.' };
    }

    const numericAmount = typeof amount === 'string' ? Number(amount.replace(',', '.')) : Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return { error: 'Le montant doit être un nombre strictement positif.' };
    }

    const amountCents = Math.round(numericAmount * 100);
    if (Math.abs(numericAmount * 100 - amountCents) > 1e-6 || amountCents <= 0) {
        return { error: 'Le montant ne peut pas dépasser deux décimales.' };
    }

    return {
        data: {
            label: label.trim(),
            amountCents,
            type,
            category: category.trim(),
            date,
        },
    };
}

app.get('/api/transactions', (req, res) => {
    const { month, q, type, category } = req.query;
    let result = [...transactions];

    if (month && typeof month === 'string') {
        result = result.filter((t) => t.date.startsWith(month));
    }
    if (type && (type === 'income' || type === 'expense')) {
        result = result.filter((t) => t.type === type);
    }
    if (category && typeof category === 'string' && category !== 'all') {
        result = result.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }
    if (q && typeof q === 'string' && q.trim() !== '') {
        const query = q.trim().toLowerCase();
        result = result.filter((t) => t.label.toLowerCase().includes(query));
    }

    result.sort((a, b) => b.date.localeCompare(a.date));
    res.json(result);
});

app.get('/api/transactions/:id', (req, res) => {
    const item = transactions.find((t) => t.id === req.params.id);
    if (!item) {
        return res.status(404).json({ error: 'Transaction introuvable.' });
    }
    res.json(item);
});

app.post('/api/transactions', (req, res) => {
    const validation = parseAndValidateTransaction(req.body);
    if (validation.error) {
        return res.status(400).json({ error: validation.error });
    }

    const newTransaction = {
        id: Date.now().toString(),
        ...validation.data,
    };
    transactions.push(newTransaction);
    res.status(201).json(newTransaction);
});

app.put('/api/transactions/:id', (req, res) => {
    const index = transactions.findIndex((t) => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Transaction introuvable.' });
    }

    const validation = parseAndValidateTransaction(req.body);
    if (validation.error) {
        return res.status(400).json({ error: validation.error });
    }

    transactions[index] = {
        id: req.params.id,
        ...validation.data,
    };
    res.json(transactions[index]);
});

app.delete('/api/transactions/:id', (req, res) => {
    const index = transactions.findIndex((t) => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Transaction introuvable.' });
    }
    const deleted = transactions.splice(index, 1)[0];
    res.json({ message: 'Transaction supprimée.', transaction: deleted });
});

app.get('/api/budget', (req, res) => {
    const month = typeof req.query.month === 'string' && /^\d{4}-\d{2}$/.test(req.query.month)
        ? req.query.month
        : '2026-12';

    const budgetCents = budgetsByMonth[month] ?? 50000;
    const monthTransactions = transactions.filter((t) => t.date.startsWith(month));

    const incomeCents = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amountCents, 0);

    const expenseCents = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amountCents, 0);

    const balanceCents = incomeCents - expenseCents;
    const remainingBudgetCents = budgetCents - expenseCents;
    const isOverBudget = remainingBudgetCents < 0;

    const categoryMap = {};
    for (const t of monthTransactions) {
        if (t.type === 'expense') {
            categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amountCents;
        }
    }
    const expensesByCategory = Object.entries(categoryMap).map(([category, totalCents]) => ({
        category,
        totalCents,
    }));

    res.json({
        month,
        budgetCents,
        incomeCents,
        expenseCents,
        balanceCents,
        remainingBudgetCents,
        isOverBudget,
        expensesByCategory,
    });
});

app.put('/api/budget/:month', (req, res) => {
    const { month } = req.params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
        return res.status(400).json({ error: 'Format du mois invalide (AAAA-MM).' });
    }

    const numericBudget = typeof req.body.budget === 'string'
        ? Number(req.body.budget.replace(',', '.'))
        : Number(req.body.budget);

    if (!Number.isFinite(numericBudget) || numericBudget <= 0) {
        return res.status(400).json({ error: 'Le budget mensuel doit être strictement positif.' });
    }

    const budgetCents = Math.round(numericBudget * 100);
    if (Math.abs(numericBudget * 100 - budgetCents) > 1e-6 || budgetCents <= 0) {
        return res.status(400).json({ error: 'Le budget ne peut pas dépasser deux décimales.' });
    }

    budgetsByMonth[month] = budgetCents;
    res.json({ month, budgetCents });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur SmartBudget démarré sur http://localhost:${PORT}`);
});