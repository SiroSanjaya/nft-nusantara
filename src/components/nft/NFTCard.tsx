import { Link } from "react-router-dom";
import type { NFTItem } from "@/lib/mock-data";

const rarityColors: Record<string, string> = {
  Common: "text-muted-foreground border-border",
  Rare: "text-primary border-primary",
  Epic: "text-terakota border-terakota",
  Legendary: "text-emas border-emas",
};

export default function NFTCard({ nft }: { nft: NFTItem }) {
  return (
    <Link
      to={`/nft/${nft.id}`}
      className="group block bg-card border border-border hover:border-primary transition-colors duration-0"
    >
      {/* Image */}
      <div className="aspect-square overflow-hidden">
        <img
          src={nft.image}
          alt={nft.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground font-body">{nft.collection}</p>
            <h3 className="font-display text-sm text-foreground mt-1">{nft.name}</h3>
          </div>
          <span className={`text-[10px] font-display px-2 py-1 border ${rarityColors[nft.rarity]}`}>
            {nft.rarity}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div>
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Harga</p>
            <p className="text-sm font-display text-emas">{nft.price} {nft.currency}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Kreator</p>
            <p className="text-xs font-body text-foreground">{nft.creator}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
