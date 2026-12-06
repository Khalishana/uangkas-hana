export const monthFormat = new Intl.DateTimeFormat("id-ID", {
  month: "short",
});

export const dayFormat = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export const formatIDR = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const currentDateISO = () => new Date().toISOString().slice(0, 10);
