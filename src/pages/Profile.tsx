import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useWalletProfile } from "@/hooks/useWalletProfile";

export default function Profile() {
  const { user, profile, updateProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { address, isConnected } = useWalletProfile();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [myNfts, setMyNfts] = useState<any[]>([]);
  const [myTransactions, setMyTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    supabase.from("nfts").select("*").eq("owner_id", user.id).then(({ data }) => setMyNfts(data || []));
    supabase.from("transactions").select("*").or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`).order("created_at", { ascending: false }).limit(10).then(({ data }) => setMyTransactions(data || []));
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ display_name: displayName, bio });
      toast({ title: "Profil diperbarui!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const path = `${user.id}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file);
    if (error) {
      toast({ title: "Upload gagal", description: error.message, variant: "destructive" });
      return;
    }
    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    await updateProfile({ avatar_url: urlData.publicUrl });
    toast({ title: "Avatar diperbarui!" });
  };

  if (authLoading) return <AppLayout><div className="flex items-center justify-center h-screen"><p className="font-display text-muted-foreground">Memuat...</p></div></AppLayout>;

  return (
    <AppLayout>
      <div className="p-8 md:p-16 max-w-4xl">
        <h1 className="font-display text-3xl text-foreground mb-8">PROFIL</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-32 h-32 bg-muted border border-border overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-display text-3xl text-muted-foreground">
                    {displayName?.[0]?.toUpperCase() || "?"}
                  </span>
                </div>
              )}
            </div>
            <label className="px-4 py-2 border border-border text-xs font-display text-muted-foreground hover:border-primary hover:text-foreground cursor-pointer">
              UBAH AVATAR
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            <p className="text-xs text-muted-foreground font-mono break-all text-center">
              {user?.email}
            </p>
          </div>

          {/* Form */}
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Nama Tampilan</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full mt-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground focus:border-primary focus:outline-none resize-none"
                placeholder="Ceritakan tentang dirimu..."
              />
            </div>

            {/* Wallet Connection */}
            <div>
              <label className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">Wallet (Sepolia Testnet)</label>
              <div className="mt-2 flex items-center gap-4">
                <ConnectButton
                  showBalance={true}
                  chainStatus="icon"
                  accountStatus="address"
                />
              </div>
              {isConnected && address && (
                <p className="mt-2 text-xs font-mono text-emas break-all">
                  ✓ Terhubung: {address}
                </p>
              )}
              {!isConnected && profile?.wallet_address && (
                <p className="mt-2 text-xs font-mono text-muted-foreground break-all">
                  Terakhir: {profile.wallet_address}
                </p>
              )}
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 bg-primary text-primary-foreground font-display text-xs hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "MENYIMPAN..." : "SIMPAN PROFIL"}
            </button>
          </div>
        </div>

        {/* My NFTs */}
        <div className="mt-12">
          <h2 className="font-display text-xl text-foreground mb-6">KOLEKSI SAYA</h2>
          {myNfts.length === 0 ? (
            <div className="bg-card border border-border p-8 text-center">
              <p className="text-muted-foreground font-body text-sm">Belum ada artefak. Mulai mint atau beli di Pasar!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {myNfts.map((nft) => (
                <div key={nft.id} className="bg-card border border-border p-3">
                  {nft.image_url && <img src={nft.image_url} alt={nft.name} className="w-full aspect-square object-cover mb-2" />}
                  <p className="font-display text-xs text-foreground">{nft.name}</p>
                  <p className="text-[10px] text-muted-foreground font-body">{nft.rarity}</p>
                  {nft.token_id && <p className="text-[10px] text-emas font-mono">Token #{nft.token_id}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transactions */}
        <div className="mt-12">
          <h2 className="font-display text-xl text-foreground mb-6">RIWAYAT TRANSAKSI</h2>
          {myTransactions.length === 0 ? (
            <div className="bg-card border border-border p-8 text-center">
              <p className="text-muted-foreground font-body text-sm">Belum ada transaksi.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-3 border-b border-border text-xs font-body">
                  <span className="text-foreground uppercase">{tx.type}</span>
                  <span className="text-emas">{tx.price ? `${tx.price} ${tx.currency}` : "—"}</span>
                  <span className={`${tx.status === "confirmed" ? "text-primary" : tx.status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
                    {tx.status}
                  </span>
                  {tx.tx_hash && (
                    <a href={`https://sepolia.etherscan.io/tx/${tx.tx_hash}`} target="_blank" rel="noopener noreferrer" className="text-emas hover:underline">
                      Etherscan ↗
                    </a>
                  )}
                  <span className="text-muted-foreground">{new Date(tx.created_at).toLocaleDateString("id")}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
