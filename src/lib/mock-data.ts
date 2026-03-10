import nft1 from "@/assets/nft-1.jpg";
import nft2 from "@/assets/nft-2.jpg";
import nft3 from "@/assets/nft-3.jpg";
import nft4 from "@/assets/nft-4.jpg";
import nft5 from "@/assets/nft-5.jpg";
import nft6 from "@/assets/nft-6.jpg";

export interface NFTItem {
  id: string;
  name: string;
  image: string;
  price: number;
  currency: string;
  creator: string;
  creatorAddress: string;
  collection: string;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  likes: number;
  description: string;
  attributes: { trait: string; value: string }[];
}

export interface StakingPool {
  id: string;
  name: string;
  apy: number;
  totalStaked: number;
  myStake: number;
  lockPeriod: string;
  rewards: number;
  status: "active" | "ended";
}

export interface CommunityPost {
  id: string;
  author: string;
  authorAddress: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  replies: number;
  tags: string[];
}

export const nfts: NFTItem[] = [
  {
    id: "1",
    name: "Wajah Kala",
    image: nft1,
    price: 2.5,
    currency: "ETH",
    creator: "ArtefakDigital",
    creatorAddress: "0x1a2b...3c4d",
    collection: "Prasasti Nusantara",
    rarity: "Legendary",
    likes: 342,
    description: "Relief wajah Kala yang diukir di batu candi kuno, dijital-kan menjadi artefak abadi di blockchain.",
    attributes: [
      { trait: "Era", value: "Majapahit" },
      { trait: "Material", value: "Batu Andesit" },
      { trait: "Kondisi", value: "Sempurna" },
    ],
  },
  {
    id: "2",
    name: "Dwarapala Cyber",
    image: nft2,
    price: 4.2,
    currency: "ETH",
    creator: "CandiDAO",
    creatorAddress: "0x5e6f...7g8h",
    collection: "Penjaga Gerbang",
    rarity: "Epic",
    likes: 218,
    description: "Patung penjaga gerbang candi yang dibangkitkan dengan energi digital, memancarkan cahaya terakota.",
    attributes: [
      { trait: "Era", value: "Neo-Klasik" },
      { trait: "Elemen", value: "Api" },
      { trait: "Kekuatan", value: "9500" },
    ],
  },
  {
    id: "3",
    name: "Kristal Borobudur",
    image: nft3,
    price: 8.0,
    currency: "ETH",
    creator: "NusantaraLabs",
    creatorAddress: "0x9i0j...1k2l",
    collection: "Relik Sakral",
    rarity: "Legendary",
    likes: 567,
    description: "Formasi kristal misterius yang muncul dari reruntuhan candi, memancarkan energi purba.",
    attributes: [
      { trait: "Era", value: "Pra-Sejarah" },
      { trait: "Material", value: "Kristal Vulkanik" },
      { trait: "Energi", value: "Maksimal" },
    ],
  },
  {
    id: "4",
    name: "Mandala Api",
    image: nft4,
    price: 1.8,
    currency: "ETH",
    creator: "BatuHitam",
    creatorAddress: "0x3m4n...5o6p",
    collection: "Geometri Sakral",
    rarity: "Rare",
    likes: 156,
    description: "Pola mandala yang terukir di batu vulkanik, bersinar dengan api abadi dari kedalaman bumi.",
    attributes: [
      { trait: "Pola", value: "Oktagonal" },
      { trait: "Elemen", value: "Api Bumi" },
      { trait: "Simetri", value: "8-Lipat" },
    ],
  },
  {
    id: "5",
    name: "Naga Ouroboros",
    image: nft5,
    price: 5.5,
    currency: "ETH",
    creator: "ArtefakDigital",
    creatorAddress: "0x1a2b...3c4d",
    collection: "Makhluk Mitos",
    rarity: "Epic",
    likes: 289,
    description: "Naga yang melingkar abadi, diukir dalam batu dengan mata emas yang berpendar.",
    attributes: [
      { trait: "Spesies", value: "Naga" },
      { trait: "Material", value: "Batu & Emas" },
      { trait: "Siklus", value: "Tak Terbatas" },
    ],
  },
  {
    id: "6",
    name: "Totem Penjaga",
    image: nft6,
    price: 3.2,
    currency: "ETH",
    creator: "CandiDAO",
    creatorAddress: "0x5e6f...7g8h",
    collection: "Penjaga Gerbang",
    rarity: "Rare",
    likes: 198,
    description: "Totem kuno bermahkota emas, penjaga gerbang antara dunia fisik dan digital.",
    attributes: [
      { trait: "Tinggi", value: "3 Hasta" },
      { trait: "Fungsi", value: "Pelindung" },
      { trait: "Aura", value: "Keemasan" },
    ],
  },
];

export const stakingPools: StakingPool[] = [
  { id: "1", name: "Kolam Terakota", apy: 45.2, totalStaked: 1250000, myStake: 5000, lockPeriod: "30 Hari", rewards: 125.5, status: "active" },
  { id: "2", name: "Kolam Andesit", apy: 28.7, totalStaked: 3400000, myStake: 12000, lockPeriod: "90 Hari", rewards: 450.2, status: "active" },
  { id: "3", name: "Kolam Emas", apy: 120.5, totalStaked: 500000, myStake: 0, lockPeriod: "180 Hari", rewards: 0, status: "active" },
  { id: "4", name: "Kolam Genesis", apy: 15.0, totalStaked: 8000000, myStake: 25000, lockPeriod: "7 Hari", rewards: 85.3, status: "active" },
];

export const communityPosts: CommunityPost[] = [
  {
    id: "1",
    author: "ArtefakDigital",
    authorAddress: "0x1a2b...3c4d",
    avatar: nft1,
    content: "Baru saja menemukan artefak langka dari koleksi Prasasti Nusantara! Siapa yang mau trade? 🏛️",
    timestamp: "2 jam lalu",
    likes: 45,
    replies: 12,
    tags: ["trade", "nft", "prasasti"],
  },
  {
    id: "2",
    author: "CandiDAO",
    authorAddress: "0x5e6f...7g8h",
    avatar: nft2,
    content: "Pengumuman: Kolam staking baru 'Kolam Emas' sudah aktif! APY 120.5% untuk 180 hari lock period. LFG! 🚀",
    timestamp: "5 jam lalu",
    likes: 128,
    replies: 34,
    tags: ["staking", "defi", "pengumuman"],
  },
  {
    id: "3",
    author: "NusantaraLabs",
    authorAddress: "0x9i0j...1k2l",
    avatar: nft3,
    content: "Sneak peek koleksi baru: 'Relik Sakral Vol. 2' — 50 artefak unik dari era pra-sejarah. Mint date segera diumumkan.",
    timestamp: "1 hari lalu",
    likes: 256,
    replies: 67,
    tags: ["koleksi-baru", "mint", "relik"],
  },
];

export const walletStats = {
  balance: 12.45,
  currency: "ETH",
  nftsOwned: 8,
  totalValue: 45.2,
  stakingRewards: 660.0,
  portfolioChange: 12.5,
};
