import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable, 
  TextInput, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Lock } from 'lucide-react-native';
import { useMockData } from '../state/MockDataProvider';
import { Poll, PollOption, Feedback } from '../types';

type PollDetailProps = {
  poll: Poll;
  isOwnPoll?: boolean;
};

export const PollDetail = ({ poll: initialPoll, isOwnPoll = false }: PollDetailProps) => {
  const navigation = useNavigation();
  const { 
    polls, 
    votedPollIds, 
    unlockedPollIds,
    voteOnPoll,
    addComment,
    unlockPollComments,
    wallet 
  } = useMockData();

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Get the latest poll data from provider
  const poll = polls.find(p => p.id === initialPoll.id) || initialPoll;
  const hasVoted = votedPollIds.has(poll.id);

  // Calculate time remaining
  const expiresAt = new Date(poll.expiresAt);
  const now = new Date();
  const hoursRemaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)));
  const isExpired = hoursRemaining <= 0 || poll.status === 'EXPIRED';

  // Calculate vote totals and percentages
  const voteTotals = useMemo(() => {
    const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.voteCount || 0), 0);
    return poll.options.map(opt => {
      const count = opt.voteCount || 0;
      const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
      return { optionId: opt.id, count, percentage, totalVotes };
    });
  }, [poll.options]);

  useEffect(() => {
    // If already voted, set the selected option (we'd need to track which one was selected)
    // For now, we'll just show results
  }, [hasVoted]);

  const handleVote = () => {
    if (!selectedOption || isExpired || isOwnPoll || hasVoted) return;
    
    voteOnPoll(poll.id, selectedOption);
    Alert.alert('Success', 'Your vote has been recorded!');
  };

  const handleSubmitFeedback = async () => {
    if (!feedback.trim() || isExpired || isOwnPoll || feedback.length > 200) return;
    
    setSubmittingFeedback(true);
    try {
      addComment(poll.id, feedback.trim());
      setFeedback('');
      Alert.alert('Success', 'Your feedback has been submitted anonymously!');
    } catch {
      Alert.alert('Error', 'Failed to submit your feedback. Please try again.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Calculate unlock info for this poll
  const commentCount = useMemo(() => {
    return poll.feedback?.filter(f => !f.isRemoved).length || 0;
  }, [poll.feedback]);

  const unlockPrice = commentCount * 5; // UNLOCK_PRICE = 5
  const areCommentsUnlocked = unlockedPollIds.has(poll.id);

  const handleUnlockAll = () => {
    if (wallet.balance < unlockPrice) {
      Alert.alert(
        'Insufficient Balance',
        `You need ${unlockPrice} coins to unlock all comments. Get coins now?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Get Coins', 
            onPress: () => (navigation as any).navigate('Wallet')
          }
        ]
      );
      return;
    }

    Alert.alert(
      'Unlock All Comments',
      `Unlock all ${commentCount} comments for ${unlockPrice} coins?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Unlock', 
          onPress: () => {
            const success = unlockPollComments(poll.id);
            if (success) {
              Alert.alert('Success', 'All comments unlocked!');
            } else {
              Alert.alert('Error', 'Failed to unlock comments.');
            }
          }
        }
      ]
    );
  };

  const renderOption = (option: PollOption) => {
    const voteData = voteTotals.find(v => v.optionId === option.id);
    const percentage = voteData?.percentage || 0;
    const voteCount = voteData?.count || 0;
    const isSelected = selectedOption === option.id;
    const showResults = hasVoted || isOwnPoll;

    return (
      <Pressable
        key={option.id}
        style={[
          styles.option,
          isSelected && !showResults && styles.optionSelected,
          showResults && styles.optionResults,
        ]}
        onPress={() => !isOwnPoll && !isExpired && !hasVoted && setSelectedOption(option.id)}
        disabled={isOwnPoll || isExpired || hasVoted}
      >
        {showResults && (
          <View 
            style={[
              styles.percentageBar, 
              { width: `${percentage}%` }
            ]} 
          />
        )}
        <View style={styles.optionContent}>
          <Text style={styles.optionLabel}>{option.label}</Text>
          {showResults && (
            <Text style={styles.optionStats}>
              {voteCount} votes ({percentage}%)
            </Text>
          )}
        </View>
      </Pressable>
    );
  };

  const renderFeedback = (item: Feedback) => {
    return (
      <View key={item.id} style={styles.feedbackItem}>
        <Text style={styles.feedbackText}>{item.text}</Text>
        <Text style={styles.feedbackTime}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.headerTitle}>
          {isOwnPoll ? 'Your Poll' : 'Poll'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.question}>{poll.question}</Text>
        
        <Text style={styles.timeRemaining}>
          {isExpired 
            ? 'Poll has ended' 
            : `${hoursRemaining} hours remaining`}
        </Text>
        
        <View style={styles.optionsContainer}>
          {poll.options.map((option) => renderOption(option))}
        </View>
        
        {!isOwnPoll && !isExpired && !hasVoted && (
          <Pressable 
            style={[styles.voteButton, !selectedOption && styles.voteButtonDisabled]}
            onPress={handleVote}
            disabled={!selectedOption}
          >
            <Text style={styles.voteButtonText}>Submit Vote</Text>
          </Pressable>
        )}
        
        <Text style={styles.sectionTitle}>
          Anonymous comments ({commentCount})
        </Text>
        
        {!isOwnPoll && !isExpired && (
          <View style={styles.feedbackInputContainer}>
            <TextInput
              style={styles.feedbackInput}
              placeholder="Write your anonymous feedback..."
              value={feedback}
              onChangeText={setFeedback}
              multiline
              maxLength={200}
            />
            <Text style={styles.charCount}>{feedback.length}/200</Text>
            <Pressable 
              style={[
                styles.submitFeedbackButton,
                (!feedback.trim() || submittingFeedback) && styles.submitFeedbackButtonDisabled
              ]}
              onPress={handleSubmitFeedback}
              disabled={!feedback.trim() || submittingFeedback}
            >
              {submittingFeedback ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={styles.submitFeedbackButtonText}>Send</Text>
              )}
            </Pressable>
          </View>
        )}

        {/* Unlock all comments button (shown if comments exist and are locked) */}
        {commentCount > 0 && !areCommentsUnlocked && (
          <View style={styles.unlockAllContainer}>
            <View style={styles.lockedCommentsHeader}>
              <Lock size={18} color="#333" />
              <Text style={styles.lockedCommentsText}>
                {commentCount} comments are locked
              </Text>
            </View>
            <Text style={styles.unlockAllHelper}>
              Unlock to view all feedback
            </Text>
            <Pressable 
              style={[
                styles.unlockAllButton,
                wallet.balance < unlockPrice && styles.unlockAllButtonDisabled
              ]}
              onPress={handleUnlockAll}
              disabled={wallet.balance < unlockPrice}
            >
              <Text style={styles.unlockAllButtonText}>
                Unlock all {commentCount} comments for {unlockPrice} coins
              </Text>
            </Pressable>
            {wallet.balance < unlockPrice && (
              <Pressable 
                style={styles.getCoinsButton}
                onPress={() => (navigation as any).navigate('Wallet')}
              >
                <Text style={styles.getCoinsButtonText}>Get Coins</Text>
              </Pressable>
            )}
          </View>
        )}
        
        {/* Show comments only if unlocked */}
        {areCommentsUnlocked && poll.feedback && poll.feedback.length > 0 ? (
          <View style={styles.feedbackList}>
            {poll.feedback
              .filter(item => !item.isRemoved)
              .map(item => renderFeedback(item))}
          </View>
        ) : commentCount === 0 ? (
          <Text style={styles.noFeedback}>No feedback yet.</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  question: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
  },
  timeRemaining: {
    color: '#666',
    marginBottom: 24,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  option: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  optionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#e6f2ff',
  },
  optionResults: {
    borderColor: '#ddd',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  optionLabel: {
    fontSize: 16,
    flex: 1,
  },
  optionStats: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  percentageBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    zIndex: 0,
  },
  voteButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  voteButtonDisabled: {
    backgroundColor: '#ccc',
  },
  voteButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  feedbackInputContainer: {
    marginBottom: 24,
  },
  feedbackInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 16,
    marginBottom: 4,
  },
  charCount: {
    fontSize: 12,
    color: '#888',
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  submitFeedbackButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  submitFeedbackButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitFeedbackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  feedbackList: {
    marginBottom: 24,
  },
  feedbackItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  feedbackText: {
    fontSize: 16,
    marginBottom: 8,
  },
  lockedFeedback: {
    fontSize: 16,
    marginBottom: 8,
    color: '#666',
  },
  unlockAllContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  lockedCommentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  lockedCommentsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  unlockAllHelper: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  unlockAllButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  unlockAllButtonDisabled: {
    backgroundColor: '#ccc',
  },
  unlockAllButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  getCoinsButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  getCoinsButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  feedbackTime: {
    fontSize: 12,
    color: '#888',
    alignSelf: 'flex-end',
  },
  noFeedback: {
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
});

export default PollDetail;