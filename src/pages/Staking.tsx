import AppLayout from "@/components/layout/AppLayout";
import StakingCard from "@/components/staking/StakingCard";
import { stakingPools, walletStats } from "@/lib/mock-data";

export default function Staking() {
  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <h1 className="font-display text-3xl text-foreground">STAKING</h1>
        <p className="text-muted-foreground font-body mt-2">Stake token TANAH dan dapatkan reward</p>

        {/* Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-10">
          {[
            { label: "Total Staked", value: "13.15M TANAH", highlight: false },
            { label: "Total Reward Saya", value: `${walletStats.stakingRewards} TANAH`, highlight: true },
            { label: "APY Tertinggi", value: "120.5%", highlight: true },
            { label: "Kolam Aktif", value: stakingPools.filter((p) => p.status === "active").length.toString(), highlight: false },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border p-6">
              <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">{stat.label}</p>
              <p className={`font-display text-xl mt-2 ${stat.highlight ? "text-emas" : "text-foreground"}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Pools */}
        <div className="mt-10">
          <h2 className="font-display text-lg text-foreground mb-6">KOLAM STAKING</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {stakingPools.map((pool) => (
              <StakingCard key={pool.id} pool={pool} />
            ))}
          </div>
        </div>

        {/* How it works */}
        <div className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-lg text-foreground mb-8">CARA KERJA</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Hubungkan Wallet", desc: "Sambungkan wallet Web3 Anda ke platform" },
              { step: "02", title: "Pilih Kolam", desc: "Pilih kolam staking sesuai profil risiko Anda" },
              { step: "03", title: "Stake & Earn", desc: "Stake token TANAH dan dapatkan reward otomatis" },
            ].map((item) => (
              <div key={item.step} className="space-y-3">
                <span className="font-display text-4xl text-andesit">{item.step}</span>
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
