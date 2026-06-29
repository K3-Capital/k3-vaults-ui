import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const wrapperDir = process.env.ERC7540_WRAPPER_DIR ?? path.resolve(repoRoot, '..', 'erc7540-wrapper');
const artifactPath = path.join(wrapperDir, 'out', 'EpochStagedERC7540Vault.sol', 'EpochStagedERC7540Vault.json');
const artifact = JSON.parse(await readFile(artifactPath, 'utf8'));
const content = `/* eslint-disable */
// Generated from K3-Capital/erc7540-wrapper main branch.
// Regenerate with: bun run generate:abis

export const epochStagedErc7540VaultAbi = ${JSON.stringify(artifact.abi)} as const;
`;
const outputDir = path.join(repoRoot, 'src', 'generated');
await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, 'abis.ts'), content);
console.log(`Wrote ${path.relative(repoRoot, path.join(outputDir, 'abis.ts'))}`);
