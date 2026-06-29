import { formatUnits, parseUnits } from 'viem';

export type AmountValidationResult =
  | { ok: true; value: bigint }
  | { ok: false; message: string };

export const formatTokenAmount = (amount: bigint | undefined, decimals: number | undefined, symbol: string | undefined) => {
  if (amount === undefined || decimals === undefined) return '—';
  const formatted = formatUnits(amount, decimals);
  const [whole, fraction = ''] = formatted.split('.');
  const trimmedFraction = fraction.replace(/0+$/, '').slice(0, 6);
  const display = trimmedFraction ? `${whole}.${trimmedFraction}` : whole;
  return symbol ? `${display} ${symbol}` : display;
};

export const parseTokenInput = (value: string, decimals: number | undefined): AmountValidationResult => {
  const trimmed = value.trim();
  if (!trimmed) return { ok: false, message: 'Enter an amount.' };
  if (decimals === undefined) return { ok: false, message: 'Token decimals are still loading.' };
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return { ok: false, message: 'Use a positive decimal number.' };
  const fraction = trimmed.split('.')[1] ?? '';
  if (fraction.length > decimals) return { ok: false, message: `Use at most ${decimals} decimal places.` };

  try {
    const parsed = parseUnits(trimmed, decimals);
    if (parsed === 0n) return { ok: false, message: 'Amount must be greater than zero.' };
    return { ok: true, value: parsed };
  } catch {
    return { ok: false, message: `Use at most ${decimals} decimal places.` };
  }
};
