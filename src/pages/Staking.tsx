import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatEther } from "viem";
import AppLayout from "@/components/layout/AppLayout";
import StakingCard from "@/components/staking/StakingCard";
import { usePoolCount, useStakingPool, useUserStakes } from "@/hooks/useNFTContract";

const POOL_LOCK_LABELS = ["30 Hari", "90 Hari", "180 Hari", "7 Hari"];

function PoolLoader({ poolId, userStakes }: { poolId: number; userStakes: any[] }) {
  const { data } = useStakingPool(poolId);

  if (!data) return null;
  const [name, apy, , totalStaked, active] = data as [string, bigint, bigint, bigint, boolean];

  return (
    <StakingCard
      pool={{
        id: poolId,
        name,
        apy: Number(apy),
        lockPeriod: POOL_LOCK_LABELS[poolId] || "—",
        totalStaked,
        status: active ? "active" : "ended",
      }}
      userStakes={userStakes
        .map((s: any, i: number) => ({
          index: i,
          amount: s.amount,
          poolId: Number(s.poolId),
          lockUntil: s.lockUntil,
          claimed: s.claimed,
        }))
        .filter((s: any) => s.poolId === poolId)}
    />
  );
}

export default function Staking() {
  const { isConnected } = useAccount();
  const { data: poolCount } = usePoolCount();
  const { data: userStakesData } = useUserStakes();

  const count = poolCount ? Number(poolCount) : 4;
  const userStakes = (userStakesData as any[]) || [];

  const totalStakedByUser = userStakes
    .filter((s: any) => !s.claimed)
    .reduce((sum: bigint, s: any) => sum + (s.amount as bigint), BigInt(0));

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-3xl text-foreground">STAKING</h1>
            <p className="text-muted-foreground font-body mt-2">Stake ETH di blockchain Sepolia dan dapatkan reward</p>
          </div>
          {!isConnected && <ConnectButton showBalance={false} chainStatus="icon" />}
        </div>

        {/* Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
          <div className="bg-card border border-border p-6">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Total Staked Saya</p>
            <p className="font-display text-xl text-emas mt-2">
              {totalStakedByUser > BigInt(0)
                ? parseFloat(formatEther(totalStakedByUser)).toFixed(4) + " ETH"
                : "0 ETH"}
            </p>
          </div>
          <div className="bg-card border border-border p-6">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Posisi Aktif</p>
            <p className="font-display text-xl text-foreground mt-2">
              {userStakes.filter((s: any) => !s.claimed).length}
            </p>
          </div>
          <div className="bg-card border border-border p-6">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Kolam Tersedia</p>
            <p className="font-display text-xl text-foreground mt-2">{count}</p>
          </div>
        </div>

        {/* Pools */}
        <div className="mt-10">
          <h2 className="font-display text-lg text-foreground mb-6">KOLAM STAKING (ON-CHAIN)</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: count }, (_, i) => (
              <PoolLoader key={i} poolId={i} userStakes={userStakes} />
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-lg text-foreground mb-8">CARA KERJA</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Hubungkan Wallet", desc: "Sambungkan wallet MetaMask ke Sepolia testnet" },
              { step: "02", title: "Pilih Kolam & Stake", desc: "Pilih kolam, masukkan jumlah ETH, konfirmasi di wallet" },
              { step: "03", title: "Unstake & Klaim", desc: "Setelah lock period selesai, unstake untuk mendapatkan reward" },
            ].map((item) => (
              <div key={item.step} className="space-y-3">
                <span className="font-display text-4xl text-muted">{item.step}</span>
                <h3 className="font-display text-sm text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground font-body">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
