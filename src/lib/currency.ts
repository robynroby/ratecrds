export type SupportedCurrency = 'USD' | 'KES' | 'NGN' | 'EUR';

// Simple static conversion rates relative to USD for demo purposes
// In production, fetch fresh rates from a reliable FX API.
const USD_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  KES: 128,
  NGN: 1600,
  EUR: 0.92,
};

export function convertFromUSD(amountUSD: number, target: SupportedCurrency): number {
  const rate = USD_RATES[target] ?? 1;
  return amountUSD * rate;
}

export function formatCurrency(amountUSD: number, currency: SupportedCurrency): string {
  const converted = convertFromUSD(amountUSD, currency);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(converted);
}

export const SUPPORTED_CURRENCIES: SupportedCurrency[] = ['USD', 'KES', 'NGN', 'EUR'];
