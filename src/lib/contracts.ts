// Demo Sepolia contract addresses (replace with your deployed contracts)
export const STAKING_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000" as const;
export const NFT_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000" as const;
export const TOKEN_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

export const ERC20_ABI = [
  { inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], name: "approve", outputs: [{ name: "", type: "bool" }], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "account", type: "address" }], name: "balanceOf", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }], name: "allowance", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "decimals", outputs: [{ name: "", type: "uint8" }], stateMutability: "view", type: "function" },
  { inputs: [], name: "symbol", outputs: [{ name: "", type: "string" }], stateMutability: "view", type: "function" },
] as const;

export const STAKING_ABI = [
  { inputs: [{ name: "poolId", type: "uint256" }, { name: "amount", type: "uint256" }], name: "stake", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "poolId", type: "uint256" }], name: "unstake", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "poolId", type: "uint256" }], name: "claimRewards", outputs: [], stateMutability: "nonpayable", type: "function" },
  { inputs: [{ name: "poolId", type: "uint256" }, { name: "user", type: "address" }], name: "getStakeInfo", outputs: [{ name: "amount", type: "uint256" }, { name: "rewards", type: "uint256" }, { name: "stakedAt", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "poolId", type: "uint256" }], name: "getPoolInfo", outputs: [{ name: "totalStaked", type: "uint256" }, { name: "apy", type: "uint256" }, { name: "lockPeriod", type: "uint256" }], stateMutability: "view", type: "function" },
] as const;

export const NFT_ABI = [
  { inputs: [{ name: "to", type: "address" }, { name: "tokenURI", type: "string" }], name: "mint", outputs: [{ name: "", type: "uint256" }], stateMutability: "payable", type: "function" },
  { inputs: [{ name: "owner", type: "address" }], name: "balanceOf", outputs: [{ name: "", type: "uint256" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "tokenId", type: "uint256" }], name: "ownerOf", outputs: [{ name: "", type: "address" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "tokenId", type: "uint256" }], name: "tokenURI", outputs: [{ name: "", type: "string" }], stateMutability: "view", type: "function" },
  { inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "tokenId", type: "uint256" }], name: "transferFrom", outputs: [], stateMutability: "nonpayable", type: "function" },
] as const;
