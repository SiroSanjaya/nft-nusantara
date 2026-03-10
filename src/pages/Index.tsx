import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import WalletConnectModal from "@/components/wallet/WalletConnectModal";
import NFTCard from "@/components/nft/NFTCard";
import { nfts, walletStats } from "@/lib/mock-data";
import heroBg from "@/assets/hero-bg.jpg";

export default function Landing() {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");

  return (
    <AppLayout>
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-background/80" />

        <div className="relative z-10 text-center px-8 max-w-3xl">
          <h1 className="font-display text-4xl md:text-6xl text-foreground leading-tight">
            GALI ARTEFAK
            <br />
            <span className="text-primary">DIGITAL</span>
          </h1>
          <p className="font-body text-muted-foreground mt-6 text-lg max-w-xl mx-auto">
            Platform NFT dengan jiwa Nusantara. Koleksi, staking, dan komunitas
            dalam satu ekspedisi arkeologis digital.
          </p>

          <div className="flex items-center justify-center gap-4 mt-10">
            <Link
              to="/marketplace"
              className="px-8 py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90 transition-opacity duration-0"
            >
              JELAJAHI PASAR
            </Link>
            <WalletConnectModal
              isConnected={isConnected}
              onConnect={(wallet) => {
                setIsConnected(true);
                setWalletAddress("0x1a2b3c4d5e6f7890abcdef1234567890abcdef12");
              }}
              onDisconnect={() => {
                setIsConnected(false);
                setWalletAddress("");
              }}
              address={walletAddress}
            >
              <button className="px-8 py-4 border border-border text-foreground font-display text-sm hover:border-primary hover:text-primary transition-colors duration-0">
                {isConnected ? "WALLET ✓" : "HUBUNGKAN WALLET"}
              </button>
            </WalletConnectModal>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {[
            { label: "Total Volume", value: "12,450 ETH" },
            { label: "Artefak", value: "8,234" },
            { label: "Kolektor", value: "3,891" },
            { label: "Kreator", value: "456" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className={`p-8 text-center ${i < 3 ? "border-r border-border" : ""}`}
            >
              <p className="font-display text-2xl md:text-3xl text-emas">{stat.value}</p>
              <p className="text-xs text-muted-foreground font-body mt-2 uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured NFTs */}
      <section className="p-8 md:p-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-xl text-foreground">ARTEFAK UNGGULAN</h2>
          <Link
            to="/marketplace"
            className="text-xs text-primary font-display hover:opacity-80 transition-opacity duration-0"
          >
            LIHAT SEMUA →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.slice(0, 3).map((nft) => (
            <NFTCard key={nft.id} nft={nft} />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="p-8 md:p-16 border-t border-border">
        <div className="bg-card border border-border p-12 text-center">
          <h2 className="font-display text-2xl text-foreground">MULAI EKSPEDISI</h2>
          <p className="text-muted-foreground font-body mt-4 max-w-md mx-auto">
            Hubungkan wallet, gali artefak pertamamu, dan bergabung dengan komunitas kolektor Nusantara.
          </p>
          <div className="flex justify-center gap-4 mt-8">
            <Link
              to="/staking"
              className="px-8 py-4 bg-primary text-primary-foreground font-display text-sm"
            >
              MULAI STAKING
            </Link>
            <Link
              to="/community"
              className="px-8 py-4 border border-border text-foreground font-display text-sm hover:border-primary transition-colors duration-0"
            >
              GABUNG KOMUNITAS
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border p-8 text-center">
        <p className="font-display text-xs text-muted-foreground">
          TANAH NFT © 2026 — EKSPEDISI ARKEOLOGIS DIGITAL
        </p>
      </footer>
    </AppLayout>
  );
}
