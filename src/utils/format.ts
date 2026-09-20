export function formatCurrency(amount: number | string | null | undefined): string {
  const n = Number(amount) || 0;
  return `${n.toLocaleString("en-US")}₫`;
}

export function formatNumber(amount: number | string | null | undefined): string {
  return Number(amount || 0).toLocaleString("en-US");
}

export function formatDate(value: string | number | Date | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function formatTime(value: string | number | Date | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function formatRelative(value: string | number | Date | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return formatDate(value);
}

export function articleTitle(
  translations: { locale: string; title: string }[] | undefined,
  locale: string,
  fallback: string,
): string {
  if (!translations || translations.length === 0) return fallback;
  return translations.find((t) => t.locale === locale)?.title || translations[0].title || fallback;
}

export function initialsFrom(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
