# K3 Vaults UI implementation plan

## Goal

Build a public web app where users can deposit into and withdraw from K3 ERC-7540 epoch-staged vaults. The app should present the async request lifecycle clearly: request now, wait for epoch settlement, then claim.

## Confirmed decisions

- Repository visibility: public.
- Contract source: current `K3-Capital/erc7540-wrapper` main branch artifacts, not the currently deployed contracts listed in the wrapper README.
- ABI/types: generated inside this repository.
- Branching/product complexity: keep minimal initially; add richer branching or multi-flow variants later.
- Environment: testnet deployment backed by an Ethereum fork for testing before production.
- Wallet connector stack: match `K3-Capital/dibor-app` with RainbowKit, wagmi, viem, and TanStack Query.
- Deposit and withdraw UX: expose both Max shortcuts and partial amount inputs.
- Operator approvals: not needed for v1.

## Recommended stack

- TypeScript web app.
- EVM reads/writes with `viem` and `wagmi`.
- Wallet connection with RainbowKit's K3-approved connector set, matching `dibor-app`.
- Build/package tooling can be selected during scaffold; use the team's preferred frontend package manager (`bun`).

## Contract interactions

Generate type-safe clients from the current wrapper ABI for at least:

- `asset()`
- `share()`
- `currentEpochId()`
- `frozenEpochId()`
- `staging()`
- `pendingDepositRequest(requestId, controller)`
- `claimableDepositRequest(requestId, controller)`
- `pendingRedeemRequest(requestId, controller)`
- `claimableRedeemRequest(requestId, controller)`
- `maxDeposit(controller)`
- `maxMint(controller)`
- `maxWithdraw(controller)`
- `maxRedeem(controller)`
- `requestDeposit(assets, controller, owner)`
- `requestRedeem(shares, controller, owner)`
- `deposit(assets, receiver, controller)`
- `mint(shares, receiver, controller)`
- `withdraw(assets, receiver, controller)`
- `redeem(shares, receiver, controller)`
- `setOperator(operator, approved)` if operator UX is included in v1.

Also generate/read the underlying ERC-20 ABI for balances, decimals, allowances, and approval.

## Screens/pages

1. **Vault dashboard**
   - connected wallet and network status;
   - configured vault address and asset;
   - current epoch and frozen epoch;
   - share/asset balances;
   - pending and claimable request summary.

2. **Deposit request**
   - amount input in asset units;
   - allowance check and approval transaction;
   - `requestDeposit` transaction;
   - explicit copy: shares are not minted until epoch settlement.

3. **Withdraw/redeem request**
   - share balance and amount input;
   - allowance path if spender differs from owner;
   - `requestRedeem` transaction;
   - explicit copy: assets are not available until epoch settlement.

4. **Claims**
   - show claimable deposit assets/shares and redeem shares/assets;
   - default to max/full claim while still allowing partial claim amounts;
   - submit `deposit` and `withdraw` as the opinionated v1 claim paths.

5. **History/status**
   - event-derived request list if an indexer/RPC log reads are available;
   - otherwise show current/latest request IDs and direct-call status.

## Validation and UX guardrails

- Block unsupported networks.
- Never hardcode production contract addresses in source; keep them in typed environment/config.
- Show user-facing distinction between pending vs claimable.
- Detect paused/no-claim state via max methods returning zero and show helpful explanations.
- Format token amounts by decimals; avoid raw integer presentation.
- Warn when a request is in the frozen epoch and awaiting settlement.
- Avoid showing stale README deployment addresses.

## Testing plan

- Unit tests for amount formatting, validation, and state derivation.
- Component tests for pending/claimable state messaging.
- Integration tests against a local or hosted fork using the current `erc7540-wrapper` main branch contracts.
- End-to-end happy paths:
  1. approve + request deposit;
  2. back office settles epoch;
  3. user claims deposit;
  4. user requests redeem;
  5. back office settles epoch;
  6. user claims assets.

## Open implementation follow-ups

- Decide whether event history needs a hosted indexer or RPC log reads are enough for the testnet fork.
