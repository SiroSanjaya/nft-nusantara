import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { parseEther } from "viem";
import { sepolia } from "wagmi/chains";
import { NFT_CONTRACT_ABI, NFT_CONTRACT_ADDRESS } from "@/lib/contracts";

export function useNFTMint() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const mint = (tokenURI: string, priceEth?: string) => {
    if (!address) return;
    writeContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: NFT_CONTRACT_ABI,
      functionName: "mint",
      args: [address, tokenURI],
      value: priceEth ? parseEther(priceEth) : undefined,
      chain: sepolia,
      account: address,
    });
  };

  return { mint, hash, isPending, isConfirming, isSuccess, error };
}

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
