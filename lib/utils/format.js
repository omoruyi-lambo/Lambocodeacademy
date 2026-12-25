/**
 * Format a numeric amount as a currency string.
 * @param {number} amount
 * @param {"NGN"|"USD"} [currency="NGN"]
 * @returns {string}
 */
export function formatCurrency(amount, currency = "NGN") {
  if (amount == null || Number.isNaN(amount)) return "";
  const locale = currency === "USD" ? "en-US" : "en-NG";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(amount);
}
