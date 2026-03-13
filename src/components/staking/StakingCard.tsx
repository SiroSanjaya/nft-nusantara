import { useState } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatEther } from "viem";
import { useStake, useUnstake } from "@/hooks/useNFTContract";
import { toast } from "sonner";

interface StakingPoolData {
  id: number;
  name: string;
  apy: number;
  lockPeriod: string;
  totalStaked: bigint | number;
  status: "active" | "ended";
}

interface UserStakeData {
  index: number;
  amount: bigint;
  poolId: number;
  lockUntil: bigint;
  claimed: boolean;
  pendingReward?: bigint;
}

export default function StakingCard({
  pool,
  userStakes = [],
}: {
  pool: StakingPoolData;
  userStakes?: UserStakeData[];
}) {
  const [stakeAmount, setStakeAmount] = useState("");
  const { isConnected } = useAccount();
  const { stake, isPending: isStaking, isSuccess: stakeSuccess, error: stakeError } = useStake();
  const { unstake, isPending: isUnstaking } = useUnstake();

  const handleStake = () => {
    if (!stakeAmount || !isConnected) return;
    stake(pool.id, stakeAmount);
    toast.info("Transaksi staking dikirim ke blockchain...");
  };

  const handleUnstake = (stakeIndex: number) => {
    unstake(stakeIndex);
    toast.info("Transaksi unstake dikirim...");
  };

  if (stakeSuccess) {
    toast.success("Staking berhasil!");
    setStakeAmount("");
  }
  if (stakeError) {
    toast.error("Staking gagal: " + stakeError.message.slice(0, 80));
  }

  const poolStakes = userStakes.filter((s) => s.poolId === pool.id && !s.claimed);
  const myTotalStaked = poolStakes.reduce((sum, s) => sum + s.amount, BigInt(0));
  const totalRewards = poolStakes.reduce((sum, s) => sum + (s.pendingReward || BigInt(0)), BigInt(0));

  return (
    <div className="bg-card border border-border p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-sm text-foreground">{pool.name}</h3>
          <p className="text-xs text-muted-foreground font-body mt-1">Lock: {pool.lockPeriod}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-emas">{(pool.apy / 100).toFixed(1)}%</p>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">APY</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
        <div>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Total Staked</p>
          <p className="text-sm font-body text-foreground mt-1">
            {typeof pool.totalStaked === "bigint"
              ? parseFloat(formatEther(pool.totalStaked)).toFixed(4) + " ETH"
              : (pool.totalStaked / 1000000).toFixed(1) + "M TANAH"}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Stake Saya</p>
          <p className="text-sm font-body text-foreground mt-1">
            {myTotalStaked > BigInt(0) ? parseFloat(formatEther(myTotalStaked)).toFixed(4) + " ETH" : "0"}
          </p>
        </div>
      </div>

      {totalRewards > BigInt(0) && (
        <div className="bg-muted p-3 border border-border flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Reward</p>
            <p className="text-sm font-display text-emas">
              {parseFloat(formatEther(totalRewards)).toFixed(6)} ETH
            </p>
          </div>
        </div>
      )}

      {/* Active stakes with unstake buttons */}
      {poolStakes.map((s) => {
        const lockDate = new Date(Number(s.lockUntil) * 1000);
        const isLocked = lockDate > new Date();
        return (
          <div key={s.index} className="bg-muted p-3 border border-border flex items-center justify-between text-xs">
            <div>
              <span className="font-body text-foreground">
                {parseFloat(formatEther(s.amount)).toFixed(4)} ETH
              </span>
              <span className="text-muted-foreground ml-2">
                {isLocked ? `🔒 Locked until ${lockDate.toLocaleDateString()}` : "✓ Unlocked"}
              </span>
            </div>
            <button
              onClick={() => handleUnstake(s.index)}
              disabled={isLocked || isUnstaking}
              className="px-3 py-1.5 bg-primary text-primary-foreground font-display hover:opacity-90 transition-opacity duration-0 disabled:opacity-30"
            >
              {isUnstaking ? "..." : "Unstake"}
            </button>
          </div>
        );
      })}

      {!isConnected ? (
        <div className="flex flex-col items-center gap-2 py-2">
          <p className="text-xs text-muted-foreground font-body">Hubungkan wallet untuk staking</p>
          <ConnectButton showBalance={false} chainStatus="icon" accountStatus="address" />
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="number"
            step="0.001"
            placeholder="Jumlah ETH"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            className="flex-1 bg-muted border border-border px-3 py-2 text-sm font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <button
            onClick={handleStake}
            disabled={isStaking || !stakeAmount}
            className="px-6 py-2 bg-primary text-primary-foreground font-display text-xs hover:opacity-90 transition-opacity duration-0 disabled:opacity-50"
          >
            {isStaking ? "Staking..." : "Stake"}
          </button>
        </div>
      )}
    </div>
  );
}
