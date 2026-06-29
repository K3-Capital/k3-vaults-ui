export type LifecycleState = 'idle' | 'pending' | 'claimable' | 'mixed';

export const deriveLifecycleState = (pending: bigint | undefined, claimable: bigint | undefined): LifecycleState => {
  const hasPending = (pending ?? 0n) > 0n;
  const hasClaimable = (claimable ?? 0n) > 0n;
  if (hasPending && hasClaimable) return 'mixed';
  if (hasPending) return 'pending';
  if (hasClaimable) return 'claimable';
  return 'idle';
};

export const describeLifecycleState = (state: LifecycleState) => {
  if (state === 'pending') return 'Pending settlement';
  if (state === 'claimable') return 'Ready to claim';
  if (state === 'mixed') return 'Pending and claimable';
  return 'No active request';
};
