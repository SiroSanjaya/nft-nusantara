import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const wallets = [
  { name: "MetaMask", icon: "🦊" },
  { name: "WalletConnect", icon: "🔗" },
  { name: "Coinbase Wallet", icon: "🔵" },
  { name: "Phantom", icon: "👻" },
];

interface WalletConnectModalProps {
  isConnected: boolean;
  onConnect: (wallet: string) => void;
  onDisconnect: () => void;
  address?: string;
  children: React.ReactNode;
}

export default function WalletConnectModal({
  isConnected,
  onConnect,
  onDisconnect,
  address,
  children,
}: WalletConnectModalProps) {
  const [open, setOpen] = useState(false);
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (walletName: string) => {
    setConnecting(walletName);
    // Simulate connection delay
    await new Promise((r) => setTimeout(r, 1500));
    onConnect(walletName);
    setConnecting(null);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {isConnected ? "Wallet Terhubung" : "Hubungkan Wallet"}
          </DialogTitle>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4">
            <div className="bg-muted p-4 border border-border">
              <p className="text-xs text-muted-foreground font-body">Alamat</p>
              <p className="font-body text-sm text-foreground mt-1 font-mono">{address}</p>
            </div>
            <button
              onClick={() => {
                onDisconnect();
                setOpen(false);
              }}
              className="w-full py-3 bg-destructive text-destructive-foreground font-display text-sm hover:opacity-90 transition-opacity duration-0"
            >
              Putuskan Koneksi
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {wallets.map((wallet) => (
              <button
                key={wallet.name}
                onClick={() => handleConnect(wallet.name)}
                disabled={connecting !== null}
                className="w-full flex items-center gap-4 p-4 border border-border hover:border-primary hover:bg-muted transition-colors duration-0 disabled:opacity-50"
              >
                <span className="text-2xl">{wallet.icon}</span>
                <span className="font-body text-sm text-foreground">{wallet.name}</span>
                {connecting === wallet.name && (
                  <span className="ml-auto text-xs text-muted-foreground font-body">
                    Menghubungkan...
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
