
-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  wallet_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- NFTs table
CREATE TABLE public.nfts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  price DECIMAL(18, 6),
  currency TEXT DEFAULT 'ETH',
  creator_id UUID REFERENCES auth.users(id),
  owner_id UUID REFERENCES auth.users(id),
  collection TEXT,
  rarity TEXT CHECK (rarity IN ('Common', 'Rare', 'Epic', 'Legendary')),
  token_id TEXT,
  contract_address TEXT,
  chain TEXT DEFAULT 'sepolia',
  metadata JSONB DEFAULT '{}',
  is_listed BOOLEAN DEFAULT false,
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.nfts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "NFTs are viewable by everyone" ON public.nfts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create NFTs" ON public.nfts FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Owners can update their NFTs" ON public.nfts FOR UPDATE USING (auth.uid() = owner_id);

CREATE TRIGGER update_nfts_updated_at BEFORE UPDATE ON public.nfts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Transactions table
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nft_id UUID REFERENCES public.nfts(id),
  from_user_id UUID REFERENCES auth.users(id),
  to_user_id UUID REFERENCES auth.users(id),
  tx_hash TEXT,
  price DECIMAL(18, 6),
  currency TEXT DEFAULT 'ETH',
  type TEXT CHECK (type IN ('mint', 'buy', 'sell', 'transfer', 'stake', 'unstake')),
  status TEXT CHECK (status IN ('pending', 'confirmed', 'failed')) DEFAULT 'pending',
  chain TEXT DEFAULT 'sepolia',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions" ON public.transactions FOR SELECT USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);
CREATE POLICY "Authenticated users can create transactions" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = from_user_id);

-- Staking records
CREATE TABLE public.staking_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nft_id UUID REFERENCES public.nfts(id),
  pool_name TEXT NOT NULL,
  amount DECIMAL(18, 6) NOT NULL,
  apy DECIMAL(8, 2),
  lock_until TIMESTAMP WITH TIME ZONE,
  rewards_earned DECIMAL(18, 6) DEFAULT 0,
  status TEXT CHECK (status IN ('active', 'completed', 'withdrawn')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.staking_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own staking" ON public.staking_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create staking" ON public.staking_records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own staking" ON public.staking_records FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_staking_updated_at BEFORE UPDATE ON public.staking_records FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Community posts
CREATE TABLE public.community_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  likes INTEGER DEFAULT 0,
  replies INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Posts are viewable by everyone" ON public.community_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create posts" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update their own posts" ON public.community_posts FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete their own posts" ON public.community_posts FOR DELETE USING (auth.uid() = author_id);

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON public.community_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for NFT images and avatars
INSERT INTO storage.buckets (id, name, public) VALUES ('nft-images', 'nft-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

CREATE POLICY "Anyone can view NFT images" ON storage.objects FOR SELECT USING (bucket_id = 'nft-images');
CREATE POLICY "Authenticated users can upload NFT images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'nft-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can view avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload their own avatar" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update their own avatar" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Indexes
CREATE INDEX idx_nfts_creator ON public.nfts(creator_id);
CREATE INDEX idx_nfts_owner ON public.nfts(owner_id);
CREATE INDEX idx_nfts_collection ON public.nfts(collection);
CREATE INDEX idx_transactions_nft ON public.transactions(nft_id);
CREATE INDEX idx_staking_user ON public.staking_records(user_id);
CREATE INDEX idx_posts_author ON public.community_posts(author_id);
