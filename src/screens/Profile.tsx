import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Share, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Settings as SettingsIcon, Lock, MoreVertical } from 'lucide-react-native';
import { useMockData } from '../state/MockDataProvider';
import { Poll, ReactionFeedback, ReactionType } from '../types';
import { LeaveFeedbackSheet } from '../components/LeaveFeedbackSheet';
import { UnlockReactionSheet } from '../components/UnlockReactionSheet';
import Toast from '../utils/toast';
import Haptic from '../utils/haptics';
import strings from '../i18n/strings';

type ProfileProps = {
  handle?: string;
  isOwnProfile?: boolean;
};

const getReactionEmoji = (reaction: ReactionType): string => {
  switch (reaction) {
    case 'COMPLIMENT': return '😀';
    case 'SUPPORT': return '👍';
    case 'ADVICE': return '🧠';
    case 'NEUTRAL': return '😐';
    case 'ROAST': return '🙃';
  }
};

const getTimeAgo = (createdAt: string): string => {
  const now = Date.now();
  const created = new Date(createdAt).getTime();
  const diffMs = now - created;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  return 'Just now';
};

/**
 * Profile Component
 * 
 * Rendering rules:
 * - When isOwnProfile === true (viewing own profile):
 *   → Shows "Your Polls" section
 *   → Shows "Feedback" inbox section
 *   → Shows "Create Poll" button
 *   → Hides Leave Feedback widget
 * 
 * - When isOwnProfile === false (visitor viewing someone else's profile):
 *   → Shows Active Poll (if exists) or "No active poll" message
 *   → ALWAYS shows Leave Feedback widget (reaction picker + optional text)
 *   → Hides polls list, inbox, and create button
 * 
 * To test visitor mode: Navigate with a different handle
 * Example: navigation.navigate('Main', { screen: 'Profile', params: { handle: 'other_user' } })
 */
