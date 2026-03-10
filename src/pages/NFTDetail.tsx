import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { useAccount } from "wagmi";
import AppLayout from "@/components/layout/AppLayout";
import { nfts } from "@/lib/mock-data";

export default function NFTDetail() {
  const { id } = useParams();
  const nft = nfts.find((n) => n.id === id);
  const [isBuying, setIsBuying] = useState(false);
  const [bought, setBought] = useState(false);
  const { isConnected } = useAccount();

  if (!nft) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-screen">
          <p className="font-display text-foreground">Artifact not found</p>
        </div>
      </AppLayout>
    );
  }

  const handleBuy = async () => {
    if (!isConnected) return;
    setIsBuying(true);
    await new Promise((r) => setTimeout(r, 2500));
    setIsBuying(false);
    setBought(true);
  };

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
          ← BACK TO MARKET
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-6">
          <div className="relative">
            {isBuying && (
              <div className="absolute inset-0 bg-andesit z-10 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 border-2 border-emas mx-auto mb-4 animate-pulse-glow" />
                  <p className="font-display text-sm text-emas">Excavating...</p>
                  <p className="text-xs text-muted-foreground font-body mt-2">Waiting for blockchain confirmation</p>
                </div>
              </div>
            )}
            <img src={nft.image} alt={nft.name} className="w-full aspect-square object-cover" />
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-xs text-muted-foreground font-body">{nft.collection}</p>
              <h1 className="font-display text-3xl text-foreground mt-2">{nft.name}</h1>
              <span className={`inline-block text-xs font-display px-3 py-1 border mt-3 ${rarityColors[nft.rarity]}`}>
                {nft.rarity}
              </span>
            </div>

            <p className="text-sm text-muted-foreground font-body leading-relaxed">{nft.description}</p>

            <div className="bg-card border border-border p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-muted" />
              <div>
                <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Creator</p>
                <p className="text-sm font-body text-foreground">{nft.creator}</p>
                <p className="text-xs text-muted-foreground font-mono">{nft.creatorAddress}</p>
              </div>
            </div>

            <div className="bg-card border border-border p-6">
              <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Current Price</p>
              <p className="font-display text-3xl text-emas mt-2">
                {nft.price} {nft.currency}
              </p>

              {bought ? (
                <div className="mt-6 p-4 border border-emas bg-muted text-center">
                  <p className="font-display text-sm text-emas">ARTIFACT ACQUIRED! ✓</p>
                </div>
              ) : !isConnected ? (
                <p className="mt-6 text-sm text-muted-foreground font-body text-center py-4 border border-border">
                  Connect your wallet to purchase
                </p>
              ) : (
                <button
                  onClick={handleBuy}
                  disabled={isBuying}
                  className="w-full mt-6 py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90 transition-opacity duration-0 disabled:opacity-50"
                >
                  {isBuying ? "EXCAVATING..." : "BUY ARTIFACT"}
                </button>
              )}
            </div>

            <div>
              <h3 className="font-display text-sm text-foreground mb-4">ATTRIBUTES</h3>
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

            <div>
              <h3 className="font-display text-sm text-foreground mb-4">ACTIVITY</h3>
              <div className="space-y-2">
                {[
                  { event: "Listed", from: nft.creator, price: `${nft.price} ETH`, time: "2 hours ago" },
                  { event: "Transfer", from: "0x4f5g...6h7i", price: "—", time: "1 day ago" },
                  { event: "Minted", from: nft.creator, price: "—", time: "3 days ago" },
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
