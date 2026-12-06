import { TransactionFormData, TransactionType } from "./types";

type TransactionFormProps = {
  showForm: boolean;
  formData: TransactionFormData;
  formError: string;
  knownAccounts: string[];
  onChange: (field: keyof TransactionFormData, value: string) => void;
  onTypeChange: (type: TransactionType) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export default function TransactionForm({
  showForm,
  formData,
  formError,
  knownAccounts,
  onChange,
  onTypeChange,
  onSubmit,
  onCancel,
}: Readonly<TransactionFormProps>) {
  if (!showForm) {
    return null;
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <p className="text-sm font-semibold text-slate-900">Tambah Transaksi Baru</p>
      </div>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Judul</span>
        <input
          type="text"
          value={formData.title}
          onChange={(event) => onChange("title", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
          placeholder="Contoh: Pembayaran invoice"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Kategori</span>
        <input
          type="text"
          value={formData.category}
          onChange={(event) => onChange("category", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
          placeholder="Contoh: Penjualan"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Jenis</span>
        <select
          value={formData.type}
          onChange={(event) => onTypeChange(event.target.value as TransactionType)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
        >
          <option value="in">Pemasukan</option>
          <option value="out">Pengeluaran</option>
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Akun</span>
        <input
          type="text"
          list="known-accounts"
          value={formData.account}
          onChange={(event) => onChange("account", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
          placeholder="Contoh: BCA Operasional"
        />
        <datalist id="known-accounts">
          {knownAccounts.map((account) => (
            <option key={account} value={account} />
          ))}
        </datalist>
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Nominal</span>
        <input
          type="number"
          min={1}
          value={formData.amount}
          onChange={(event) => onChange("amount", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
          placeholder="Contoh: 1500000"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
        <span>Tanggal</span>
        <input
          type="date"
          value={formData.dateISO}
          onChange={(event) => onChange("dateISO", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none ring-cyan-300 focus:ring"
        />
      </label>

      {formError && <p className="text-xs font-medium text-rose-600 sm:col-span-2">{formError}</p>}

      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          Simpan Transaksi
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
