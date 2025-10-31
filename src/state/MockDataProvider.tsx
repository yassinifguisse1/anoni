import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User, Poll, PollOption, Feedback, Wallet, CoinTransaction, CoinBundle, ReactionFeedback, ReactionType } from '../types';

type ActivitySummary = {
  newVotes: number;
  newComments: number;
};

type MockDataContextType = {
  // State
  currentUser: User | null;
  polls: Poll[];
  wallet: Wallet;
  votedPollIds: Set<string>;
  unlockedPollIds: Set<string>; // Changed from unlockedCommentIds
  reactionFeedback: ReactionFeedback[];
  unlockedReactionIds: Set<string>;
  simulateLoading: boolean;
  simulateError: boolean;
  
  // Actions
  createPoll: (question: string, options: string[], expiresIn: '24h' | '48h' | '72h') => Poll | null;
  voteOnPoll: (pollId: string, optionId: string) => void;
  addComment: (pollId: string, text: string) => Feedback;
  unlockPollComments: (pollId: string) => boolean; // Changed from unlockComment
  purchaseCoins: (bundleId: string) => void;
  getActivitySummary: () => ActivitySummary;
  completeOnboarding: (email: string, handle: string, displayName: string, age: number) => void;
  submitReactionFeedback: (profileOwnerId: string, reaction: ReactionType, text: string) => ReactionFeedback | null;
  unlockReactionFeedback: (feedbackId: string) => boolean;
  hideReactionFeedback: (feedbackId: string) => void;
  reportReactionFeedback: (feedbackId: string) => void;
  canSubmitFeedback: (profileOwnerId: string) => boolean;
  
  // Test toggles
  setSimulateLoading: (value: boolean) => void;
  setSimulateError: (value: boolean) => void;
};

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

// Coin bundles
const COIN_BUNDLES: Record<string, CoinBundle> = {
  bundle_100: { id: 'bundle_100', amount: 100, price: 0.99, currency: 'USD', displayName: '100 Coins' },
  bundle_250: { id: 'bundle_250', amount: 250, price: 1.99, currency: 'USD', displayName: '250 Coins' },
  bundle_600: { id: 'bundle_600', amount: 600, price: 3.99, currency: 'USD', displayName: '600 Coins' },
  bundle_1400: { id: 'bundle_1400', amount: 1400, price: 7.99, currency: 'USD', displayName: '1400 Coins' },
};

const UNLOCK_PRICE = 5;
const REACTION_UNLOCK_PRICE = 5;
const RATE_LIMIT_HOURS = 1;

