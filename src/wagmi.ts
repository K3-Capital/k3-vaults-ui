import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'viem';

import { configuredChain, walletConnectProjectId } from './config';

export const wagmiConfig = getDefaultConfig({
  appName: 'K3 Vaults',
  projectId: walletConnectProjectId,
  chains: [configuredChain],
  transports: {
    [configuredChain.id]: http(configuredChain.rpcUrls.default.http[0]),
  },
});
