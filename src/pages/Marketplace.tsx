import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from "@/integrations/supabase/client";
import { nfts as mockNfts } from "@/lib/mock-data";

const collections = ["Semua", "Prasasti Nusantara", "Penjaga Gerbang", "Relik Sakral", "Geometri Sakral", "Makhluk Mitos"];
const rarities = ["Semua", "Common", "Rare", "Epic", "Legendary"];
const sortOptions = ["Terbaru", "Harga: Rendah-Tinggi", "Harga: Tinggi-Rendah"];

const rarityColors: Record<string, string> = {
  Common: "text-muted-foreground border-border",
  Rare: "text-primary border-primary",
  Epic: "text-terakota border-terakota",
  Legendary: "text-emas border-emas",
};

interface DBNft {
  id: string;
  name: string;
  image_url: string | null;
  price: number | null;
  currency: string | null;
  collection: string | null;
  rarity: string | null;
  is_listed: boolean | null;
  chain: string | null;
  created_at: string;
}

export default function Marketplace() {
  const [selectedCollection, setSelectedCollection] = useState("Semua");
  const [selectedRarity, setSelectedRarity] = useState("Semua");
  const [sortBy, setSortBy] = useState("Terbaru");
  const [searchQuery, setSearchQuery] = useState("");
  const [dbNfts, setDbNfts] = useState<DBNft[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("nfts")
      .select("id, name, image_url, price, currency, collection, rarity, is_listed, chain, created_at")
      .eq("is_listed", true)
      .then(({ data }) => {
        setDbNfts(data || []);
        setLoading(false);
      });
  }, []);

  // Combine DB NFTs with mock NFTs for display
  const allNfts = [
    ...dbNfts.map((n) => ({
      id: n.id,
      name: n.name,
      image: n.image_url || "/placeholder.svg",
      price: n.price || 0,
      currency: n.currency || "ETH",
      collection: n.collection || "—",
      rarity: (n.rarity || "Common") as string,
      chain: n.chain,
      isOnChain: !!n.chain,
      createdAt: n.created_at,
    })),
    ...mockNfts.map((n) => ({
      id: `mock-${n.id}`,
      name: n.name,
      image: n.image,
      price: n.price,
      currency: n.currency,
      collection: n.collection,
      rarity: n.rarity,
      chain: null as string | null,
      isOnChain: false,
      createdAt: "",
    })),
  ];

  const filtered = allNfts
    .filter((n) => selectedCollection === "Semua" || n.collection === selectedCollection)
    .filter((n) => selectedRarity === "Semua" || n.rarity === selectedRarity)
    .filter((n) => !searchQuery || n.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "Harga: Rendah-Tinggi") return a.price - b.price;
      if (sortBy === "Harga: Tinggi-Rendah") return b.price - a.price;
      return 0;
    });

  return (
    <AppLayout>
      <div className="p-8 md:p-16">
        <div className="mb-10">
          <h1 className="font-display text-3xl text-foreground">PASAR ARTEFAK</h1>
          <p className="text-muted-foreground font-body mt-2">Temukan dan koleksi artefak digital langka — on-chain & off-chain</p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Cari artefak..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md bg-muted border border-border px-4 py-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-6 mb-8 pb-8 border-b border-border">
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Koleksi</p>
            <div className="flex flex-wrap gap-2">
              {collections.map((c) => (
                <button key={c} onClick={() => setSelectedCollection(c)} className={`px-3 py-1.5 text-xs font-display border transition-colors duration-0 ${selectedCollection === c ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary hover:text-foreground"}`}>{c}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Kelangkaan</p>
            <div className="flex gap-2">
              {rarities.map((r) => (
                <button key={r} onClick={() => setSelectedRarity(r)} className={`px-3 py-1.5 text-xs font-display border transition-colors duration-0 ${selectedRarity === r ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary hover:text-foreground"}`}>{r}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Urutkan</p>
            <div className="flex gap-2">
              {sortOptions.map((s) => (
                <button key={s} onClick={() => setSortBy(s)} className={`px-3 py-1.5 text-xs font-body border transition-colors duration-0 ${sortBy === s ? "bg-secondary text-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}>{s}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <p className="text-xs text-muted-foreground font-body mb-6">
          {loading ? "Memuat..." : `${filtered.length} artefak ditemukan`}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((nft) => (
            <Link
              key={nft.id}
              to={nft.id.startsWith("mock-") ? `/nft/${nft.id.replace("mock-", "")}` : `/nft/${nft.id}`}
              className="group block bg-card border border-border hover:border-primary transition-colors duration-0"
            >
              <div className="aspect-square overflow-hidden relative">
                <img src={nft.image} alt={nft.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                {nft.isOnChain && (
                  <span className="absolute top-2 right-2 bg-emas/90 text-background text-[9px] font-display px-2 py-0.5">
                    ON-CHAIN
                  </span>
                )}
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground font-body">{nft.collection}</p>
                    <h3 className="font-display text-sm text-foreground mt-1">{nft.name}</h3>
                  </div>
                  <span className={`text-[10px] font-display px-2 py-1 border ${rarityColors[nft.rarity] || "text-muted-foreground border-border"}`}>
                    {nft.rarity}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <div>
                    <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Harga</p>
                    <p className="text-sm font-display text-emas">{nft.price} {nft.currency}</p>
                  </div>
                  {nft.chain && (
                    <span className="text-[10px] text-muted-foreground font-mono">{nft.chain}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="font-display text-lg text-muted-foreground">Tidak ada artefak ditemukan</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
