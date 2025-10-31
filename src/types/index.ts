// Basic type definitions for the app

export type User = {
  id: string;
  handle: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  isPrivate: boolean;
  ageVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  currency?: string; // e.g., 'USD', 'EUR'
  language?: string; // e.g., 'en', 'ar'
};

export type Poll = {
  id: string;
  authorId: string;
  question: string;
  options: PollOption[];
  expiresAt: string;
  visibility: 'PUBLIC' | 'FOLLOWERS_ONLY';
  status: 'ACTIVE' | 'EXPIRED' | 'REMOVED';
  createdAt: string;
  updatedAt: string;
  feedback?: Feedback[];
  pollType?: 'OWNER_CREATED' | 'VISITOR_FEEDBACK'; // New field to distinguish poll types
};

export type ReactionType = 'COMPLIMENT' | 'SUPPORT' | 'ADVICE' | 'NEUTRAL' | 'ROAST';

export type ReactionFeedback = {
  id: string;
  profileOwnerId: string;
  reaction: ReactionType;
  text: string; // can be empty
  createdAt: string;
  isLocked: boolean;
  isRemoved: boolean;
  isHidden: boolean; // owner can hide
  priceCoins: number; // default 5
  unlockedAt?: string;
  refundedAt?: string;
};

export type PollOption = {
  id: string;
  pollId: string;
  label: string;
  voteCount?: number;
};

export type Vote = {
  pollId: string;
  optionId: string;
};

export type Feedback = {
  id: string;
  pollId: string;
  text: string;
  createdAt: string;
  isRemoved: boolean;
  isUnlocked?: boolean;
  hints?: FeedbackHints;
};

export type FeedbackHints = {
  sentiment?: 'positive' | 'neutral' | 'negative';
  topWords?: string[];
};

export type Wallet = {
  balance: number;
  transactions: CoinTransaction[];
};

export type CoinTransaction = {
  id: string;
  type: 'PURCHASE' | 'UNLOCK' | 'BONUS' | 'REFUND';
  amount: number;
  ref?: string;
  createdAt: string;
};

export type CoinBundle = {
  id: string;
  amount: number;
  price: number;
  currency: string;
  displayName: string;
};

export type ActivitySummary = {
  newVotes: number;
  newComments: number;
};
