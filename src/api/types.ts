export type User = {
  id: number;
  name: string;
  email: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};

export type Account = {
  id: number;
  name: string;
  type: string;
  type_label: string;
  currency: string;
  opening_balance: string;
  balance: string;
  color: string | null;
  icon: string | null;
  is_archived: boolean;
};

export type TransactionType = 'income' | 'expense' | 'transfer';

export type Transaction = {
  id: number;
  type: TransactionType;
  amount: string;
  occurred_on: string;
  merchant: string | null;
  note: string | null;
  account_id: number;
  transfer_account_id: number | null;
  category_id: number | null;
  account?: { id: number; name: string };
  transfer_account?: { id: number; name: string } | null;
  category?: { id: number; name: string; color: string | null; icon: string | null } | null;
  recurring_transaction_id: number | null;
  created_at: string | null;
};

export type Budget = {
  id: number;
  category_id: number | null;
  name: string;
  color: string;
  limit: string;
  spent: string;
  remaining: string;
  percent: number;
  status: 'ok' | 'warning' | 'over';
};

export type Insight = {
  tone: 'good' | 'info' | 'warn' | 'bad';
  icon: string;
  text: string;
  action: { label: string; target: string } | null;
};

export type DashboardData = {
  month_label: string;
  total_balance: string;
  income: string;
  expense: string;
  saved: string;
  accounts: Account[];
  category_breakdown: { name: string; color: string; total: string; percent: number }[];
  trend: { label: string; income: string; expense: string }[];
  recent: Transaction[];
  budgets: Budget[];
  over_budget_count: number;
  insights: Insight[];
};
export type Category = {
  id: number;
  name: string;
  type: 'income' | 'expense';
  color: string | null;
  icon: string | null;
  parent_id: number | null;
  is_custom: boolean;
  usage?: { transactions: number; budgets: number; rules: number; recurring: number };
};

export type TransactionPage = {
  data: Transaction[];
  meta: { current_page: number; last_page: number; total: number };
  totals: { range: string; income: string; expense: string };
};

export type TransactionPayload = {
  type: TransactionType;
  account_id: number;
  transfer_account_id: number | null;
  category_id: number | null;
  amount: string;
  occurred_on: string;
  merchant: string | null;
  note: string | null;
};

export type Suggestion = {
  category_id: number | null;
  category_name: string | null;
  source: 'rule' | 'history' | null;
};

export type AccountPayload = {
  name: string;
  type: string;
  opening_balance: string;
  color: string;
};

export type BudgetPayload = {
  category_id: number | null;
  amount: string;
};

export type Rule = {
  id: number;
  keyword: string;
  category_id: number;
  category?: { id: number; name: string; type: 'income' | 'expense' };
  created_at: string | null;
};

export type Frequency = 'weekly' | 'monthly' | 'yearly';

export type Recurring = {
  id: number;
  type: TransactionType;
  frequency: Frequency;
  frequency_label: string;
  amount: string;
  merchant: string | null;
  note: string | null;
  account_id: number;
  transfer_account_id: number | null;
  category_id: number | null;
  account?: { id: number; name: string };
  transfer_account?: { id: number; name: string } | null;
  category?: { id: number; name: string; color: string | null; icon: string | null } | null;
  starts_on: string;
  next_run_on: string;
  ends_on: string | null;
  last_run_on: string | null;
  is_active: boolean;
  status: 'Active' | 'Paused' | 'Ended';
};

export type RecurringPayload = {
  type: TransactionType;
  frequency: Frequency;
  account_id: number;
  transfer_account_id: number | null;
  category_id: number | null;
  amount: string;
  starts_on: string;
  ends_on: string | null;
  merchant: string | null;
  note: string | null;
};

export type InsightsReport = {
  period_label: string;
  insights: Insight[];
  comparison: { name: string; current: string; previous: string; change: number | null }[];
};

export type CategoryPayload = {
  name: string;
  type: 'income' | 'expense';
  color: string;
};
