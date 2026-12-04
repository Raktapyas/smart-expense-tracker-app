import type { Category } from '@/api/types';

function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Explains what deleting a category does, using the server's per-user usage counts. */
export function deletionWarning(category: Category): string {
  const usage = category.usage;
  const lines: string[] = [];

  if (usage && (usage.transactions > 0 || usage.recurring > 0)) {
    lines.push(
      `${count(usage.transactions, 'transaction')} and ${count(usage.recurring, 'recurring schedule')} will become uncategorised.`,
    );
  }

  if (usage && usage.budgets + usage.rules > 0) {
    lines.push(`Its ${count(usage.budgets, 'budget')} and ${count(usage.rules, 'smart rule')} will be deleted.`);
  }

  return lines.length > 0 ? lines.join(' ') : 'This category is not used anywhere yet.';
}
