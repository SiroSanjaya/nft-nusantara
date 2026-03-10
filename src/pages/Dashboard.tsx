import AppLayout from "@/components/layout/AppLayout";
import NFTCard from "@/components/nft/NFTCard";
import { nfts, walletStats, stakingPools } from "@/lib/mock-data";

export default function Dashboard() {
  const ownedNfts = nfts.slice(0, 3);
  const activePools = stakingPools.filter((p) => p.myStake > 0);

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="font-display text-3xl text-foreground">DASHBOARD</h1>
            <p className="text-muted-foreground font-body mt-2">Ringkasan portfolio Anda</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-body">Wallet</p>
            <p className="text-sm font-mono text-foreground">0x1a2b...3c4d</p>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Saldo", value: `${walletStats.balance} ETH`, highlight: false },
            { label: "NFT Dimiliki", value: walletStats.nftsOwned.toString(), highlight: false },
            { label: "Nilai Total", value: `${walletStats.totalValue} ETH`, highlight: true },
            {
              label: "Perubahan 24j",
              value: `+${walletStats.portfolioChange}%`,
              highlight: true,
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border p-6">
              <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">{stat.label}</p>
              <p className={`font-display text-xl mt-2 ${stat.highlight ? "text-emas" : "text-foreground"}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Portfolio Chart Placeholder */}
        <div className="bg-card border border-border p-8 mb-10">
          <h2 className="font-display text-sm text-foreground mb-6">PERFORMA PORTFOLIO</h2>
          <div className="h-48 flex items-end gap-1">
            {[35, 42, 38, 55, 48, 62, 58, 72, 65, 80, 75, 88, 82, 95, 90, 78, 85, 92, 88, 95].map((h, i) => (
              <div
                key={i}
                className="flex-1 bg-primary/30 hover:bg-primary transition-colors duration-0"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[10px] text-muted-foreground font-body">
            <span>30 hari lalu</span>
            <span>Hari ini</span>
          </div>
        </div>

        {/* Active Staking */}
        <div className="mb-10">
          <h2 className="font-display text-sm text-foreground mb-6">STAKING AKTIF</h2>
          <div className="space-y-3">
            {activePools.map((pool) => (
              <div key={pool.id} className="bg-card border border-border p-4 flex items-center justify-between">
                <div>
                  <p className="font-display text-xs text-foreground">{pool.name}</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">{pool.lockPeriod}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-body text-foreground">{pool.myStake.toLocaleString()} TANAH</p>
                  <p className="text-[10px] text-muted-foreground font-body">Staked</p>
                </div>
                <div className="text-center">
                  <p className="font-display text-sm text-emas">{pool.apy}%</p>
                  <p className="text-[10px] text-muted-foreground font-body">APY</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-display text-emas">{pool.rewards} TANAH</p>
                  <p className="text-[10px] text-muted-foreground font-body">Reward</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* My NFTs */}
        <div>
          <h2 className="font-display text-sm text-foreground mb-6">ARTEFAK SAYA</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ownedNfts.map((nft) => (
              <NFTCard key={nft.id} nft={nft} />
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-10">
          <h2 className="font-display text-sm text-foreground mb-6">TRANSAKSI TERBARU</h2>
          <div className="bg-card border border-border">
            {[
              { type: "Beli", item: "Wajah Kala", amount: "-2.5 ETH", time: "2 jam lalu", status: "Sukses" },
              { type: "Stake", item: "Kolam Terakota", amount: "-5,000 TANAH", time: "5 jam lalu", status: "Sukses" },
              { type: "Reward", item: "Kolam Andesit", amount: "+125 TANAH", time: "1 hari lalu", status: "Sukses" },
              { type: "Jual", item: "Naga Kecil", amount: "+1.2 ETH", time: "2 hari lalu", status: "Sukses" },
              { type: "Mint", item: "Mandala Api", amount: "-0.5 ETH", time: "3 hari lalu", status: "Sukses" },
            ].map((tx, i) => (
              <div key={i} className="flex items-center justify-between p-4 border-b border-border last:border-0 text-xs font-body">
                <span className="text-foreground w-20">{tx.type}</span>
                <span className="text-foreground flex-1">{tx.item}</span>
                <span className={`w-32 text-right ${tx.amount.startsWith("+") ? "text-emas" : "text-muted-foreground"}`}>
                  {tx.amount}
                </span>
                <span className="text-muted-foreground w-24 text-right">{tx.time}</span>
                <span className="text-primary w-16 text-right">{tx.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