// Initialize mock data
const createInitialUser = (): User => ({
  id: 'user1',
  handle: 'demo_user',
  email: 'demo@example.com',
  displayName: 'Demo User',
  isPrivate: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const createInitialPolls = (userId: string): Poll[] => {
  const now = Date.now();
  return [
    {
      id: 'poll1',
      authorId: userId,
      question: 'What do you think about my new profile picture?',
      options: [
        { id: 'opt1', pollId: 'poll1', label: 'Love it!', voteCount: 8 },
        { id: 'opt2', pollId: 'poll1', label: 'It\'s okay', voteCount: 5 },
        { id: 'opt3', pollId: 'poll1', label: 'Not your best', voteCount: 2 },
        { id: 'opt4', pollId: 'poll1', label: 'Change it ASAP', voteCount: 1 },
      ],
      expiresAt: new Date(now + 72 * 3600 * 1000).toISOString(),
      visibility: 'PUBLIC',
      status: 'ACTIVE',
      createdAt: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
      feedback: [
        {
          id: 'fb1',
          pollId: 'poll1',
          text: 'You look great! Keep it!',
          createdAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
          isRemoved: false,
          isUnlocked: false,
        },
        {
          id: 'fb2',
          pollId: 'poll1',
          text: 'The lighting could be better, but overall it\'s nice.',
          createdAt: new Date(now - 12 * 3600 * 1000).toISOString(),
          isRemoved: false,
          isUnlocked: false,
        },
      ],
    },
    {
      id: 'poll2',
      authorId: userId,
      question: 'Rate my latest Instagram post',
      options: [
        { id: 'opt5', pollId: 'poll2', label: '10/10', voteCount: 12 },
        { id: 'opt6', pollId: 'poll2', label: '8/10', voteCount: 8 },
        { id: 'opt7', pollId: 'poll2', label: '5/10', voteCount: 3 },
      ],
      expiresAt: new Date(now + 48 * 3600 * 1000).toISOString(),
      visibility: 'PUBLIC',
      status: 'ACTIVE',
      createdAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
      feedback: [
        {
          id: 'fb3',
          pollId: 'poll2',
          text: 'Absolutely amazing! This is your best work yet.',
          createdAt: new Date(now - 6 * 3600 * 1000).toISOString(),
          isRemoved: false,
          isUnlocked: false,
        },
      ],
    },
    {
      id: 'poll3',
      authorId: userId,
      question: 'Should I change my username?',
      options: [
        { id: 'opt8', pollId: 'poll3', label: 'Yes, definitely', voteCount: 5 },
        { id: 'opt9', pollId: 'poll3', label: 'No, keep it', voteCount: 10 },
      ],
      expiresAt: new Date(now - 24 * 3600 * 1000).toISOString(), // Expired
      visibility: 'PUBLIC',
      status: 'EXPIRED',
      createdAt: new Date(now - 5 * 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(now - 5 * 24 * 3600 * 1000).toISOString(),
      feedback: [],
    },
  ];
};

const createInitialWallet = (): Wallet => {
  const now = Date.now();
  return {
    balance: 50,
    transactions: [
      {
        id: 'tx1',
        type: 'BONUS',
        amount: 10,
        createdAt: new Date(now - 7 * 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'tx2',
        type: 'PURCHASE',
        amount: 100,
        createdAt: new Date(now - 7 * 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'tx3',
        type: 'UNLOCK',
        amount: 5,
        createdAt: new Date(now - 3 * 24 * 3600 * 1000).toISOString(),
      },
      {
        id: 'tx4',
        type: 'UNLOCK',
        amount: 5,
        createdAt: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
      },
    ],
  };
};

const createInitialReactionFeedback = (userId: string): ReactionFeedback[] => {
  const now = Date.now();
  return [
    {
      id: 'rf1',
      profileOwnerId: userId,
      reaction: 'COMPLIMENT',
      text: 'You are such an amazing person! Keep being awesome.',
      createdAt: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
      isLocked: true,
      isRemoved: false,
      isHidden: false,
      priceCoins: 5,
    },
    {
      id: 'rf2',
      profileOwnerId: userId,
      reaction: 'ADVICE',
      text: 'Maybe try posting more consistently? Your content is great!',
      createdAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
      isLocked: true,
      isRemoved: false,
      isHidden: false,
      priceCoins: 5,
    },
  ];
};

export const MockDataProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(createInitialUser());
  const [polls, setPolls] = useState<Poll[]>(() => createInitialPolls('user1'));
  const [wallet, setWallet] = useState<Wallet>(createInitialWallet);
  const [votedPollIds, setVotedPollIds] = useState<Set<string>>(new Set());
  const [unlockedPollIds, setUnlockedPollIds] = useState<Set<string>>(new Set()); // Changed from unlockedCommentIds
  const [reactionFeedback, setReactionFeedback] = useState<ReactionFeedback[]>(() => createInitialReactionFeedback('user1'));
  const [unlockedReactionIds, setUnlockedReactionIds] = useState<Set<string>>(new Set());
  const [lastFeedbackTime, setLastFeedbackTime] = useState<Record<string, number>>({});
  const [simulateLoading, setSimulateLoading] = useState(false);
  const [simulateError, setSimulateError] = useState(false);

  const createPoll = useCallback((question: string, options: string[], expiresIn: '24h' | '48h' | '72h'): Poll | null => {
    if (!currentUser) return null;
    
    const hours = expiresIn === '24h' ? 24 : expiresIn === '48h' ? 48 : 72;
    const expiresAt = new Date(Date.now() + hours * 3600 * 1000);
    
    const pollOptions: PollOption[] = options.map((label, index) => ({
      id: `opt_${Date.now()}_${index}`,
      pollId: '',
      label,
      voteCount: 0,
    }));

    const pollId = `poll_${Date.now()}`;
    const newPoll: Poll = {
      id: pollId,
      authorId: currentUser.id,
      question,
      options: pollOptions.map(opt => ({ ...opt, pollId })),
      expiresAt: expiresAt.toISOString(),
      visibility: 'PUBLIC',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      feedback: [],
    };

    setPolls(prev => [newPoll, ...prev]);
    return newPoll;
  }, [currentUser]);

  const voteOnPoll = useCallback((pollId: string, optionId: string) => {
    if (votedPollIds.has(pollId)) {
      return; // Already voted
    }

    setPolls(prev => prev.map(poll => {
      if (poll.id === pollId) {
        const updatedOptions = poll.options.map(opt => {
          if (opt.id === optionId) {
            return { ...opt, voteCount: (opt.voteCount || 0) + 1 };
          }
          return opt;
        });
        return { ...poll, options: updatedOptions };
      }
      return poll;
    }));

    setVotedPollIds(prev => new Set([...prev, pollId]));
  }, [votedPollIds]);

  const addComment = useCallback((pollId: string, text: string): Feedback => {
    const newFeedback: Feedback = {
      id: `fb_${Date.now()}`,
      pollId,
      text,
      createdAt: new Date().toISOString(),
      isRemoved: false,
      isUnlocked: false,
    };

    setPolls(prev => prev.map(poll => {
      if (poll.id === pollId) {
        return {
          ...poll,
          feedback: [...(poll.feedback || []), newFeedback],
        };
      }
      return poll;
    }));

    return newFeedback;
  }, []);

  const unlockPollComments = useCallback((pollId: string): boolean => {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) {
      return false;
    }

    // Calculate total price: number of comments * UNLOCK_PRICE
    const commentCount = poll.feedback?.filter(f => !f.isRemoved).length || 0;
    if (commentCount === 0) {
      return true; // No comments to unlock
    }

    const totalPrice = commentCount * UNLOCK_PRICE;

    if (wallet.balance < totalPrice) {
      return false; // Insufficient balance
    }

    if (unlockedPollIds.has(pollId)) {
      return true; // Already unlocked
    }

    // Deduct coins
    const newTransaction: CoinTransaction = {
      id: `tx_${Date.now()}`,
      type: 'UNLOCK',
      amount: totalPrice,
      createdAt: new Date().toISOString(),
    };

    setWallet(prev => ({
      balance: Math.max(0, prev.balance - totalPrice),
      transactions: [newTransaction, ...prev.transactions],
    }));

    // Mark poll as unlocked
    setUnlockedPollIds(prev => new Set([...prev, pollId]));

    // Mark all feedback in this poll as unlocked
    setPolls(prev => prev.map(p => {
      if (p.id === pollId) {
        return {
          ...p,
          feedback: p.feedback?.map(fb => ({ ...fb, isUnlocked: true })),
        };
      }
      return p;
    }));

    return true;
  }, [polls, wallet.balance, unlockedPollIds]);

  const purchaseCoins = useCallback((bundleId: string) => {
    const bundle = COIN_BUNDLES[bundleId];
    if (!bundle) {
      return;
    }

    const newTransaction: CoinTransaction = {
      id: `tx_${Date.now()}`,
      type: 'PURCHASE',
      amount: bundle.amount,
      createdAt: new Date().toISOString(),
    };

    setWallet(prev => ({
      balance: prev.balance + bundle.amount,
      transactions: [newTransaction, ...prev.transactions],
    }));
  }, []);

  const getActivitySummary = useCallback((): ActivitySummary => {
    // Count new votes (last 24 hours) and new comments (last 24 hours)
    const last24h = Date.now() - 24 * 3600 * 1000;
    
    let newVotes = 0;
    let newComments = 0;

    polls.forEach(poll => {
      // Count votes added in last 24h (simplified: count total votes as new)
      const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.voteCount || 0), 0);
      if (totalVotes > 0) {
        newVotes += totalVotes;
      }

      // Count comments from last 24h
      poll.feedback?.forEach(fb => {
        if (new Date(fb.createdAt).getTime() > last24h) {
          newComments++;
        }
      });
    });

    return { newVotes, newComments };
  }, [polls]);

  const completeOnboarding = useCallback((email: string, handle: string, displayName: string, _age: number) => {
    const newUser: User = {
      id: `user_${Date.now()}`,
      handle,
      email,
      displayName,
      isPrivate: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ageVerifiedAt: new Date().toISOString(),
    };
    setCurrentUser(newUser);
  }, []);

  const canSubmitFeedback = useCallback((profileOwnerId: string): boolean => {
    const lastTime = lastFeedbackTime[profileOwnerId];
    if (!lastTime) return true;
    
    const hoursSince = (Date.now() - lastTime) / (1000 * 60 * 60);
    return hoursSince >= RATE_LIMIT_HOURS;
  }, [lastFeedbackTime]);

  const submitReactionFeedback = useCallback((profileOwnerId: string, reaction: ReactionType, text: string): ReactionFeedback | null => {
    // Check rate limit
    if (!canSubmitFeedback(profileOwnerId)) {
      return null;
    }

    const newFeedback: ReactionFeedback = {
      id: `rf_${Date.now()}`,
      profileOwnerId,
      reaction,
      text,
      createdAt: new Date().toISOString(),
      isLocked: true,
      isRemoved: false,
      isHidden: false,
      priceCoins: REACTION_UNLOCK_PRICE,
    };

    setReactionFeedback(prev => [newFeedback, ...prev]);
    setLastFeedbackTime(prev => ({ ...prev, [profileOwnerId]: Date.now() }));
    
    return newFeedback;
  }, [canSubmitFeedback]);

  const unlockReactionFeedback = useCallback((feedbackId: string): boolean => {
    const feedback = reactionFeedback.find(f => f.id === feedbackId);
    if (!feedback) return false;
    
    if (!feedback.isLocked || unlockedReactionIds.has(feedbackId)) {
      return true; // Already unlocked
    }

    if (wallet.balance < feedback.priceCoins) {
      return false; // Insufficient balance
    }

    // Deduct coins
    const newTransaction: CoinTransaction = {
      id: `tx_${Date.now()}`,
      type: 'UNLOCK',
      amount: feedback.priceCoins,
      ref: feedbackId,
      createdAt: new Date().toISOString(),
    };

    setWallet(prev => ({
      balance: Math.max(0, prev.balance - feedback.priceCoins),
      transactions: [newTransaction, ...prev.transactions],
    }));

    // Mark as unlocked
    setUnlockedReactionIds(prev => new Set([...prev, feedbackId]));
    
    setReactionFeedback(prev => prev.map(f => 
      f.id === feedbackId 
        ? { ...f, isLocked: false, unlockedAt: new Date().toISOString() }
        : f
    ));

    return true;
  }, [reactionFeedback, unlockedReactionIds, wallet.balance]);

  const hideReactionFeedback = useCallback((feedbackId: string) => {
    setReactionFeedback(prev => prev.map(f => 
      f.id === feedbackId 
        ? { ...f, isHidden: true }
        : f
    ));
  }, []);

  const reportReactionFeedback = useCallback((feedbackId: string) => {
    const feedback = reactionFeedback.find(f => f.id === feedbackId);
    if (!feedback) return;

    // Check if unlocked within last 24h
    const shouldRefund = feedback.unlockedAt && 
      (Date.now() - new Date(feedback.unlockedAt).getTime()) < 24 * 3600 * 1000;

    if (shouldRefund) {
      // Refund coins
      const refundTransaction: CoinTransaction = {
        id: `tx_${Date.now()}`,
        type: 'REFUND',
        amount: feedback.priceCoins,
        ref: feedbackId,
        createdAt: new Date().toISOString(),
      };

      setWallet(prev => ({
        balance: prev.balance + feedback.priceCoins,
        transactions: [refundTransaction, ...prev.transactions],
      }));
    }

    // Mark as removed
    setReactionFeedback(prev => prev.map(f => 
      f.id === feedbackId 
        ? { 
            ...f, 
            isRemoved: true,
            refundedAt: shouldRefund ? new Date().toISOString() : undefined,
          }
        : f
    ));
  }, [reactionFeedback]);

  const value: MockDataContextType = {
    currentUser,
    polls,
    wallet,
    votedPollIds,
    unlockedPollIds,
    reactionFeedback,
    unlockedReactionIds,
    simulateLoading,
    simulateError,
    createPoll,
    voteOnPoll,
    addComment,
    unlockPollComments,
    purchaseCoins,
    getActivitySummary,
    completeOnboarding,
    submitReactionFeedback,
    unlockReactionFeedback,
    hideReactionFeedback,
    reportReactionFeedback,
    canSubmitFeedback,
    setSimulateLoading,
    setSimulateError,
  };

  return (
    <MockDataContext.Provider value={value}>
      {children}
    </MockDataContext.Provider>
  );
};

export const useMockData = () => {
  const context = useContext(MockDataContext);
  if (!context) {
    throw new Error('useMockData must be used within MockDataProvider');
  }
  return context;
};
