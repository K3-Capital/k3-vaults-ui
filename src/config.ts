import { getAddress, isAddress, type Address } from 'viem';
import { defineChain } from 'viem';

const DEFAULT_CHAIN_ID = 31337;
const DEFAULT_RPC_URL = 'http://127.0.0.1:8545';
const DEFAULT_VAULT_ADDRESS = '0x0000000000000000000000000000000000000000';

const parseInteger = (value: string | undefined, fallback: number) => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeAddress = (value: string | undefined): Address | undefined => {
  if (!value || !isAddress(value)) return undefined;
  const checksummed = getAddress(value);
  return checksummed === DEFAULT_VAULT_ADDRESS ? undefined : checksummed;
};

export const vaultAddress = normalizeAddress(import.meta.env.VITE_VAULT_ADDRESS);
export const configuredChainId = parseInteger(import.meta.env.VITE_CHAIN_ID, DEFAULT_CHAIN_ID);
export const walletConnectProjectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';
export const configuredChain = defineChain({
  id: configuredChainId,
  name: import.meta.env.VITE_CHAIN_NAME || 'Local Fork',
  nativeCurrency: {
    name: import.meta.env.VITE_NATIVE_CURRENCY_NAME || 'Ether',
    symbol: import.meta.env.VITE_NATIVE_CURRENCY_SYMBOL || 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [import.meta.env.VITE_CHAIN_RPC_URL || DEFAULT_RPC_URL],
    },
  },
  blockExplorers: import.meta.env.VITE_CHAIN_EXPLORER_URL
    ? {
        default: {
          name: 'Explorer',
          url: import.meta.env.VITE_CHAIN_EXPLORER_URL,
        },
      }
    : undefined,
});