export const Profile = ({ handle, isOwnProfile = false }: ProfileProps) => {
  const navigation = useNavigation();
  const { 
    currentUser, 
    polls,
    reactionFeedback,
    wallet,
    simulateLoading,
    submitReactionFeedback,
    unlockReactionFeedback,
    hideReactionFeedback,
    reportReactionFeedback,
    canSubmitFeedback,
  } = useMockData();
  
  // All hooks must be called before any early returns
  const [unlockingFeedback, setUnlockingFeedback] = useState<ReactionFeedback | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [showFeedbackSheet, setShowFeedbackSheet] = useState(false);
  
  // Filter polls by author (using currentUser?.id to avoid errors if null)
  const profilePolls = useMemo(() => {
    if (!currentUser) return [];
    const profileUserId = isOwnProfile ? currentUser.id : 'other_user';
    return polls.filter(p => 
      isOwnProfile ? p.authorId === currentUser.id : p.authorId === profileUserId
    );
  }, [polls, currentUser, isOwnProfile]);

  // Sort: active first (by time remaining), then expired (newest first)
  const sortedPolls = useMemo(() => {
    const now = Date.now();
    const active = profilePolls
      .filter(p => p.status === 'ACTIVE')
      .sort((a, b) => {
        const aTime = new Date(a.expiresAt).getTime() - now;
        const bTime = new Date(b.expiresAt).getTime() - now;
        return aTime - bTime;
      });
    
    const expired = profilePolls
      .filter(p => p.status === 'EXPIRED')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return [...active, ...expired];
  }, [profilePolls]);

  // Filter reaction feedback for this profile
  const profileFeedback = useMemo(() => {
    if (!currentUser) return [];
    const profileUserId = isOwnProfile ? currentUser.id : 'other_user';
    return reactionFeedback
      .filter(f => f.profileOwnerId === profileUserId && !f.isRemoved && !f.isHidden)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reactionFeedback, currentUser, isOwnProfile]);
  
  if (!currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }
  
  const profileHandle = handle || currentUser.handle;
  // Determine if this is a visitor view: explicitly check if profileOwner !== currentUser
  // If isOwnProfile is false, we're definitely a visitor
  const profileUserId = isOwnProfile ? currentUser.id : 'other_user';
  const isVisitorView = !isOwnProfile;
  
  // Debug: Log visitor mode state (remove in production)
  if (__DEV__) {
    console.log('[Profile] isOwnProfile:', isOwnProfile, '| isVisitorView:', isVisitorView, '| profileUserId:', profileUserId);
  }

  const shareProfile = async () => {
    try {
      await Share.share({
        message: `Check out my profile and leave anonymous feedback: https://yourapp.com/u/${profileHandle}`,
      });
      Toast.success(strings.home.linkCopied);
      Haptic.light();
    } catch (error) {
      console.error('Error sharing profile:', error);
    }
  };

  const handleFeedbackSubmit = (reaction: ReactionType, text: string) => {
    const result = submitReactionFeedback(profileUserId, reaction, text);
    if (result) {
      Toast.success('Feedback submitted! It will appear in the owner\'s inbox.');
      Haptic.success();
      // Keep sheet open to show success state
    } else {
      Toast.error(strings.reactionFeedback.rateLimited);
      Haptic.medium();
    }
  };

  const handleUnlockFeedback = (feedback: ReactionFeedback) => {
    setUnlockingFeedback(feedback);
  };

  const handleUnlockConfirm = () => {
    if (!unlockingFeedback) return;
    
    const success = unlockReactionFeedback(unlockingFeedback.id);
    if (success) {
      Toast.success(strings.feedbackInbox.toastUnlocked);
      setUnlockingFeedback(null);
    } else {
      Toast.error('Failed to unlock feedback');
    }
  };

  const handleGetCoins = () => {
    setUnlockingFeedback(null);
    (navigation as any).navigate('Wallet');
  };

  const handleHideFeedback = (feedbackId: string) => {
    hideReactionFeedback(feedbackId);
    Toast.success(strings.feedbackInbox.toastHidden);
    Haptic.light();
    setShowMenu(null);
  };

  const handleReportFeedback = (feedbackId: string) => {
    reportReactionFeedback(feedbackId);
    Toast.success(strings.feedbackInbox.toastReported);
    Haptic.success();
    setShowMenu(null);
  };

  const renderPollCard = ({ item }: { item: Poll }) => {
    const expiresAt = new Date(item.expiresAt);
    const now = new Date();
    const hoursRemaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)));
    const isExpired = item.status === 'EXPIRED' || hoursRemaining <= 0;
    
    const commentsCount = item.feedback?.length || 0;
    const optionsCount = item.options.length;

    const metadata = isExpired
      ? 'Expired  •  final results'
      : `⏳ ${hoursRemaining}h remaining  •  ${optionsCount} options  •  ${commentsCount} comments`;

    return (
      <Pressable 
        style={[styles.pollCard, isExpired && styles.pollCardExpired]}
        onPress={() => (navigation as any).navigate('PollDetail', { poll: item })}
        accessible={true}
        accessibilityLabel={`Poll: ${item.question}. ${metadata}`}
        accessibilityRole="button"
      >
        <Text style={styles.pollQuestion}>{item.question}</Text>
        <Text style={[styles.pollMeta, isExpired && styles.pollMetaExpired]}>
          {metadata}
        </Text>
      </Pressable>
    );
  };

  const renderFeedbackItem = ({ item }: { item: ReactionFeedback }) => {
    const emoji = getReactionEmoji(item.reaction);
    const timeAgo = getTimeAgo(item.createdAt);
    const isLocked = item.isLocked;
    const preview = item.text.length > 20 ? item.text.substring(0, 20) + '...' : item.text;

    return (
      <View style={styles.feedbackItem}>
        <View style={styles.feedbackHeader}>
          <View style={styles.feedbackMeta}>
            <Text style={styles.feedbackEmoji}>{emoji}</Text>
            <Text style={styles.feedbackTime}>{timeAgo}</Text>
          </View>
          {!isLocked && (
            <Pressable
              style={styles.menuButton}
              onPress={() => setShowMenu(showMenu === item.id ? null : item.id)}
              accessible={true}
              accessibilityLabel="More options"
              accessibilityRole="button"
            >
              <MoreVertical size={18} color="#666" />
            </Pressable>
          )}
        </View>

        {isLocked ? (
          <>
            <View style={styles.lockedTextContainer}>
              <Text style={styles.lockedText}>{preview}</Text>
              <Lock size={14} color="#999" style={styles.lockIcon} />
            </View>
            <Pressable
              style={styles.unlockButton}
              onPress={() => handleUnlockFeedback(item)}
              accessible={true}
              accessibilityLabel={`Unlock feedback for ${item.priceCoins} coins`}
              accessibilityRole="button"
            >
              <Text style={styles.unlockButtonText}>
                {strings.feedbackInbox.unlockButton}
              </Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.feedbackText}>{item.text || '(No text)'}</Text>
        )}

        {showMenu === item.id && !isLocked && (
          <View style={styles.menuOverlay}>
            <Pressable
              style={styles.menuItem}
              onPress={() => handleHideFeedback(item.id)}
              accessible={true}
              accessibilityLabel="Hide feedback"
              accessibilityRole="button"
            >
              <Text style={styles.menuItemText}>Hide</Text>
            </Pressable>
            <Pressable
              style={styles.menuItem}
              onPress={() => handleReportFeedback(item.id)}
              accessible={true}
              accessibilityLabel="Report feedback"
              accessibilityRole="button"
            >
              <Text style={[styles.menuItemText, styles.menuItemDanger]}>Report</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  if (simulateLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {profileHandle.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.profileName}>@{profileHandle}</Text>
          </View>
          {isOwnProfile ? (
            <View style={styles.headerRight}>
              <Pressable 
                style={styles.settingsButton} 
                onPress={() => (navigation as any).navigate('Settings')}
                accessible={true}
                accessibilityLabel="Open settings"
                accessibilityRole="button"
              >
                <SettingsIcon size={20} color="#007AFF" />
              </Pressable>
              <Pressable 
                style={styles.shareButton} 
                onPress={shareProfile}
                accessible={true}
                accessibilityLabel="Share profile link"
                accessibilityRole="button"
              >
                <Text style={styles.shareButtonText}>{strings.profile.shareProfile}</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable 
              style={styles.followButton} 
              disabled
              accessible={true}
              accessibilityLabel="Follow user"
              accessibilityRole="button"
            >
              <Text style={styles.followButtonText}>{strings.profile.follow}</Text>
            </Pressable>
          )}
        </View>

        {/* Owner Mode vs Visitor Mode */}
        {!isVisitorView ? (
          <View style={styles.content}>
            {/* Polls Section */}
            <Text style={styles.sectionTitle}>{strings.profile.yourPolls}</Text>
            
            {sortedPolls.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  {strings.profile.noPolls}
                </Text>
              </View>
            ) : (
              <FlatList
                data={sortedPolls}
                renderItem={renderPollCard}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                contentContainerStyle={styles.pollsList}
              />
            )}

            {/* Feedback Inbox Section */}
            <View style={styles.feedbackSection}>
              <Text style={styles.sectionTitle}>{strings.feedbackInbox.title}</Text>
              <Text style={styles.sectionSubtitle}>{strings.feedbackInbox.subtitle}</Text>
              
              {/* TEMPORARY: Test visitor mode link */}
              <Pressable
                style={styles.testVisitorButton}
                onPress={() => (navigation as any).navigate('Main', { 
                  screen: 'Profile', 
                  params: { handle: 'test_visitor_user' } 
                })}
                accessible={true}
                accessibilityLabel="Test visitor mode"
                accessibilityRole="button"
              >
                <Text style={styles.testVisitorButtonText}>🧪 Test Visitor Mode (see Leave Feedback button)</Text>
              </Pressable>
              
              {profileFeedback.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>
                    {strings.feedbackInbox.emptyState}
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={profileFeedback}
                  renderItem={renderFeedbackItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  contentContainerStyle={styles.feedbackList}
                />
              )}
            </View>
          </View>
        ) : (
          /* Visitor Mode - Show Leave Feedback button + polls */
          <View style={styles.content}>
            {/* Leave Feedback Button - Primary CTA for visitors */}
            <Pressable
              style={styles.leaveFeedbackButton}
              onPress={() => setShowFeedbackSheet(true)}
              accessible={true}
              accessibilityLabel="Leave anonymous feedback"
              accessibilityRole="button"
            >
              <Text style={styles.leaveFeedbackButtonText}>Leave feedback</Text>
            </Pressable>

            {/* Show Active Poll if exists */}
            {(() => {
              const activePoll = sortedPolls.find(p => p.status === 'ACTIVE');
              if (activePoll) {
                const expiresAt = new Date(activePoll.expiresAt);
                const now = new Date();
                const hoursRemaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)));
                const isExpired = activePoll.status === 'EXPIRED' || hoursRemaining <= 0;

                return (
                  <View style={styles.visitorPollSection}>
                    <Text style={styles.sectionTitle}>{strings.profile.activePoll}</Text>
                    <View style={styles.pollCard}>
                      <Text style={styles.pollQuestion}>{activePoll.question}</Text>
                      <Text style={styles.pollMeta}>
                        {isExpired 
                          ? 'Expired  •  final results'
                          : `⏳ ${hoursRemaining}h remaining`}
                      </Text>
                      <Pressable
                        style={styles.viewPollButton}
                        onPress={() => (navigation as any).navigate('PollDetail', { poll: activePoll })}
                        accessible={true}
                        accessibilityLabel="View poll details"
                        accessibilityRole="button"
                      >
                        <Text style={styles.viewPollButtonText}>View Poll</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              }
              return (
                <View style={styles.noPollMessage}>
                  <Text style={styles.noPollText}>
                    No active poll right now. You can still leave feedback.
                  </Text>
                </View>
              );
            })()}
          </View>
        )}

        {/* Create Poll Button (Owner Only) */}
        {!isVisitorView && (
          <View style={styles.buttonSpacer} />
        )}
      </ScrollView>

      {!isVisitorView && (
        <Pressable 
          style={styles.createButton}
          onPress={() => (navigation as any).navigate('Create')}
          accessible={true}
          accessibilityLabel="Create new poll"
          accessibilityRole="button"
        >
          <Text style={styles.createButtonText}>{strings.profile.createNewPoll}</Text>
        </Pressable>
      )}

      {/* Leave Feedback Bottom Sheet (Visitor Only) */}
      {isVisitorView && (
        <LeaveFeedbackSheet
          visible={showFeedbackSheet}
          onClose={() => setShowFeedbackSheet(false)}
          onSubmit={handleFeedbackSubmit}
          canSubmit={canSubmitFeedback(profileUserId)}
        />
      )}

      {/* Unlock Feedback Sheet */}
      {unlockingFeedback && (
        <UnlockReactionSheet
          feedback={unlockingFeedback}
          balance={wallet.balance}
          onUnlock={handleUnlockConfirm}
          onGetCoins={handleGetCoins}
          onClose={() => setUnlockingFeedback(null)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  shareButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  shareButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  followButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    minHeight: 44,
    justifyContent: 'center',
  },
  followButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  leaveFeedbackButton: {
    backgroundColor: '#007AFF',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  leaveFeedbackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    marginTop: -8,
  },
  pollsList: {
    paddingBottom: 16,
  },
  pollCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  pollCardExpired: {
    opacity: 0.65,
    backgroundColor: '#f0f0f0',
  },
  pollQuestion: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 22,
  },
  pollMeta: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  pollMetaExpired: {
    color: '#999',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  visitorPollSection: {
    marginBottom: 20,
  },
  viewPollButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 12,
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  viewPollButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  noPollMessage: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  noPollText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  feedbackSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  testVisitorButton: {
    backgroundColor: '#FF9500',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  testVisitorButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  feedbackList: {
    paddingBottom: 16,
  },
  feedbackItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedbackMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedbackEmoji: {
    fontSize: 24,
  },
  feedbackTime: {
    fontSize: 13,
    color: '#999',
  },
  menuButton: {
    padding: 4,
  },
  lockedTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  lockedText: {
    fontSize: 15,
    color: '#999',
    flex: 1,
    fontStyle: 'italic',
  },
  lockIcon: {
    marginLeft: 8,
  },
  feedbackText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  unlockButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  unlockButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  menuOverlay: {
    position: 'absolute',
    top: 48,
    right: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
    zIndex: 10,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    minWidth: 120,
  },
  menuItemText: {
    fontSize: 15,
    color: '#333',
  },
  menuItemDanger: {
    color: '#FF3B30',
  },
  buttonSpacer: {
    height: 80,
  },
  createButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Profile;
