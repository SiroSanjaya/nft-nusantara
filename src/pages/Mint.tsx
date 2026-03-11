import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type MintPhase = "form" | "excavating" | "cracking" | "revealing" | "complete";

const collections = ["Prasasti Nusantara", "Penjaga Gerbang", "Relik Sakral", "Geometri Sakral", "Makhluk Mitos"];
const rarities = ["Common", "Rare", "Epic", "Legendary"];

export default function Mint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        // Convert base64 to file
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
      status: "confirmed",
    });

    setMintedNft(nft);

    // Phase 3: Revealing
    setPhase("revealing");
    await sleep(2000);

    // Phase 4: Complete
    setPhase("complete");
  };

  return (
    <AppLayout>
      <div className="p-8 md:p-16 max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {phase === "form" && (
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
                        onChange={(e) => setAiPrompt(e.target.value)}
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
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none" placeholder="Nama artefak..." />
                  </div>

                  <div>
                    <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Deskripsi</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none resize-none" placeholder="Cerita di balik artefak ini..." />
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
                    <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none" placeholder="0.00" />
                  </div>

                  <button onClick={handleMint} className="w-full py-4 bg-primary text-primary-foreground font-display text-sm hover:opacity-90">
                    MULAI ESKAVASI
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Excavation Animation */}
          {phase === "excavating" && (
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
                  {/* Dust particles */}
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-accent"
                      style={{ left: `${20 + Math.random() * 60}%`, top: `${20 + Math.random() * 60}%` }}
                      animate={{
                        y: [0, -40 - Math.random() * 40],
                        x: [(Math.random() - 0.5) * 60],
                        opacity: [1, 0],
                        scale: [1, 0.3],
                      }}
                      transition={{ duration: 1 + Math.random(), repeat: Infinity, delay: Math.random() * 0.5 }}
                    />
                  ))}
                </motion.div>
                <p className="font-display text-xl text-emas">MENGGALI TANAH...</p>
                <p className="text-xs text-muted-foreground font-body mt-2">Menyingkap lapisan sejarah</p>
              </div>
            </motion.div>
          )}

          {phase === "cracking" && (
            <motion.div key="cracking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-[70vh]">
              <div className="text-center">
                <div className="w-64 h-64 mx-auto mb-8 relative">
                  {/* Stone base */}
                  <motion.div className="absolute inset-0 bg-secondary border-2 border-border overflow-hidden">
                    {/* Cracks */}
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute bg-emas"
                        style={{
                          width: "2px",
                          height: "100%",
                          left: `${15 + i * 18}%`,
                          transformOrigin: "center",
                        }}
                        initial={{ scaleY: 0, opacity: 0 }}
                        animate={{ scaleY: 1, opacity: [0, 1, 0.8] }}
                        transition={{ duration: 0.8, delay: i * 0.2 }}
                      />
                    ))}
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={`h-${i}`}
                        className="absolute bg-emas"
                        style={{
                          height: "2px",
                          width: "100%",
                          top: `${25 + i * 25}%`,
                        }}
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: [0, 1, 0.8] }}
                        transition={{ duration: 0.6, delay: 0.5 + i * 0.2 }}
                      />
                    ))}
                  </motion.div>

                  {/* Golden glow from cracks */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ boxShadow: "inset 0 0 60px 20px hsl(38 62% 66% / 0.3)" }}
                    animate={{ opacity: [0, 0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </div>
                <p className="font-display text-xl text-emas">BATU RETAK...</p>
                <p className="text-xs text-muted-foreground font-body mt-2">Cahaya kuno memancar dari retakan</p>
              </div>
            </motion.div>
          )}

          {phase === "revealing" && (
            <motion.div key="revealing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-[70vh]">
              <div className="text-center">
                <motion.div
                  className="w-72 h-72 mx-auto mb-8 relative overflow-hidden"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                >
                  {imagePreview && (
                    <img src={imagePreview} alt="Minted" className="w-full h-full object-cover" />
                  )}
                  {/* Golden border glow */}
                  <motion.div
                    className="absolute inset-0 border-4 border-emas"
                    animate={{
                      boxShadow: [
                        "0 0 20px 5px hsl(38 62% 66% / 0.2)",
                        "0 0 60px 20px hsl(38 62% 66% / 0.5)",
                        "0 0 20px 5px hsl(38 62% 66% / 0.2)",
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  {/* Sparkles */}
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 bg-emas"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                      }}
                      animate={{
                        scale: [0, 1.5, 0],
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                      }}
                    />
                  ))}
                </motion.div>
                <motion.p
                  className="font-display text-2xl text-emas"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  ARTEFAK TERUNGKAP!
                </motion.p>
              </div>
            </motion.div>
          )}

          {phase === "complete" && mintedNft && (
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
              </div>

              <div className="flex gap-4 justify-center">
                <button onClick={() => navigate("/profile")} className="px-8 py-3 bg-primary text-primary-foreground font-display text-xs">
                  LIHAT KOLEKSI
                </button>
                <button onClick={() => { setPhase("form"); setName(""); setDescription(""); setImageFile(null); setImagePreview(""); setPrice(""); setMintedNft(null); }} className="px-8 py-3 border border-border text-foreground font-display text-xs hover:border-primary">
                  MINT LAGI
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }
