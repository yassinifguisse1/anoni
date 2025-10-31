import React, { useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Pressable, 
  Share, 
  RefreshControl,
  ActivityIndicator,
  Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Lock, Star } from 'lucide-react-native';
import { useMockData } from '../state/MockDataProvider';
import { Poll } from '../types';
import Toast from '../utils/toast';
import Haptic from '../utils/haptics';
import strings from '../i18n/strings';

export const Home = () => {
  const navigation = useNavigation();
  const { 
    currentUser, 
    polls, 
    getActivitySummary,
    simulateLoading 
  } = useMockData();
  
  const activitySummary = useMemo(() => getActivitySummary(), [getActivitySummary]);
  
  // Sort polls: active first (by time remaining), then expired (newest first)
  const sortedPolls = useMemo(() => {
    const now = Date.now();
    const active = polls
      .filter(p => p.status === 'ACTIVE')
      .sort((a, b) => {
        const aTime = new Date(a.expiresAt).getTime() - now;
        const bTime = new Date(b.expiresAt).getTime() - now;
        return aTime - bTime; // Ascending (closest expiry first)
      });
    
    const expired = polls
      .filter(p => p.status === 'EXPIRED')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return [...active, ...expired];
  }, [polls]);

  if (simulateLoading || !currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  const handleCopyHandle = () => {
    try {
      Clipboard.setString(currentUser.handle);
      Toast.success(strings.home.handleCopied);
      Haptic.light();
    } catch (error) {
      console.error('Error copying handle:', error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my profile and leave anonymous feedback: https://yourapp.com/u/${currentUser.handle}`,
      });
      Toast.success(strings.home.linkCopied);
      Haptic.light();
    } catch (error) {
      console.error('Error sharing profile:', error);
    }
  };


  const renderPollCard = ({ item }: { item: Poll }) => {
    const expiresAt = new Date(item.expiresAt);
    const now = new Date();
    const hoursRemaining = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60)));
    const isExpired = item.status === 'EXPIRED' || hoursRemaining <= 0;
    
    const lockedCount = item.feedback?.filter(fb => !fb.isUnlocked && !fb.isRemoved).length || 0;
    const commentsCount = item.feedback?.length || 0;
    const optionsCount = item.options.length;
    
    // Truncate question (1-2 lines)
    const displayQuestion = item.question.length > 100 
      ? item.question.substring(0, 100) + '...' 
      : item.question;

    // Build metadata line with proper spacing
    const metadata = isExpired
      ? 'Expired  •  final results'
      : `⏳ ${hoursRemaining}h remaining  •  ${optionsCount} options  •  ${commentsCount} comments`;

    // Build accessibility label
    const accessibilityLabel = `Poll: ${item.question}. ${metadata}.${lockedCount > 0 ? ' Has locked comments.' : ''}`;

    return (
      <Pressable 
        style={[styles.pollCard, isExpired && styles.pollCardExpired]}
        onPress={() => (navigation as any).navigate('PollDetail', { poll: item })}
        accessible={true}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
      >
        <View style={styles.pollHeader}>
          <Text style={styles.pollQuestion}>{displayQuestion}</Text>
              {!isExpired && lockedCount > 0 && (
                <Lock size={16} color="#666" accessible={false} />
              )}
        </View>
        <Text style={[styles.pollMeta, isExpired && styles.pollMetaExpired]}>
          {metadata}
        </Text>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>
        {strings.home.emptyState}
      </Text>
      <Pressable 
        style={styles.emptyStateButton}
        onPress={() => (navigation as any).navigate('Create')}
        accessible={true}
        accessibilityLabel="Create your first poll"
        accessibilityRole="button"
      >
        <Text style={styles.emptyStateButtonText}>{strings.home.createPoll}</Text>
      </Pressable>
    </View>
  );

  const handleRefresh = () => {
    // In a real app, this would reload data
    // For mock, we just simulate refresh
    setTimeout(() => {}, 1000);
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
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={handleCopyHandle}
          style={styles.handleContainer}
          accessible={true}
          accessibilityLabel={`Copy handle ${currentUser.handle} to clipboard`}
          accessibilityRole="button"
        >
          <Text style={styles.handle}>@{currentUser.handle}</Text>
        </Pressable>
        <Pressable 
          style={styles.shareButton} 
          onPress={handleShare}
          accessible={true}
          accessibilityLabel="Share profile link"
          accessibilityRole="button"
        >
          <Text style={styles.shareButtonText}>{strings.common.share}</Text>
        </Pressable>
      </View>

      {/* Activity Banner */}
      {(activitySummary.newVotes > 0 || activitySummary.newComments > 0) && (
        <Pressable 
          style={styles.activityStrip}
          onPress={() => {
            // Optional: scroll to newest or navigate to activity
            Haptic.light();
          }}
          accessible={true}
          accessibilityLabel={`${activitySummary.newVotes} new votes and ${activitySummary.newComments} new comments`}
          accessibilityRole="button"
        >
          <Star size={16} color="#007AFF" style={styles.activityIcon} />
          <Text style={styles.activityText}>
            {strings.home.activityStrip
              .replace('{newVotes}', activitySummary.newVotes.toString())
              .replace('{newComments}', activitySummary.newComments.toString())}
          </Text>
        </Pressable>
      )}

      {/* Polls Section */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>{strings.home.title}</Text>
        
        {sortedPolls.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={sortedPolls}
            renderItem={renderPollCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.pollsList}
            refreshControl={
              <RefreshControl refreshing={false} onRefresh={handleRefresh} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  handleContainer: {
    minHeight: 44, // Accessibility: minimum tap target
    justifyContent: 'center',
  },
  handle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  shareButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    minHeight: 44, // Accessibility: minimum tap target
    justifyContent: 'center',
  },
  shareButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  activityStrip: {
    backgroundColor: '#f0f7ff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    minHeight: 44, // Accessibility
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    marginRight: 8,
  },
  activityText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  pollsList: {
    paddingBottom: 16,
  },
  pollCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 18, // 16-20px as per spec
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  pollCardExpired: {
    opacity: 0.65, // 60-70% opacity as per spec
    backgroundColor: '#f0f0f0',
  },
  pollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  pollQuestion: {
    fontSize: 17, // 17-18px semibold as per spec
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
    lineHeight: 22,
  },
  pollMeta: {
    fontSize: 14, // 14-15px as per spec
    color: '#666', // neutral-500
    lineHeight: 20,
  },
  pollMetaExpired: {
    color: '#999',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyStateButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    minHeight: 44, // Accessibility
    justifyContent: 'center',
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Home;