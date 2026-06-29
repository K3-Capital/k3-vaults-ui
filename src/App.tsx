import { ConnectButton } from '@rainbow-me/rainbowkit';
import { erc20Abi, formatUnits, maxUint256, type Address } from 'viem';
import { useMemo, useState } from 'react';
import { useAccount, useChainId, useReadContract, useSwitchChain, useWriteContract } from 'wagmi';

import { configuredChain, configuredChainId, vaultAddress } from './config';
import { epochStagedErc7540VaultAbi } from './generated/abis';
import { formatTokenAmount, parseTokenInput } from './vault/amounts';
import { deriveLifecycleState, describeLifecycleState } from './vault/state';

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const;

type AmountInputProps = {
  id: string;
  label: string;
  maxLabel: string;
  value: string;
  setValue: (value: string) => void;
  setMax: () => void;
};

const toInputAmount = (amount: bigint | undefined, decimals: number | undefined) => {
  if (amount === undefined || decimals === undefined) return '';
  return formatUnits(amount, decimals);
};

const Card = ({ title, value, help }: { title: string; value: string; help?: string }) => (
  <article className="card stat-card">
    <span className="label">{title}</span>
    <strong>{value}</strong>
    {help ? <small>{help}</small> : null}
  </article>
);

const AmountInput = ({ id, label, maxLabel, value, setValue, setMax }: AmountInputProps) => (
  <label className="amount-input" htmlFor={id}>
    <span>{label}</span>
    <div>
      <input id={id} inputMode="decimal" placeholder="0.00" value={value} onChange={(event) => setValue(event.target.value)} />
      <button type="button" className="secondary tiny" onClick={setMax}>Max</button>
    </div>
    <small>{maxLabel}</small>
  </label>
);

