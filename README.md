# K3 Vaults UI

Public user interface for ERC-7540 epoch-staged vaults.

This repository is intentionally public. It should contain only user-facing vault flows and public configuration. Do not commit private deployment credentials, admin-only API keys, or Safe service secrets.

## Product scope

The app lets vault users connect a wallet and manage async vault requests against contracts generated from the current `K3-Capital/erc7540-wrapper` main branch artifacts, not the older deployed addresses currently listed in that repository README.

Initial flows:

- connect wallet on the configured testnet/fork environment;
- show vault, asset, epoch, balance, allowance, pending request, and claimable state;
- approve asset spending and submit deposit requests;
- submit redeem/withdraw requests for shares;
- claim settled deposit and redeem outcomes after the back office closes and settles epochs;
- show transaction status and explorer/Safe links where applicable.

## Initial repo-name decision

Chosen name: `k3-vaults-ui`.

Other names considered:

- `k3-vault-portal` — friendlier product name, but less explicit that this repo may support multiple vaults.
- `k3-erc7540-ui` — technically precise, but too implementation-specific for users.
- `k3-vaults-frontend` — clear, but longer than `k3-vaults-ui`.

## Implementation principles

- Keep the first version simple; avoid unnecessary branching/role complexity.
- Generate ABI/types in this repo from the current `erc7540-wrapper` main branch artifacts.
- Do not rely on the README deployment table from `erc7540-wrapper`; those contracts may not match the current implementation.
- Prefer environment-driven contract addresses and chain config.
- Target a testnet environment backed by an Ethereum fork for initial testing.
- Use the same wallet stack K3 uses in `dibor-app`: RainbowKit, wagmi, viem, and TanStack Query.
- Expose both Max shortcuts and partial amount inputs for deposit and withdraw request/claim flows.
- Operator approval UX is intentionally out of v1 scope.

## Development

```shell
bun install
bun run generate:abis # requires ../erc7540-wrapper/out after forge build, or set ERC7540_WRAPPER_DIR
bun run dev
```

Copy `.env.example` to `.env.local` and set the public fork/testnet RPC, chain id, WalletConnect project id, and vault address.

See [`docs/implementation-plan.md`](docs/implementation-plan.md) for the full build plan.
