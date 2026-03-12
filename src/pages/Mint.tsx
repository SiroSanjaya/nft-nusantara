import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNFTMint } from "@/hooks/useNFTContract";

type MintPhase = "form" | "excavating" | "cracking" | "revealing" | "complete";

const collections = ["Prasasti Nusantara", "Penjaga Gerbang", "Relik Sakral", "Geometri Sakral", "Makhluk Mitos"];
const rarities = ["Common", "Rare", "Epic", "Legendary"];

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

export default function Mint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { address, isConnected } = useAccount();
  const { mint: mintOnChain, hash: txHash, isPending: txPending, isConfirming, isSuccess: txSuccess } = useNFTMint();

  const [phase, setPhase] = useState<MintPhase>("form");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [collection, setCollection] = useState(collections[0]);
  const [rarity, setRarity] = useState(rarities[0]);
  const [price, setPrice] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [mintedNft, setMintedNft] = useState<any>(null);
  const [mintMode, setMintMode] = useState<"offchain" | "onchain">("offchain");

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-generate-image", {
        body: { prompt: aiPrompt },
      });
      if (error) throw error;
      if (data?.image_url) {
        setImagePreview(data.image_url);
        const res = await fetch(data.image_url);
        const blob = await res.blob();
        setImageFile(new File([blob], "ai-generated.png", { type: "image/png" }));
      }
    } catch (err: any) {
      toast({ title: "AI Error", description: err.message, variant: "destructive" });
    } finally {
      setAiGenerating(false);
    }
  };

  const handleMint = async () => {
    if (!user) { navigate("/auth"); return; }
    if (!name.trim() || !imageFile) {
      toast({ title: "Data tidak lengkap", description: "Nama dan gambar wajib diisi.", variant: "destructive" });
      return;
    }
    if (mintMode === "onchain" && !isConnected) {
      toast({ title: "Wallet belum terhubung", description: "Hubungkan wallet untuk mint on-chain.", variant: "destructive" });
      return;
    }

    // Phase 1: Excavating
    setPhase("excavating");
    await sleep(1500);

    // Phase 2: Cracking stone
    setPhase("cracking");
    await sleep(2000);

    // Upload image
    const path = `${user.id}/${Date.now()}-${imageFile.name}`;
    const { error: uploadErr } = await supabase.storage.from("nft-images").upload(path, imageFile);
    if (uploadErr) {
      toast({ title: "Upload gagal", description: uploadErr.message, variant: "destructive" });
      setPhase("form");
      return;
    }
    const { data: urlData } = supabase.storage.from("nft-images").getPublicUrl(path);

    // On-chain mint (if selected)
    let onChainTxHash: string | undefined;
    if (mintMode === "onchain" && isConnected) {
      try {
        mintOnChain(urlData.publicUrl, price || undefined);
        // Note: In production, wait for txHash confirmation
        onChainTxHash = txHash || undefined;
      } catch (err: any) {
        toast({ title: "On-chain mint gagal", description: err.message, variant: "destructive" });
      }
    }

    // Save NFT to DB
    const { data: nft, error: nftErr } = await supabase.from("nfts").insert({
      name,
      description,
      image_url: urlData.publicUrl,
      price: price ? parseFloat(price) : null,
      collection,
      rarity,
      creator_id: user.id,
      owner_id: user.id,
      is_listed: !!price,
      contract_address: mintMode === "onchain" ? "0x0000000000000000000000000000000000000000" : null,
      chain: mintMode === "onchain" ? "sepolia" : null,
    }).select().single();

    if (nftErr) {
      toast({ title: "Minting gagal", description: nftErr.message, variant: "destructive" });
      setPhase("form");
      return;
    }

    // Record transaction
    await supabase.from("transactions").insert({
      nft_id: nft.id,
      from_user_id: user.id,
      type: "mint",
      status: mintMode === "onchain" ? "pending" : "confirmed",
      tx_hash: onChainTxHash || null,
      chain: mintMode === "onchain" ? "sepolia" : null,
    });

    setMintedNft(nft);

    // Phase 3: Revealing
    setPhase("revealing");
    await sleep(2000);

    // Phase 4: Complete
    setPhase("complete");
  };

  const resetForm = () => {
    setPhase("form");
    setName("");
    setDescription("");
    setImageFile(null);
    setImagePreview("");
    setPrice("");
    setMintedNft(null);
  };

  return (
    <AppLayout>
      <div className="p-8 md:p-16 max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {phase === "form" && (
            <MintForm
              name={name} setName={setName}
              description={description} setDescription={setDescription}
              collection={collection} setCollection={setCollection}
              rarity={rarity} setRarity={setRarity}
              price={price} setPrice={setPrice}
              imagePreview={imagePreview}
              fileInputRef={fileInputRef}
              handleImageSelect={handleImageSelect}
              aiPrompt={aiPrompt} setAiPrompt={setAiPrompt}
              aiGenerating={aiGenerating}
              handleAIGenerate={handleAIGenerate}
              mintMode={mintMode} setMintMode={setMintMode}
              isConnected={isConnected}
              handleMint={handleMint}
              txPending={txPending}
            />
          )}

          {phase === "excavating" && <ExcavatingPhase />}
          {phase === "cracking" && <CrackingPhase />}
          {phase === "revealing" && <RevealingPhase imagePreview={imagePreview} />}
          {phase === "complete" && mintedNft && (
            <CompletePhase
              mintedNft={mintedNft}
              imagePreview={imagePreview}
              txHash={txHash}
              mintMode={mintMode}
              onViewCollection={() => navigate("/profile")}
              onMintAgain={resetForm}
            />
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}

/* ─── Sub-components ─── */

function MintForm({ name, setName, description, setDescription, collection, setCollection, rarity, setRarity, price, setPrice, imagePreview, fileInputRef, handleImageSelect, aiPrompt, setAiPrompt, aiGenerating, handleAIGenerate, mintMode, setMintMode, isConnected, handleMint, txPending }: any) {
  return (
    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h1 className="font-display text-3xl text-foreground mb-2">MINT ARTEFAK</h1>
      <p className="text-muted-foreground font-body mb-8">Ciptakan artefak digital baru dari debu tanah kuno</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image Upload */}
        <div>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-square bg-muted border-2 border-dashed border-border hover:border-primary cursor-pointer flex items-center justify-center overflow-hidden transition-colors"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-8">
                <div className="w-16 h-16 border-2 border-border mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl text-muted-foreground">+</span>
                </div>
                <p className="text-xs text-muted-foreground font-body">Klik untuk upload gambar</p>
              </div>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />

          {/* AI Image Generation */}
          <div className="mt-4 bg-card border border-border p-4">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-2">Atau Generate dengan AI</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e: any) => setAiPrompt(e.target.value)}
                placeholder="Deskripsikan artefak..."
                className="flex-1 bg-muted border border-border px-3 py-2 text-xs font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              <button
                onClick={handleAIGenerate}
                disabled={aiGenerating || !aiPrompt.trim()}
                className="px-4 py-2 bg-accent text-accent-foreground font-display text-[10px] hover:opacity-90 disabled:opacity-50"
              >
                {aiGenerating ? "..." : "AI"}
              </button>
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Nama Artefak *</label>
            <input type="text" value={name} onChange={(e: any) => setName(e.target.value)} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none" placeholder="Nama artefak..." />
          </div>

          <div>
            <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Deskripsi</label>
            <textarea value={description} onChange={(e: any) => setDescription(e.target.value)} rows={3} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none resize-none" placeholder="Cerita di balik artefak ini..." />
          </div>

          <div>
            <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Koleksi</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {collections.map((c) => (
                <button key={c} onClick={() => setCollection(c)} className={`px-3 py-1.5 text-xs font-display border transition-colors ${collection === c ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}>{c}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Kelangkaan</label>
            <div className="flex gap-2 mt-1">
              {rarities.map((r) => (
                <button key={r} onClick={() => setRarity(r)} className={`px-3 py-1.5 text-xs font-display border transition-colors ${rarity === r ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}>{r}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Harga (ETH) — Kosongkan jika tidak dijual</label>
            <input type="number" step="0.01" value={price} onChange={(e: any) => setPrice(e.target.value)} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none" placeholder="0.00" />
          </div>

          {/* Mint Mode Toggle */}
          <div className="bg-card border border-border p-4">
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider mb-3">Mode Minting</p>
            <div className="flex gap-2">
              <button
                onClick={() => setMintMode("offchain")}
                className={`flex-1 py-2.5 text-xs font-display border transition-colors ${mintMode === "offchain" ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}
              >
                OFF-CHAIN
              </button>
              <button
                onClick={() => setMintMode("onchain")}
                className={`flex-1 py-2.5 text-xs font-display border transition-colors ${mintMode === "onchain" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}
              >
                ON-CHAIN (Sepolia)
              </button>
            </div>
            {mintMode === "onchain" && !isConnected && (
              <div className="mt-3">
                <ConnectButton showBalance={false} chainStatus="icon" accountStatus="address" />
              </div>
            )}
            {mintMode === "onchain" && isConnected && (
              <p className="mt-2 text-[10px] text-emas font-mono">✓ Wallet terhubung</p>
            )}
          </div>

          <button onClick={handleMint} disabled={txPending} className="w-full py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90 disabled:opacity-50">
            {txPending ? "MENUNGGU TRANSAKSI..." : "MULAI ESKAVASI"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ExcavatingPhase() {
  return (
    <motion.div key="excavating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <motion.div
          className="w-48 h-48 mx-auto mb-8 relative"
          animate={{ rotate: [0, -2, 2, -1, 1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <div className="absolute inset-0 bg-muted border-2 border-border" />
          <motion.div
            className="absolute inset-4 bg-card border border-border"
            animate={{ opacity: [1, 0.6, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-accent"
              style={{ left: `${20 + Math.random() * 60}%`, top: `${20 + Math.random() * 60}%` }}
              animate={{ y: [0, -40 - Math.random() * 40], x: [(Math.random() - 0.5) * 60], opacity: [1, 0], scale: [1, 0.3] }}
              transition={{ duration: 1 + Math.random(), repeat: Infinity, delay: Math.random() * 0.5 }}
            />
          ))}
        </motion.div>
        <p className="font-display text-xl text-emas">MENGGALI TANAH...</p>
        <p className="text-xs text-muted-foreground font-body mt-2">Menyingkap lapisan sejarah</p>
      </div>
    </motion.div>
  );
}

function CrackingPhase() {
  return (
    <motion.div key="cracking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <div className="w-64 h-64 mx-auto mb-8 relative">
          <motion.div className="absolute inset-0 bg-secondary border-2 border-border overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <motion.div key={i} className="absolute bg-emas" style={{ width: "2px", height: "100%", left: `${15 + i * 18}%`, transformOrigin: "center" }} initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: [0, 1, 0.8] }} transition={{ duration: 0.8, delay: i * 0.2 }} />
            ))}
            {[...Array(3)].map((_, i) => (
              <motion.div key={`h-${i}`} className="absolute bg-emas" style={{ height: "2px", width: "100%", top: `${25 + i * 25}%` }} initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: [0, 1, 0.8] }} transition={{ duration: 0.6, delay: 0.5 + i * 0.2 }} />
            ))}
          </motion.div>
          <motion.div className="absolute inset-0" style={{ boxShadow: "inset 0 0 60px 20px hsl(38 62% 66% / 0.3)" }} animate={{ opacity: [0, 0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} />
        </div>
        <p className="font-display text-xl text-emas">BATU RETAK...</p>
        <p className="text-xs text-muted-foreground font-body mt-2">Cahaya kuno memancar dari retakan</p>
      </div>
    </motion.div>
  );
}

function RevealingPhase({ imagePreview }: { imagePreview: string }) {
  return (
    <motion.div key="revealing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <motion.div className="w-72 h-72 mx-auto mb-8 relative overflow-hidden" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1, ease: "easeOut" }}>
          {imagePreview && <img src={imagePreview} alt="Minted" className="w-full h-full object-cover" />}
          <motion.div className="absolute inset-0 border-4 border-emas" animate={{ boxShadow: ["0 0 20px 5px hsl(38 62% 66% / 0.2)", "0 0 60px 20px hsl(38 62% 66% / 0.5)", "0 0 20px 5px hsl(38 62% 66% / 0.2)"] }} transition={{ duration: 2, repeat: Infinity }} />
          {[...Array(12)].map((_, i) => (
            <motion.div key={i} className="absolute w-1 h-1 bg-emas" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }} animate={{ scale: [0, 1.5, 0], opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: Math.random() * 2 }} />
          ))}
        </motion.div>
        <motion.p className="font-display text-2xl text-emas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          ARTEFAK TERUNGKAP!
        </motion.p>
      </div>
    </motion.div>
  );
}

function CompletePhase({ mintedNft, imagePreview, txHash, mintMode, onViewCollection, onMintAgain }: any) {
  return (
    <motion.div key="complete" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto text-center">
      <div className="mb-8">
        <div className="w-64 h-64 mx-auto mb-6 border-2 border-emas overflow-hidden animate-pulse-glow">
          {imagePreview && <img src={imagePreview} alt={mintedNft.name} className="w-full h-full object-cover" />}
        </div>
        <h2 className="font-display text-2xl text-foreground">{mintedNft.name}</h2>
        <p className="text-sm text-muted-foreground font-body mt-2">{mintedNft.description}</p>
        <div className="flex justify-center gap-4 mt-4">
          <span className="text-xs font-display text-primary">{mintedNft.collection}</span>
          <span className="text-xs font-display text-emas">{mintedNft.rarity}</span>
        </div>
      </div>

      <div className="bg-card border border-emas p-6 mb-6">
        <p className="font-display text-sm text-emas">✓ ESKAVASI BERHASIL</p>
        <p className="text-xs text-muted-foreground font-body mt-2">Artefak telah ditambahkan ke koleksi Anda</p>
        {mintMode === "onchain" && txHash && (
          <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-emas font-mono hover:underline">
            Lihat di Etherscan ↗
          </a>
        )}
        {mintMode === "onchain" && !txHash && (
          <p className="text-[10px] text-muted-foreground font-body mt-2">On-chain: menunggu konfirmasi transaksi...</p>
        )}
      </div>

      <div className="flex gap-4 justify-center">
        <button onClick={onViewCollection} className="px-8 py-3 bg-primary text-primary-foreground font-display text-xs">
          LIHAT KOLEKSI
        </button>
        <button onClick={onMintAgain} className="px-8 py-3 border border-border text-foreground font-display text-xs hover:border-primary">
          MINT LAGI
        </button>
      </div>
    </motion.div>
  );
}
