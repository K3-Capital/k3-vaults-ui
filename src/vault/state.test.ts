import { describe, expect, it } from 'vitest';

import { deriveLifecycleState, describeLifecycleState } from './state';

describe('request lifecycle derivation', () => {
  it('distinguishes idle, pending, claimable and mixed states', () => {
    expect(deriveLifecycleState(0n, 0n)).toBe('idle');
    expect(deriveLifecycleState(1n, 0n)).toBe('pending');
    expect(deriveLifecycleState(0n, 1n)).toBe('claimable');
    expect(deriveLifecycleState(1n, 1n)).toBe('mixed');
  });

  it('returns user-facing lifecycle labels', () => {
    expect(describeLifecycleState('pending')).toBe('Pending settlement');
    expect(describeLifecycleState('claimable')).toBe('Ready to claim');
  });
});
