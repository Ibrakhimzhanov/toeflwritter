// User types
export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  preferred_language: Language;
  subscription_tier: SubscriptionTier;
  subscription_ends_at: string | null;
  checks_remaining: number;
  created_at: string;
  updated_at: string;
}

export type Language = "en" | "ru" | "zh" | "ko" | "uz";
export type SubscriptionTier = "free" | "weekly" | "yearly";
export type EssayType = "integrated" | "independent";
export type Difficulty = "easy" | "medium" | "hard";

// Essay types
export interface Essay {
  id: string;
  user_id: string | null;
  anonymous_id: string | null;
  essay_type: EssayType;
  topic_id: string | null;
  essay_text: string;
  word_count: number;
  overall_score: number;
  development_score: number;
  organization_score: number;
  language_score: number;
  mechanics_score: number;
  feedback: EssayFeedback;
  is_detailed_unlocked: boolean;
  created_at: string;
}

export interface EssayFeedback {
  development: CategoryFeedback;
  organization: CategoryFeedback;
  languageUse: CategoryFeedback;
  mechanics: CategoryFeedback;
  mistakes: Mistake[];
  improvements: string[];
  strengths: string[];
}

export interface CategoryFeedback {
  score: number;
  feedback: string;
}

export interface Mistake {
  text: string;
  correction: string;
  explanation: string;
}

// Topic types
export interface Topic {
  id: string;
  type: EssayType;
  title: LocalizedText;
  prompt: LocalizedText;
  difficulty: Difficulty;
  is_active: boolean;
}

export interface LocalizedText {
  en: string;
  ru: string;
  zh: string;
  ko: string;
  uz: string;
}

// Payment types
export interface Payment {
  id: string;
  user_id: string;
  stripe_payment_id: string;
  stripe_subscription_id: string | null;
  amount: number;
  currency: string;
  plan: "weekly" | "yearly";
  status: "pending" | "completed" | "failed";
  created_at: string;
}

// API types
export interface CheckEssayRequest {
  essayText: string;
  essayType: EssayType;
  topicId?: string;
}

export interface CheckEssayResponse {
  id: string;
  overallScore: number;
  wordCount: number;
  isDetailedUnlocked: boolean;
  development?: CategoryFeedback;
  organization?: CategoryFeedback;
  languageUse?: CategoryFeedback;
  mechanics?: CategoryFeedback;
  mistakes?: Mistake[];
  improvements?: string[];
  strengths?: string[];
}
