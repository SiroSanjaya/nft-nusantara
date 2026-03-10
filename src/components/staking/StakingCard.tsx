import { useState } from "react";
import type { StakingPool } from "@/lib/mock-data";

export default function StakingCard({ pool }: { pool: StakingPool }) {
  const [stakeAmount, setStakeAmount] = useState("");
  const [isStaking, setIsStaking] = useState(false);

  const handleStake = async () => {
    if (!stakeAmount) return;
    setIsStaking(true);
    await new Promise((r) => setTimeout(r, 2000));
    setIsStaking(false);
    setStakeAmount("");
  };

  return (
    <div className="bg-card border border-border p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-sm text-foreground">{pool.name}</h3>
          <p className="text-xs text-muted-foreground font-body mt-1">Lock: {pool.lockPeriod}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-emas">{pool.apy}%</p>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">APY</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
        <div>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Total Staked</p>
          <p className="text-sm font-body text-foreground mt-1">
            {(pool.totalStaked / 1000000).toFixed(1)}M TANAH
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Stake Saya</p>
          <p className="text-sm font-body text-foreground mt-1">{pool.myStake.toLocaleString()} TANAH</p>
        </div>
      </div>

      {pool.rewards > 0 && (
        <div className="bg-muted p-3 border border-border flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Reward</p>
            <p className="text-sm font-display text-emas">{pool.rewards} TANAH</p>
          </div>
          <button className="px-4 py-2 bg-primary text-primary-foreground font-display text-xs hover:opacity-90 transition-opacity duration-0">
            Klaim
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="number"
          placeholder="Jumlah TANAH"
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
    </div>
  );
}