export const App = () => {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync, isPending } = useWriteContract();
  const [message, setMessage] = useState('');
  const [depositRequest, setDepositRequest] = useState('');
  const [withdrawRequest, setWithdrawRequest] = useState('');
  const [depositClaim, setDepositClaim] = useState('');
  const [withdrawClaim, setWithdrawClaim] = useState('');

  const isConfigured = vaultAddress !== undefined;
  const isCorrectChain = chainId === configuredChainId;
  const enabled = Boolean(isConfigured && isCorrectChain && address);

  const { data: assetAddress } = useReadContract({
    address: vaultAddress,
    abi: epochStagedErc7540VaultAbi,
    functionName: 'asset',
    query: { enabled: isConfigured },
  });
  const asset = (assetAddress ?? ZERO_ADDRESS) as Address;
  const { data: decimals } = useReadContract({ address: asset, abi: erc20Abi, functionName: 'decimals', query: { enabled: Boolean(assetAddress) } });
  const { data: symbol } = useReadContract({ address: asset, abi: erc20Abi, functionName: 'symbol', query: { enabled: Boolean(assetAddress) } });
  const { data: currentEpoch } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'currentEpochId', query: { enabled: isConfigured } });
  const { data: frozenEpoch } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'frozenEpochId', query: { enabled: isConfigured } });
  const { data: assetBalance } = useReadContract({ address: asset, abi: erc20Abi, functionName: 'balanceOf', args: address ? [address] : undefined, query: { enabled } });
  const { data: shareBalance } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'balanceOf', args: address ? [address] : undefined, query: { enabled } });
  const { data: allowance } = useReadContract({ address: asset, abi: erc20Abi, functionName: 'allowance', args: address && vaultAddress ? [address, vaultAddress] : undefined, query: { enabled } });
  const { data: maxDeposit } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'maxDeposit', args: address ? [address] : undefined, query: { enabled } });
  const { data: maxWithdraw } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'maxWithdraw', args: address ? [address] : undefined, query: { enabled } });
  const { data: pendingDeposit } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'pendingDepositRequest', args: currentEpoch && address ? [BigInt(currentEpoch), address] : undefined, query: { enabled: Boolean(enabled && currentEpoch) } });
  const { data: pendingWithdraw } = useReadContract({ address: vaultAddress, abi: epochStagedErc7540VaultAbi, functionName: 'pendingRedeemRequest', args: currentEpoch && address ? [BigInt(currentEpoch), address] : undefined, query: { enabled: Boolean(enabled && currentEpoch) } });

  const lifecycle = useMemo(() => ({
    deposit: describeLifecycleState(deriveLifecycleState(pendingDeposit, maxDeposit)),
    withdraw: describeLifecycleState(deriveLifecycleState(pendingWithdraw, maxWithdraw)),
  }), [maxDeposit, maxWithdraw, pendingDeposit, pendingWithdraw]);

  const ensureReady = async () => {
    if (!isConnected) throw new Error('Connect a wallet first.');
    if (!vaultAddress || !address) throw new Error('Configure VITE_VAULT_ADDRESS first.');
    if (!isCorrectChain) await switchChainAsync({ chainId: configuredChainId });
  };

  const submit = async (label: string, action: () => Promise<`0x${string}`>) => {
    try {
      await ensureReady();
      setMessage(`${label}: waiting for wallet confirmation.`);
      const hash = await action();
      setMessage(`${label}: submitted ${hash}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : `${label} failed.`);
    }
  };

  const parseAmount = (value: string) => {
    const parsed = parseTokenInput(value, decimals);
    if (!parsed.ok) throw new Error(parsed.message);
    return parsed.value;
  };

  return (
    <main>
      <header className="hero">
        <div>
          <p className="eyebrow">K3 Capital</p>
          <h1>Vaults</h1>
          <p className="subtitle">Request deposits and withdrawals now, then claim assets or shares after epoch settlement.</p>
        </div>
        <ConnectButton />
      </header>

      {!isConfigured ? <section className="card warning">Configure <code>VITE_VAULT_ADDRESS</code> to enable live vault reads and transactions.</section> : null}
      {isConnected && !isCorrectChain ? <section className="card warning row"><span>Connected to chain {chainId}; configured for {configuredChain.name} ({configuredChainId}).</span><button type="button" onClick={() => switchChainAsync({ chainId: configuredChainId })}>Switch network</button></section> : null}

      <section className="grid stats">
        <Card title="Vault" value={vaultAddress ?? 'Not configured'} help="Environment-driven; no production address is hardcoded." />
        <Card title="Asset" value={assetAddress ?? 'Loading'} help={symbol ? `Underlying ${symbol}` : undefined} />
        <Card title="Current epoch" value={currentEpoch?.toString() ?? '—'} help="New requests are staged here." />
        <Card title="Frozen epoch" value={frozenEpoch?.toString() ?? '—'} help="Closed epoch awaiting settlement." />
        <Card title="Asset balance" value={formatTokenAmount(assetBalance, decimals, symbol)} />
        <Card title="Share balance" value={formatTokenAmount(shareBalance, decimals, 'shares')} />
        <Card title="Allowance" value={formatTokenAmount(allowance, decimals, symbol)} />
        <Card title="Deposit state" value={lifecycle.deposit} help={`Pending ${formatTokenAmount(pendingDeposit, decimals, symbol)} / claimable ${formatTokenAmount(maxDeposit, decimals, symbol)}`} />
        <Card title="Withdraw state" value={lifecycle.withdraw} help={`Pending ${formatTokenAmount(pendingWithdraw, decimals, 'shares')} / claimable ${formatTokenAmount(maxWithdraw, decimals, symbol)}`} />
      </section>

      <section className="grid flows">
        <article className="card flow-card">
          <h2>Deposit request</h2>
          <p>Use partial input or Max. Shares mint after epoch settlement.</p>
          <AmountInput id="deposit-request" label="Asset amount" value={depositRequest} setValue={setDepositRequest} setMax={() => setDepositRequest(toInputAmount(assetBalance, decimals))} maxLabel={`Wallet max ${formatTokenAmount(assetBalance, decimals, symbol)}`} />
          <div className="button-row">
            <button className="secondary" type="button" disabled={!isConfigured || isPending} onClick={() => submit('Approve max asset spend', () => writeContractAsync({ address: asset, abi: erc20Abi, functionName: 'approve', args: [vaultAddress as Address, maxUint256] }))}>Approve max</button>
            <button type="button" disabled={!isConfigured || isPending} onClick={() => submit('Request deposit', () => {
              const amount = parseAmount(depositRequest);
              if ((allowance ?? 0n) < amount) throw new Error('Approve the vault before requesting this deposit.');
              return writeContractAsync({ address: vaultAddress as Address, abi: epochStagedErc7540VaultAbi, functionName: 'requestDeposit', args: [amount, address as Address, address as Address] });
            })}>Request deposit</button>
          </div>
        </article>

        <article className="card flow-card">
          <h2>Withdraw request</h2>
          <p>Use partial input or Max. Assets become claimable after settlement.</p>
          <AmountInput id="withdraw-request" label="Share amount" value={withdrawRequest} setValue={setWithdrawRequest} setMax={() => setWithdrawRequest(toInputAmount(shareBalance, decimals))} maxLabel={`Share max ${formatTokenAmount(shareBalance, decimals, 'shares')}`} />
          <button type="button" disabled={!isConfigured || isPending} onClick={() => submit('Request withdraw', () => writeContractAsync({ address: vaultAddress as Address, abi: epochStagedErc7540VaultAbi, functionName: 'requestRedeem', args: [parseAmount(withdrawRequest), address as Address, address as Address] }))}>Request withdraw</button>
        </article>

        <article className="card flow-card">
          <h2>Claim deposit</h2>
          <p>Claim a partial amount or use Max for the full settled deposit claim.</p>
          <AmountInput id="deposit-claim" label="Claim assets" value={depositClaim} setValue={setDepositClaim} setMax={() => setDepositClaim(toInputAmount(maxDeposit, decimals))} maxLabel={`Claimable ${formatTokenAmount(maxDeposit, decimals, symbol)}`} />
          <button type="button" disabled={!isConfigured || isPending || (maxDeposit ?? 0n) === 0n} onClick={() => submit('Claim deposit', () => writeContractAsync({ address: vaultAddress as Address, abi: epochStagedErc7540VaultAbi, functionName: 'deposit', args: [parseAmount(depositClaim), address as Address, address as Address] }))}>Claim deposit</button>
        </article>

        <article className="card flow-card">
          <h2>Claim withdraw</h2>
          <p>Claim a partial amount or use Max for the full settled withdrawal.</p>
          <AmountInput id="withdraw-claim" label="Claim assets" value={withdrawClaim} setValue={setWithdrawClaim} setMax={() => setWithdrawClaim(toInputAmount(maxWithdraw, decimals))} maxLabel={`Claimable ${formatTokenAmount(maxWithdraw, decimals, symbol)}`} />
          <button type="button" disabled={!isConfigured || isPending || (maxWithdraw ?? 0n) === 0n} onClick={() => submit('Claim withdraw', () => writeContractAsync({ address: vaultAddress as Address, abi: epochStagedErc7540VaultAbi, functionName: 'withdraw', args: [parseAmount(withdrawClaim), address as Address, address as Address] }))}>Claim withdraw</button>
        </article>
      </section>

      {message ? <section className="card status"><strong>Transaction status</strong><p>{message}</p></section> : null}
    </main>
  );
};
