"use client";

import { useEffect, useMemo, useState } from "react";
import TransactionForm from "./TransactionForm";
import { createTransaction, fetchTransactions } from "./transactions.repo";
import {
  AccountBalance,
  CashTransaction,
  SummaryCard,
  TransactionFormData,
  TransactionType,
  TrendItem,
} from "./types";
import { dayFormat, formatIDR, monthFormat, toISODate, toISOMonth } from "./utils";

const quickActions = [
  "Catat Pemasukan",
  "Catat Pengeluaran",
  "Pindah Antar Akun",
  "Buat Invoice",
] as const;

export default function DashboardClient() {
  const [transactions, setTransactions] = useState<CashTransaction[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [isSavingTransaction, setIsSavingTransaction] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [todayISO, setTodayISO] = useState("");
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState<TransactionFormData>({
    title: "",
    category: "",
    account: "",
    amount: "",
    type: "in" as TransactionType,
    dateISO: "",
  });

  useEffect(() => {
    const now = new Date();
    const nextISODate = toISODate(now);
    setTodayISO(nextISODate);
    setCurrentMonthKey(toISOMonth(now));
    setFormData((previous) => {
      if (previous.dateISO) {
        return previous;
      }

      return {
        ...previous,
        dateISO: nextISODate,
      };
    });
  }, []);

  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      try {
        const rows = await fetchTransactions();
        if (!active) {
          return;
        }

        setTransactions(rows);
        setSyncError("");
      } catch (error) {
        if (!active) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Gagal memuat data transaksi.";
        setSyncError(message);
      } finally {
        if (active) {
          setIsLoadingTransactions(false);
        }
      }
    };

    void loadTransactions();

    return () => {
      active = false;
    };
  }, []);

  const accountBalances = useMemo(() => {
    const accountMap = new Map<string, AccountBalance>();

    for (const transaction of transactions) {
      const existing = accountMap.get(transaction.account) ?? {
        account: transaction.account,
        balance: 0,
        latestDateISO: transaction.dateISO,
      };

      const nextBalance =
        transaction.type === "in"
          ? existing.balance + transaction.amount
          : existing.balance - transaction.amount;

      accountMap.set(transaction.account, {
        ...existing,
        balance: nextBalance,
        latestDateISO:
          transaction.dateISO > existing.latestDateISO
            ? transaction.dateISO
            : existing.latestDateISO,
      });
    }

    return [...accountMap.values()].sort((a, b) => a.account.localeCompare(b.account));
  }, [transactions]);

  const monthlyIncome = useMemo(
    () => {
      if (!currentMonthKey) {
        return 0;
      }

      return transactions
        .filter((transaction) => {
          return (
            transaction.type === "in" &&
            transaction.dateISO.startsWith(currentMonthKey)
          );
        })
        .reduce((sum, transaction) => sum + transaction.amount, 0);
    },
    [currentMonthKey, transactions],
  );

  const monthlyExpense = useMemo(
    () => {
      if (!currentMonthKey) {
        return 0;
      }

      return transactions
        .filter((transaction) => {
          return (
            transaction.type === "out" &&
            transaction.dateISO.startsWith(currentMonthKey)
          );
        })
        .reduce((sum, transaction) => sum + transaction.amount, 0);
    },
    [currentMonthKey, transactions],
  );

  const netCashFlow = monthlyIncome - monthlyExpense;

  const totalCash = useMemo(
    () => accountBalances.reduce((sum, account) => sum + account.balance, 0),
    [accountBalances],
  );

  const summaryCards: SummaryCard[] = useMemo(
    () => [
      {
        label: "Saldo Kas Saat Ini",
        value: totalCash,
        delta: `${accountBalances.length} akun terpantau`,
        tone: "text-emerald-600",
      },
      {
        label: "Arus Masuk Bulan Ini",
        value: monthlyIncome,
        delta: `${transactions.filter((transaction) => transaction.type === "in").length} transaksi masuk`,
        tone: "text-cyan-600",
      },
      {
        label: "Arus Keluar Bulan Ini",
        value: monthlyExpense,
        delta: `${transactions.filter((transaction) => transaction.type === "out").length} transaksi keluar`,
        tone: "text-amber-600",
      },
      {
        label: "Net Cash Flow",
        value: netCashFlow,
        delta: netCashFlow >= 0 ? "Positif bulan ini" : "Perlu kontrol biaya",
        tone: netCashFlow >= 0 ? "text-violet-600" : "text-rose-600",
      },
    ],
    [accountBalances.length, monthlyExpense, monthlyIncome, netCashFlow, totalCash, transactions],
  );

  const cashflowTrend = useMemo<TrendItem[]>(() => {
    const baseDate = todayISO ? new Date(`${todayISO}T00:00:00`) : new Date("2026-01-01T00:00:00");
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(baseDate.getFullYear(), baseDate.getMonth() - (5 - index), 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      return {
        key,
        month: monthFormat.format(date),
        income: 0,
        expense: 0,
      };
    });

    const monthMap = new Map(months.map((month) => [month.key, month]));

    for (const transaction of transactions) {
      const key = transaction.dateISO.slice(0, 7);
      const slot = monthMap.get(key);
      if (!slot) {
        continue;
      }

      if (transaction.type === "in") {
        slot.income += transaction.amount;
      } else {
        slot.expense += transaction.amount;
      }
    }

    const peak = Math.max(1, ...months.flatMap((month) => [month.income, month.expense]));

    return months.map((month) => ({
      month: month.month,
      income: Math.round((month.income / peak) * 100),
      expense: Math.round((month.expense / peak) * 100),
    }));
  }, [todayISO, transactions]);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
        .slice(0, 8),
    [transactions],
  );

  const knownAccounts = useMemo(
    () => [...new Set(transactions.map((transaction) => transaction.account))],
    [transactions],
  );

  const openFormWithType = (type: TransactionType) => {
    setShowForm(true);
    setFormError("");
    setFormData((previous) => ({ ...previous, type }));
  };

  const updateFormField = (field: keyof TransactionFormData, value: string) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const updateFormType = (type: TransactionType) => {
    setFormData((previous) => ({ ...previous, type }));
  };

  const handleSubmit = async () => {
    setFormError("");

    const title = formData.title.trim();
    const category = formData.category.trim();
    const account = formData.account.trim();
    const amount = Number(formData.amount);

    if (!title || !category || !account || !formData.dateISO) {
      setFormError("Semua field wajib diisi.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Nominal harus lebih besar dari 0.");
      return;
    }

    const newTransaction: Omit<CashTransaction, "id"> = {
      title,
      category,
      account,
      amount,
      type: formData.type,
      dateISO: formData.dateISO,
    };

    setIsSavingTransaction(true);

    try {
      const savedTransaction = await createTransaction(newTransaction);
      setTransactions((previous) => [savedTransaction, ...previous]);
      setSyncError("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal menyimpan transaksi.";
      setFormError(message);
      setIsSavingTransaction(false);
      return;
    }

    setFormData({
      title: "",
      category: "",
      account,
      amount: "",
      type: formData.type,
      dateISO: todayISO || formData.dateISO,
    });
    setIsSavingTransaction(false);
    setShowForm(false);
  };

  const renderRecentTransactions = () => {
    if (isLoadingTransactions) {
      return (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
          Memuat transaksi dari Supabase...
        </p>
      );
    }

    if (recentTransactions.length === 0) {
      return (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
          Belum ada transaksi. Tambahkan transaksi pertama kamu untuk melihat daftar terbaru.
        </p>
      );
    }

    return (
      <div className="mt-4 space-y-3">
        {recentTransactions.map((transaction) => (
          <div
            key={transaction.id}
            className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3"
          >
            <div>
              <p className="text-sm font-semibold text-slate-800">{transaction.title}</p>
              <p className="text-xs text-slate-500">
                {transaction.category} • {transaction.account} • {dayFormat.format(new Date(transaction.dateISO))}
              </p>
            </div>
            <p
              className={`text-sm font-bold ${
                transaction.type === "in" ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {transaction.type === "in" ? "+" : "-"}
              {formatIDR(transaction.amount)}
            </p>
          </div>
        ))}
      </div>
    );
  };

  const renderAccountBalances = () => {
    if (isLoadingTransactions) {
      return (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
          Menghitung saldo akun...
        </p>
      );
    }

    if (accountBalances.length === 0) {
      return (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
          Belum ada akun aktif. Saat kamu menambahkan transaksi, akun akan dibuat otomatis.
        </p>
      );
    }

    return (
      <div className="mt-4 space-y-3">
        {accountBalances.map((account) => (
          <div
            key={account.account}
            className="rounded-xl border border-slate-100 bg-white px-4 py-3"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-slate-800">{account.account}</p>
              <p className="text-sm font-bold text-slate-900">{formatIDR(account.balance)}</p>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Update {dayFormat.format(new Date(account.latestDateISO))}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-cyan-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-36 -top-20 h-[26rem] w-[26rem] rounded-full bg-emerald-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-orange-300/20 blur-3xl" />

      <main className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <header className="dash-enter rounded-3xl border border-white/60 bg-white/70 p-5 shadow-sm backdrop-blur-md sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                UangKas Hana
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Cash Flow Dashboard
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Pantau arus kas masuk dan keluar secara real-time, cek saldo akun,
                dan ambil keputusan keuangan lebih cepat.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                onClick={() => openFormWithType("in")}
              >
                + Tambah Transaksi
              </button>
              <button
                type="button"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
                onClick={() => window.print()}
              >
                Export Laporan
              </button>
            </div>
          </div>

          <TransactionForm
            showForm={showForm}
            formData={formData}
            formError={formError}
            knownAccounts={knownAccounts}
            onChange={updateFormField}
            onTypeChange={updateFormType}
            onSubmit={handleSubmit}
            isSubmitting={isSavingTransaction}
            onCancel={() => setShowForm(false)}
          />
        </header>

        {syncError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Gagal sinkron ke Supabase: {syncError}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card, index) => (
            <article
              key={card.label}
              className="dash-enter rounded-2xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{formatIDR(card.value)}</p>
              <p className={`mt-2 text-xs font-semibold ${card.tone}`}>{card.delta}</p>
            </article>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <article className="dash-enter rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur lg:col-span-2 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Tren Arus Kas 6 Bulan</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                Updated hari ini
              </span>
            </div>

            <div className="mt-6 grid grid-cols-6 items-end gap-3">
              {cashflowTrend.map((item) => (
                <div key={item.month} className="flex flex-col items-center gap-2">
                  <div className="flex h-48 items-end gap-1">
                    <div
                      className="w-3 rounded-t bg-cyan-500"
                      style={{ height: `${item.income}%` }}
                      title={`Masuk: ${item.income}%`}
                    />
                    <div
                      className="w-3 rounded-t bg-amber-400"
                      style={{ height: `${item.expense}%` }}
                      title={`Keluar: ${item.expense}%`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">{item.month}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-5 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-500" />
                <span>Arus Masuk</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span>Arus Keluar</span>
              </div>
            </div>
          </article>

          <article className="dash-enter rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Aksi Cepat</h2>
            <div className="mt-4 grid grid-cols-1 gap-3">
              {quickActions.map((action) => (
                <button
                  type="button"
                  key={action}
                  onClick={() => {
                    if (action === "Catat Pemasukan") {
                      openFormWithType("in");
                      return;
                    }

                    if (action === "Catat Pengeluaran") {
                      openFormWithType("out");
                      return;
                    }

                    setShowForm(true);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-cyan-400 hover:bg-cyan-50 hover:text-cyan-700"
                >
                  {action}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-slate-900 p-4 text-white">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Insight</p>
              <p className="mt-2 text-sm leading-6 text-slate-100">
                Input transaksi harian biar tren arus kas dan saldo akun langsung kebaca.
              </p>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <article className="dash-enter rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Transaksi Terbaru</h2>
            {renderRecentTransactions()}
          </article>

          <article className="dash-enter rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Saldo Per Akun</h2>
            {renderAccountBalances()}
          </article>
        </section>
      </main>
    </div>
  );
}
