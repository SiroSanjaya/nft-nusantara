import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { nfts } from "@/lib/mock-data";
import { useNFTBuy } from "@/hooks/useNFTContract";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { toast } from "sonner";

export default function NFTDetail() {
  const { id } = useParams();
  const nft = nfts.find((n) => n.id === id);
  const [onChain, setOnChain] = useState(false);
  const [offChainBuying, setOffChainBuying] = useState(false);
  const [bought, setBought] = useState(false);

  const { address, isConnected } = useAccount();
  const { buy, isPending, isConfirming, isSuccess, error } = useNFTBuy();

  // Off-chain mock buy
  const handleOffChainBuy = async () => {
    setOffChainBuying(true);
    await new Promise((r) => setTimeout(r, 2500));
    setOffChainBuying(false);
    setBought(true);
    toast.success("Artefak berhasil diperoleh!");
  };

  // On-chain buy
  const handleOnChainBuy = () => {
    if (!isConnected || !nft) return;
    buy(BigInt(nft.id), String(nft.price));
    toast.info("Transaksi dikirim ke blockchain...");
  };

  // Watch for on-chain success
  if (isSuccess && !bought) {
    setBought(true);
    toast.success("Artefak berhasil diperoleh on-chain!");
  }

  if (error && !bought) {
    toast.error("Transaksi gagal: " + error.message.slice(0, 80));
  }

  const isBuying = offChainBuying || isPending || isConfirming;

  const rarityColors: Record<string, string> = {
    Common: "text-muted-foreground border-border",
    Rare: "text-primary border-primary",
    Epic: "text-terakota border-terakota",
    Legendary: "text-emas border-emas",
  };

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <Link to="/marketplace" className="text-xs text-primary font-display hover:opacity-80 mb-8 inline-block">
          ← KEMBALI KE PASAR
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-6">
          {/* Image */}
          <div className="relative">
            {isBuying && (
              <div className="absolute inset-0 bg-andesit z-10 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 border-2 border-emas mx-auto mb-4 animate-pulse-glow" />
                  <p className="font-display text-sm text-emas">Mengeskavasi...</p>
                  <p className="text-xs text-muted-foreground font-body mt-2">Menunggu konfirmasi blockchain</p>
                </div>
              </div>
            )}
            <img src={nft.image} alt={nft.name} className="w-full aspect-square object-cover" />
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <p className="text-xs text-muted-foreground font-body">{nft.collection}</p>
              <h1 className="font-display text-3xl text-foreground mt-2">{nft.name}</h1>
              <span className={`inline-block text-xs font-display px-3 py-1 border mt-3 ${rarityColors[nft.rarity]}`}>
                {nft.rarity}
              </span>
            </div>

            <p className="text-sm text-muted-foreground font-body leading-relaxed">{nft.description}</p>

            {/* Creator */}
            <div className="bg-card border border-border p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-muted" />
              <div>
                <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Kreator</p>
                <p className="text-sm font-body text-foreground">{nft.creator}</p>
                <p className="text-xs text-muted-foreground font-mono">{nft.creatorAddress}</p>
              </div>
            </div>

            {/* Price & Buy */}
            <div className="bg-card border border-border p-6">
              <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Harga Saat Ini</p>
              <p className="font-display text-3xl text-emas mt-2">
                {nft.price} {nft.currency}
              </p>

              {/* Mode toggle */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setOnChain(false)}
                  className={`flex-1 py-2 text-xs font-display border transition-colors ${
                    !onChain ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  OFF-CHAIN
                </button>
                <button
                  onClick={() => setOnChain(true)}
                  className={`flex-1 py-2 text-xs font-display border transition-colors ${
                    onChain ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  ON-CHAIN (SEPOLIA)
                </button>
              </div>

              {bought ? (
                <div className="mt-6 p-4 border border-emas bg-muted text-center">
                  <p className="font-display text-sm text-emas">ARTEFAK BERHASIL DIPEROLEH! ✓</p>
                </div>
              ) : onChain ? (
                !isConnected ? (
                  <div className="mt-6 flex flex-col items-center gap-3">
                    <p className="text-xs text-muted-foreground font-body">Hubungkan wallet untuk membeli on-chain</p>
                    <ConnectButton />
                  </div>
                ) : (
                  <button
                    onClick={handleOnChainBuy}
                    disabled={isBuying}
                    className="w-full mt-6 py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90 transition-opacity duration-0 disabled:opacity-50"
                  >
                    {isPending ? "MENUNGGU WALLET..." : isConfirming ? "MENGONFIRMASI..." : "BELI ON-CHAIN"}
                  </button>
                )
              ) : (
                <button
                  onClick={handleOffChainBuy}
                  disabled={isBuying}
                  className="w-full mt-6 py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90 transition-opacity duration-0 disabled:opacity-50"
                >
                  {offChainBuying ? "MENGESKAVASI..." : "BELI ARTEFAK"}
                </button>
              )}
            </div>

            {/* Attributes */}
            <div>
              <h3 className="font-display text-sm text-foreground mb-4">ATRIBUT</h3>
              <div className="grid grid-cols-3 gap-3">
                {nft.attributes.map((attr) => (
                  <div key={attr.trait} className="bg-card border border-border p-3 text-center">
                    <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">
                      {attr.trait}
                    </p>
                    <p className="text-sm font-display text-foreground mt-1">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity */}
            <div>
              <h3 className="font-display text-sm text-foreground mb-4">AKTIVITAS</h3>
              <div className="space-y-2">
                {[
                  { event: "Listed", from: nft.creator, price: `${nft.price} ETH`, time: "2 jam lalu" },
                  { event: "Transfer", from: "0x4f5g...6h7i", price: "—", time: "1 hari lalu" },
                  { event: "Minted", from: nft.creator, price: "—", time: "3 hari lalu" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-border text-xs font-body">
                    <span className="text-foreground">{item.event}</span>
                    <span className="text-muted-foreground">{item.from}</span>
                    <span className="text-emas">{item.price}</span>
                    <span className="text-muted-foreground">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
