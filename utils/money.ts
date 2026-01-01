import { CurrencySettings } from '../types';

/**
 * Formats a numeric value into a localized currency string.
 * It uses the provided symbol and code but avoids decimals unless specified.
 */
export const formatMoney = (amount: number, currency: CurrencySettings): string => {
  // Use Intl for grouping (1,000s) but we'll manually prepend the symbol
  const formattedAmount = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return `${currency.symbol}${formattedAmount}`;
};