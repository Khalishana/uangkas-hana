import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { CashTransaction, TransactionType } from "./types";

type DbTransactionRow = {
  id: string;
  title: string;
  category: string;
  account: string;
  amount: number;
  type: TransactionType;
  date_iso: string;
  created_at: string;
};

const mapRowToTransaction = (row: DbTransactionRow): CashTransaction => ({
  id: row.id,
  title: row.title,
  category: row.category,
  account: row.account,
  amount: row.amount,
  type: row.type,
  dateISO: row.date_iso,
});

export const fetchTransactions = async (): Promise<CashTransaction[]> => {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("cash_transactions")
    .select("id, title, category, account, amount, type, date_iso, created_at")
    .order("date_iso", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as DbTransactionRow[]).map(mapRowToTransaction);
};

export const createTransaction = async (
  transaction: Omit<CashTransaction, "id">,
): Promise<CashTransaction> => {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("cash_transactions")
    .insert({
      title: transaction.title,
      category: transaction.category,
      account: transaction.account,
      amount: transaction.amount,
      type: transaction.type,
      date_iso: transaction.dateISO,
    })
    .select("id, title, category, account, amount, type, date_iso, created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRowToTransaction(data as DbTransactionRow);
};
