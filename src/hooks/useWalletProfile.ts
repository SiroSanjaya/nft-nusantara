import { useEffect } from "react";
import { useAccount } from "wagmi";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Syncs the connected wallet address to the user's Supabase profile.
 * Call this hook once in a top-level authenticated layout.
 */
export function useWalletProfile() {
  const { address, isConnected } = useAccount();
  const { user, profile, updateProfile } = useAuth();

  useEffect(() => {
    if (!user || !isConnected || !address) return;
    // Only update if wallet changed
    if (profile?.wallet_address === address) return;

    updateProfile({ wallet_address: address }).catch(console.error);
  }, [user, isConnected, address, profile?.wallet_address]);

  return { address, isConnected };
}
