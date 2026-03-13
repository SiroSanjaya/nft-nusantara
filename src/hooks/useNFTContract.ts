import { useWriteContract, useWaitForTransactionReceipt, useReadContract, useAccount } from "wagmi";
import { parseEther, formatEther } from "viem";
import { sepolia } from "wagmi/chains";
import { NFT_CONTRACT_ABI, NFT_CONTRACT_ADDRESS, STAKING_CONTRACT_ABI, STAKING_CONTRACT_ADDRESS } from "@/lib/contracts";

// ─── NFT Mint ───
export function useNFTMint() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const mint = (tokenURI: string, _priceEth?: string) => {
    if (!address) return;
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "mint",
      args: [address, tokenURI],
      value: parseEther("0.001"), // mintFee
      chain: sepolia,
      account: address,
    });
  };

  return { mint, hash, isPending, isConfirming, isSuccess, error };
}

// ─── NFT Buy ───
export function useNFTBuy() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const buy = (tokenId: bigint, priceEth: string) => {
    if (!address) return;
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "buy",
      args: [tokenId],
      value: parseEther(priceEth),
      chain: sepolia,
      account: address,
    });
  };

  return { buy, hash, isPending, isConfirming, isSuccess, error };
}

// ─── NFT List for Sale ───
export function useNFTList() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const list = (tokenId: bigint, priceEth: string) => {
    if (!address) return;
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "listForSale",
      args: [tokenId, parseEther(priceEth)],
      chain: sepolia,
      account: address,
    });
  };

  return { list, hash, isPending, isConfirming, isSuccess, error };
}

// ─── NFT Unlist ───
export function useNFTUnlist() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const unlist = (tokenId: bigint) => {
    if (!address) return;
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "unlist",
      args: [tokenId],
      chain: sepolia,
      account: address,
    });
  };

  return { unlist, hash, isPending, isConfirming, isSuccess, error };
}

// ─── Read: NFT Listing ───
export function useNFTListing(tokenId: bigint | undefined) {
  return useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "listings",
    args: tokenId !== undefined ? [tokenId] : undefined,
    query: { enabled: tokenId !== undefined },
  });
}

// ─── Read: Mint Fee ───
export function useMintFee() {
  const { data } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_CONTRACT_ABI,
    functionName: "mintFee",
  });
  return data ? formatEther(data as bigint) : "0.001";
}

// ─── Staking: Stake ───
export function useStake() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const stake = (poolId: number, amountEth: string) => {
    if (!address) return;
    writeContract({
      address: STAKING_CONTRACT_ADDRESS,
      abi: STAKING_CONTRACT_ABI,
      functionName: "stake",
      args: [BigInt(poolId)],
      value: parseEther(amountEth),
      chain: sepolia,
      account: address,
    });
  };

  return { stake, hash, isPending, isConfirming, isSuccess, error };
}

// ─── Staking: Unstake ───
export function useUnstake() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const unstake = (stakeIndex: number) => {
    if (!address) return;
    writeContract({
      address: STAKING_CONTRACT_ADDRESS,
      abi: STAKING_CONTRACT_ABI,
      functionName: "unstake",
      args: [BigInt(stakeIndex)],
      chain: sepolia,
      account: address,
    });
  };

  return { unstake, hash, isPending, isConfirming, isSuccess, error };
}

// ─── Read: User Stakes ───
export function useUserStakes() {
  const { address } = useAccount();
  return useReadContract({
    address: STAKING_CONTRACT_ADDRESS,
    abi: STAKING_CONTRACT_ABI,
    functionName: "getUserStakes",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });
}

// ─── Read: Pool Info ───
export function useStakingPool(poolId: number) {
  return useReadContract({
    address: STAKING_CONTRACT_ADDRESS,
    abi: STAKING_CONTRACT_ABI,
    functionName: "pools",
    args: [BigInt(poolId)],
  });
}

// ─── Read: Pool Count ───
export function usePoolCount() {
  return useReadContract({
    address: STAKING_CONTRACT_ADDRESS,
    abi: STAKING_CONTRACT_ABI,
    functionName: "getPoolCount",
  });
}

// ─── Read: Pending Reward ───
export function usePendingReward(stakeIndex: number) {
  const { address } = useAccount();
  return useReadContract({
    address: STAKING_CONTRACT_ADDRESS,
    abi: STAKING_CONTRACT_ABI,
    functionName: "getPendingReward",
    args: address ? [address, BigInt(stakeIndex)] : undefined,
    query: { enabled: !!address },
  });
}
