import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { App } from './App';

vi.mock('@rainbow-me/rainbowkit', () => ({
  ConnectButton: () => <button type="button">Connect Wallet</button>,
}));

vi.mock('wagmi', () => ({
  useAccount: () => ({
    address: undefined,
    isConnected: false,
  }),
  useChainId: () => 31337,
  useReadContract: () => ({ data: undefined }),
  useSwitchChain: () => ({ switchChainAsync: vi.fn() }),
  useWriteContract: () => ({
    isPending: false,
    writeContractAsync: vi.fn(),
  }),
}));

describe('App', () => {
  it('renders the public vault dashboard and all request/claim flows', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Vaults' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Connect Wallet' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Deposit request' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Withdraw request' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Claim deposit' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Claim withdraw' })).toBeInTheDocument();
    expect(screen.getByText(/Configure/)).toHaveTextContent('VITE_VAULT_ADDRESS');
  });
});
