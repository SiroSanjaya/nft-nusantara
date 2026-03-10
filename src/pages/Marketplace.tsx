import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import NFTCard from "@/components/nft/NFTCard";
import { nfts } from "@/lib/mock-data";

const collections = ["All", "Prasasti Nusantara", "Penjaga Gerbang", "Relik Sakral", "Geometri Sakral", "Makhluk Mitos"];
const rarities = ["All", "Common", "Rare", "Epic", "Legendary"];
const sortOptions = ["Latest", "Price: Low-High", "Price: High-Low", "Most Popular"];

export default function Marketplace() {
  const [selectedCollection, setSelectedCollection] = useState("All");
  const [selectedRarity, setSelectedRarity] = useState("All");
  const [sortBy, setSortBy] = useState("Latest");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = nfts
    .filter((n) => selectedCollection === "All" || n.collection === selectedCollection)
    .filter((n) => selectedRarity === "All" || n.rarity === selectedRarity)
    .filter((n) => !searchQuery || n.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "Price: Low-High") return a.price - b.price;
      if (sortBy === "Price: High-Low") return b.price - a.price;
      if (sortBy === "Most Popular") return b.likes - a.likes;
      return 0;
    });

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <div className="mb-10">
          <h1 className="font-display text-3xl text-foreground">ARTIFACT MARKET</h1>
          <p className="text-muted-foreground font-body mt-2">Discover and collect rare digital artifacts</p>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search artifacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md bg-muted border border-border px-4 py-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-6 mb-8 pb-8 border-b border-border">
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Collection</p>
            <div className="flex flex-wrap gap-2">
              {collections.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCollection(c)}
                  className={`px-3 py-1.5 text-xs font-display border transition-colors duration-0 ${
                    selectedCollection === c
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Rarity</p>
            <div className="flex gap-2">
              {rarities.map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRarity(r)}
                  className={`px-3 py-1.5 text-xs font-display border transition-colors duration-0 ${
                    selectedRarity === r
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Sort By</p>
            <div className="flex gap-2">
              {sortOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setSortBy(s)}
                  className={`px-3 py-1.5 text-xs font-body border transition-colors duration-0 ${
                    sortBy === s
                      ? "bg-secondary text-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground font-body mb-6">{filtered.length} artifacts found</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="font-display text-lg text-muted-foreground">No artifacts found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
