export type TransactionType = "in" | "out";

export type CashTransaction = {
  id: string;
  title: string;
  category: string;
  account: string;
  amount: number;
  type: TransactionType;
  dateISO: string;
};

export type AccountBalance = {
  account: string;
  balance: number;
  latestDateISO: string;
};

export type TrendItem = {
  month: string;
  income: number;
  expense: number;
};

export type SummaryCard = {
  label: string;
  value: number;
  delta: string;
  tone: string;
};

export type TransactionFormData = {
  title: string;
  category: string;
  account: string;
  amount: string;
  type: TransactionType;
  dateISO: string;
};
