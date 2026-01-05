-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  preferred_language TEXT DEFAULT 'en', -- en, ru, zh, ko, uz
  subscription_tier TEXT DEFAULT 'free', -- free | weekly | yearly
  subscription_ends_at TIMESTAMP WITH TIME ZONE,
  checks_remaining INTEGER DEFAULT 3,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Essays table
CREATE TABLE essays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  anonymous_id TEXT, -- fingerprint for anonymous users
  essay_type TEXT NOT NULL, -- integrated | independent
  topic_id UUID,
  essay_text TEXT NOT NULL,
  word_count INTEGER NOT NULL,
  overall_score INTEGER NOT NULL, -- 0-30
  development_score INTEGER NOT NULL, -- 0-5
  organization_score INTEGER NOT NULL, -- 0-5
  language_score INTEGER NOT NULL, -- 0-5
  mechanics_score INTEGER NOT NULL, -- 0-5
  feedback JSONB NOT NULL,
  is_detailed_unlocked BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Topics table
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL, -- integrated | independent
  title JSONB NOT NULL, -- {"en": "...", "ru": "...", ...}
  prompt JSONB NOT NULL, -- {"en": "...", "ru": "...", ...}
  difficulty TEXT DEFAULT 'medium', -- easy | medium | hard
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_payment_id TEXT,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  amount INTEGER NOT NULL, -- in cents
  currency TEXT DEFAULT 'usd',
  plan TEXT NOT NULL, -- weekly | yearly
  status TEXT DEFAULT 'pending', -- pending | completed | failed | refunded
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key for essays.topic_id after topics table exists
ALTER TABLE essays ADD CONSTRAINT essays_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES topics(id);

-- Indexes
CREATE INDEX essays_user_id_idx ON essays(user_id);
CREATE INDEX essays_anonymous_id_idx ON essays(anonymous_id);
CREATE INDEX essays_created_at_idx ON essays(created_at DESC);
CREATE INDEX payments_user_id_idx ON payments(user_id);
CREATE INDEX payments_stripe_subscription_id_idx ON payments(stripe_subscription_id);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE essays ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for essays
CREATE POLICY "Users can view their own essays"
  ON essays FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own essays"
  ON essays FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- RLS Policies for topics (public read)
CREATE POLICY "Anyone can view active topics"
  ON topics FOR SELECT
  USING (is_active = true);

-- RLS Policies for payments
CREATE POLICY "Users can view their own payments"
  ON payments FOR SELECT
  USING (auth.uid() = user_id);

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auto-creating profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updating updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
