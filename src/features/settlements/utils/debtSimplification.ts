/**
 * Debt Simplification Algorithm
 * 
 * Given a list of balances (who owes whom what), this algorithm minimizes
 * the number of transactions needed to settle all debts.
 * 
 * The algorithm:
 * 1. Calculate net balance for each person (total owed - total owing)
 * 2. Separate into creditors (positive balance) and debtors (negative balance)
 * 3. Match debtors with creditors to minimize transactions
 */

export interface Balance {
    from: string;
    to: string;
    amount: number;
}

export interface SimplifiedDebt {
    from: string;
    fromName?: string;
    to: string;
    toName?: string;
    amount: number;
}

/**
 * Simplifies debts to minimize the number of transactions
 */
export function simplifyDebts(balances: Balance[]): SimplifiedDebt[] {
    // Calculate net balance for each person
    const netBalances = new Map<string, number>();

    balances.forEach(({ from, to, amount }) => {
        // 'from' owes 'to' the amount
        netBalances.set(from, (netBalances.get(from) || 0) - amount);
        netBalances.set(to, (netBalances.get(to) || 0) + amount);
    });

    // Separate into creditors and debtors
    const creditors: { id: string; amount: number }[] = [];
    const debtors: { id: string; amount: number }[] = [];

    netBalances.forEach((balance, id) => {
        if (balance > 0.01) {
            creditors.push({ id, amount: balance });
        } else if (balance < -0.01) {
            debtors.push({ id, amount: -balance }); // Store as positive
        }
    });

    // Sort by amount (largest first) for optimal matching
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    // Match debtors with creditors
    const simplified: SimplifiedDebt[] = [];
    let i = 0; // creditor index
    let j = 0; // debtor index

    while (i < creditors.length && j < debtors.length) {
        const creditor = creditors[i];
        const debtor = debtors[j];

        const settleAmount = Math.min(creditor.amount, debtor.amount);

        if (settleAmount > 0.01) {
            simplified.push({
                from: debtor.id,
                to: creditor.id,
                amount: Math.round(settleAmount * 100) / 100, // Round to 2 decimals
            });
        }

        creditor.amount -= settleAmount;
        debtor.amount -= settleAmount;

        if (creditor.amount < 0.01) i++;
        if (debtor.amount < 0.01) j++;
    }

    return simplified;
}

/**
 * Calculate raw balances from expense splits
 * Returns who owes whom what based on unsettled splits
 */
export function calculateRawBalances(
    expenses: { id: string; paid_by: string; total_amount: number }[],
    splits: { expense_id: string; user_id: string; amount: number; is_settled: boolean }[]
): Balance[] {
    const balances: Balance[] = [];

    // Group splits by expense
    const splitsByExpense = new Map<string, typeof splits>();
    splits.forEach((split) => {
        if (!splitsByExpense.has(split.expense_id)) {
            splitsByExpense.set(split.expense_id, []);
        }
        splitsByExpense.get(split.expense_id)!.push(split);
    });

    // For each expense, calculate who owes the payer
    expenses.forEach((expense) => {
        const expenseSplits = splitsByExpense.get(expense.id) || [];

        expenseSplits.forEach((split) => {
            // Skip if already settled or if it's the payer's own split
            if (split.is_settled || split.user_id === expense.paid_by) {
                return;
            }

            // This person owes the payer
            balances.push({
                from: split.user_id,
                to: expense.paid_by,
                amount: split.amount,
            });
        });
    });

    return balances;
}

/**
 * Get a summary of balances for a specific user
 */
export function getUserBalanceSummary(
    userId: string,
    simplifiedDebts: SimplifiedDebt[]
): { totalOwed: number; totalOwing: number; netBalance: number } {
    let totalOwed = 0; // Others owe this user
    let totalOwing = 0; // This user owes others

    simplifiedDebts.forEach((debt) => {
        if (debt.to === userId) {
            totalOwed += debt.amount;
        }
        if (debt.from === userId) {
            totalOwing += debt.amount;
        }
    });

    return {
        totalOwed,
        totalOwing,
        netBalance: totalOwed - totalOwing,
    };
}
