<p align="center">
  <h1 align="center">🏛️ TANAH NFT</h1>
  <p align="center"><strong>Platform NFT Marketplace bertema artefak Nusantara — didukung blockchain Ethereum (Sepolia) & AI</strong></p>
  <p align="center">
    <a href="https://nft-nusantara.lovable.app">🌐 Live Demo</a> ·
    <a href="#-fitur">Fitur</a> ·
    <a href="#-arsitektur">Arsitektur</a> ·
    <a href="#-deploy-smart-contract">Deploy Contract</a>
  </p>
</p>

---

## 📸 Overview

TANAH NFT adalah platform Web3 yang menggabungkan **NFT marketplace**, **staking on-chain**, **AI assistant**, dan **community forum** — semuanya dikemas dengan estetika arkeologi digital khas Nusantara.

---

## ✨ Fitur

### 🎨 NFT Marketplace
- **Mint artefak** — Upload gambar atau generate dengan AI, simpan on-chain (Sepolia) atau off-chain
- **Beli & jual** — Dual-mode: transaksi on-chain via smart contract atau off-chain via database
- **Dramatic minting animation** — 4-fase animasi Framer Motion: Excavating → Cracking → Revealing → Complete
- **Detail page** — Atribut, riwayat aktivitas, info kreator, dan tombol beli on-chain/off-chain

### 💰 Staking (On-Chain)
- **4 kolam staking** — Terakota (45.2%), Andesit (28.7%), Emas (120.5%), Genesis (15%)
- **Stake ETH langsung** dari wallet ke smart contract
- **Unstake + klaim reward** otomatis setelah lock period selesai
- **Real-time data** dari blockchain via wagmi hooks

### 🤖 AI Dashboard
- **AI Chat Assistant** — Streaming chat powered by Gemini, konteks dunia NFT Nusantara
- **AI Image Generator** — Generate seni artefak mistis untuk minting
- **AI Price Predictor** — Prediksi harga NFT 7/30/90 hari

### 👥 Community
- **Forum diskusi** — Buat post, like, reply, tag
- **Real-time feed** dari database

### 🔐 Authentication & Profile
- **Email/password auth** dengan verifikasi email
- **Profile management** — Avatar upload, bio, display name
- **Wallet sync** — Alamat wallet otomatis tersimpan di profil
- **Koleksi pribadi** — Lihat semua NFT yang di-mint dan dibeli

### 🌐 Web3 Integration
- **RainbowKit** — Modal connect wallet yang elegan
- **wagmi** — React hooks untuk interaksi blockchain
- **viem** — Utility library untuk Ethereum
- **Sepolia Testnet** — Jaringan test untuk development

---

## 🏗️ Arsitektur

```
┌─────────────────────────────────────────────────┐
│                   Frontend                       │
│  React + TypeScript + Vite + Tailwind CSS        │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ RainbowKit│ │  wagmi   │ │  Framer Motion   │ │
│  └──────────┘ └──────────┘ └──────────────────┘ │
└───────────┬──────────────────┬───────────────────┘
            │                  │
     ┌──────▼──────┐   ┌──────▼──────┐
     │  Blockchain  │   │   Backend   │
     │   Sepolia    │   │ Lovable Cloud│
     │              │   │  (Supabase) │
     │ TanahNFT.sol │   │             │
     │ TanahStaking │   │ - Auth      │
     │   .sol       │   │ - Database  │
     │              │   │ - Storage   │
     │              │   │ - Edge Fn   │
     └──────────────┘   └─────────────┘
```

### Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS |
| **UI** | shadcn/ui, Framer Motion, Recharts |
| **Web3** | wagmi, viem, RainbowKit, Sepolia Testnet |
| **Backend** | Lovable Cloud (Supabase) — Auth, PostgreSQL, Storage, Edge Functions |
| **AI** | Gemini (via Lovable AI) — Chat, Image Gen, Predictions |
| **Smart Contracts** | Solidity 0.8.20, OpenZeppelin (ERC721) |

---

## 📁 Struktur Proyek

