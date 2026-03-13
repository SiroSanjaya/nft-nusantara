# TANAH NFT — Smart Contract Deployment Guide

## Prerequisites
- MetaMask wallet with Sepolia ETH (get free ETH from https://sepoliafaucet.com)
- Access to https://remix.ethereum.org

## Step 1: Deploy TanahNFT (ERC721)

1. Open [Remix IDE](https://remix.ethereum.org)
2. Create file `TanahNFT.sol`, paste contents from `contracts/TanahNFT.sol`
3. In Compiler tab: Select Solidity **0.8.20**, enable optimization
4. In Deploy tab:
   - Environment: **Injected Provider - MetaMask** (switch to Sepolia)
   - Click **Deploy**
5. Copy the deployed contract address

## Step 2: Deploy TanahStaking

1. Create file `TanahStaking.sol`, paste contents from `contracts/TanahStaking.sol`
2. Compile & Deploy same way
3. **Important**: Send some Sepolia ETH to the staking contract for reward payouts
4. Copy the deployed contract address

## Step 3: Update Frontend

Edit `src/lib/contracts.ts`:

```typescript
export const NFT_CONTRACT_ADDRESS = "0xYOUR_NFT_CONTRACT_ADDRESS" as const;
export const STAKING_CONTRACT_ADDRESS = "0xYOUR_STAKING_CONTRACT_ADDRESS" as const;
```

## Step 4: Test

1. Connect wallet on the site
2. Try minting an NFT (costs 0.001 Sepolia ETH)
3. Try listing and buying NFTs
4. Try staking ETH in different pools

## Contract Features

### TanahNFT
- `mint(to, tokenURI)` — Mint new NFT (0.001 ETH fee)
- `listForSale(tokenId, price)` — List NFT on marketplace
- `buy(tokenId)` — Buy listed NFT
- `unlist(tokenId)` — Remove listing

### TanahStaking
- `stake(poolId)` — Stake ETH in a pool (payable)
- `unstake(stakeIndex)` — Unstake + claim rewards after lock period
- 4 default pools: Terakota (45.2%), Andesit (28.7%), Emas (120.5%), Genesis (15%)
