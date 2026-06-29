import { describe, expect, it } from 'vitest';

import { formatTokenAmount, parseTokenInput } from './amounts';

describe('amount utilities', () => {
  it('formats token amounts with trimmed precision and a symbol', () => {
    expect(formatTokenAmount(123456789n, 6, 'USDC')).toBe('123.456789 USDC');
    expect(formatTokenAmount(100000000n, 6, 'USDC')).toBe('100 USDC');
  });

  it('validates user token inputs', () => {
    expect(parseTokenInput('1.5', 6)).toEqual({ ok: true, value: 1500000n });
    expect(parseTokenInput('0', 6)).toEqual({ ok: false, message: 'Amount must be greater than zero.' });
    expect(parseTokenInput('1.0000001', 6)).toEqual({ ok: false, message: 'Use at most 6 decimal places.' });
  });
});