```
├── contracts/                    # Smart contracts (Solidity)
│   ├── TanahNFT.sol              # ERC721 + marketplace
│   ├── TanahStaking.sol          # Staking pools
│   └── DEPLOY.md                 # Panduan deploy
│
├── src/
│   ├── assets/                   # Gambar NFT & hero
│   ├── components/
│   │   ├── layout/               # AppLayout, Sidebar
│   │   ├── nft/                  # NFTCard
│   │   ├── staking/              # StakingCard (on-chain)
│   │   ├── ui/                   # shadcn/ui components
│   │   └── wallet/               # WalletConnectModal
│   ├── contexts/
│   │   └── AuthContext.tsx        # Auth state management
│   ├── hooks/
│   │   ├── useNFTContract.ts     # All blockchain hooks (mint, buy, stake, etc.)
│   │   ├── useWalletProfile.ts   # Sync wallet → profile
│   │   └── use-mobile.tsx        # Responsive hook
│   ├── lib/
│   │   ├── contracts.ts          # Contract addresses & ABIs
│   │   ├── mock-data.ts          # Sample NFT data
│   │   └── utils.ts              # Utilities
│   ├── pages/
│   │   ├── Index.tsx             # Landing page
│   │   ├── Auth.tsx              # Login & signup
│   │   ├── Profile.tsx           # User profile + koleksi
│   │   ├── Marketplace.tsx       # Browse & buy NFTs
│   │   ├── NFTDetail.tsx         # Detail + buy (on/off-chain)
│   │   ├── Mint.tsx              # Mint artefak (4-phase animation)
│   │   ├── Staking.tsx           # Staking pools (on-chain)
│   │   ├── Community.tsx         # Forum diskusi
│   │   ├── AIDashboard.tsx       # AI chat, image gen, prediction
│   │   └── Dashboard.tsx         # Overview & stats
│   ├── providers/
│   │   └── Web3Provider.tsx      # RainbowKit + wagmi config
│   └── integrations/
│       └── supabase/             # Auto-generated client & types
│
├── supabase/
│   ├── functions/
│   │   ├── ai-chat/              # Streaming AI chat
│   │   ├── ai-generate-image/    # AI image generation
│   │   └── ai-predict/           # AI price prediction
│   └── config.toml               # Supabase config
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ & npm
- MetaMask wallet
- Sepolia ETH (gratis dari [faucet](https://sepoliafaucet.com))

### Install & Run

```sh
# Clone repo
git clone <YOUR_GIT_URL>
cd tanah-nft

# Install dependencies
npm install

# Start dev server
npm run dev
```

Buka `http://localhost:5173` di browser.

---

## ⛓️ Deploy Smart Contract

> Detail lengkap di [`contracts/DEPLOY.md`](./contracts/DEPLOY.md)

### Quick Steps

1. Buka [Remix IDE](https://remix.ethereum.org)
2. Upload `contracts/TanahNFT.sol` → Compile → Deploy ke Sepolia
3. Upload `contracts/TanahStaking.sol` → Compile → Deploy ke Sepolia
4. Kirim Sepolia ETH ke staking contract (untuk reward)
5. Update address di `src/lib/contracts.ts`:

```typescript
export const NFT_CONTRACT_ADDRESS = "0xADDRESS_NFT" as const;
export const STAKING_CONTRACT_ADDRESS = "0xADDRESS_STAKING" as const;
```

### Smart Contract Functions

| Contract | Function | Keterangan |
|----------|----------|------------|
| **TanahNFT** | `mint(to, tokenURI)` | Mint NFT baru (fee: 0.001 ETH) |
| | `listForSale(tokenId, price)` | Jual NFT di marketplace |
| | `buy(tokenId)` | Beli NFT yang di-listing |
| | `unlist(tokenId)` | Batalkan listing |
| **TanahStaking** | `stake(poolId)` | Stake ETH ke pool |
| | `unstake(stakeIndex)` | Unstake + klaim reward |
| | `getUserStakes(user)` | Lihat semua stake user |
| | `getPendingReward(user, index)` | Cek reward pending |

---

## 🗄️ Database Schema

| Tabel | Fungsi |
|-------|--------|
| `profiles` | Data user: display name, avatar, bio, wallet address |
| `nfts` | NFT metadata: nama, gambar, harga, rarity, chain info |
| `transactions` | Riwayat transaksi: mint, buy, transfer |
| `staking_records` | Record staking off-chain |
| `community_posts` | Post forum komunitas |

Semua tabel dilindungi **Row-Level Security (RLS)**.

---

## 🔒 Security

- ✅ RLS policies di semua tabel
- ✅ Email verification untuk signup
- ✅ SECURITY DEFINER functions untuk role checks
- ✅ Smart contract access control (Ownable)
- ✅ No private keys in codebase

---

## 🎨 Design System

Platform menggunakan tema **arkeologi digital** dengan palet warna:

| Token | Warna | Penggunaan |
|-------|-------|------------|
| `--background` | Obsidian gelap | Background utama |
| `--primary` | Terakota hangat | Aksen utama, CTA |
| `--emas` | Emas antik | Harga, highlight, reward |
| `--andesit` | Abu batu | Elemen sekunder |
| `--foreground` | Putih pucat | Teks utama |

Font: **Display** (heading brutalist) + **Body** (sans-serif bersih)

---

## 📄 License

MIT — Bebas digunakan, dimodifikasi, dan didistribusikan.

---

<p align="center">
  <strong>Dibangun dengan ❤️ menggunakan <a href="https://lovable.dev">Lovable</a></strong>
</p>
