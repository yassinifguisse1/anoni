import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Feedback, Wallet } from '../types';

type UnlockSheetProps = {
  feedback: Feedback;
  wallet?: Wallet;
  onClose: () => void;
  onUnlock: (feedbackId: string) => void;
  onAddCoins: () => void;
};

export const UnlockSheet = ({ 
  feedback, 
  wallet, 
  onClose, 
  onUnlock,
  onAddCoins 
}: UnlockSheetProps) => {
  const UNLOCK_PRICE = 5; // 5 coins to unlock
  const hasEnoughCoins = wallet && wallet.balance >= UNLOCK_PRICE;

  const handleUnlock = () => {
    if (!hasEnoughCoins) {
      Alert.alert(
        'Insufficient Balance',
        'You don\'t have enough coins to unlock this feedback.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Coins', onPress: onAddCoins }
        ]
      );
      return;
    }

    Alert.alert(
      'Unlock Feedback',
      `Spend ${UNLOCK_PRICE} coins to unlock this feedback?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Unlock', 
          onPress: () => {
            onUnlock(feedback.id);
            onClose();
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.handle} />
      
      <View style={styles.content}>
        <Text style={styles.title}>Unlock Feedback</Text>
        
        <View style={styles.feedbackPreview}>
          <Text style={styles.previewLabel}>Preview:</Text>
          <Text style={styles.previewText}>
            {feedback.text.substring(0, 15)}...
          </Text>
        </View>
        
        {feedback.hints && (
          <View style={styles.hintsContainer}>
            <Text style={styles.hintsTitle}>Available Hints:</Text>
            
            {feedback.hints.sentiment && (
              <View style={styles.hintItem}>
                <Text style={styles.hintLabel}>Sentiment:</Text>
                <Text style={[
                  styles.hintValue,
                  feedback.hints.sentiment === 'positive' && styles.positiveText,
                  feedback.hints.sentiment === 'negative' && styles.negativeText,
                ]}>
                  {feedback.hints.sentiment}
                </Text>
              </View>
            )}
            
            {feedback.hints.topWords && feedback.hints.topWords.length > 0 && (
              <View style={styles.hintItem}>
                <Text style={styles.hintLabel}>Top words:</Text>
                <Text style={styles.hintValue}>
                  {feedback.hints.topWords.join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}
        
        <View style={styles.walletInfo}>
          <Text style={styles.balanceLabel}>Your Balance:</Text>
          <Text style={styles.balanceValue}>
            {wallet ? `${wallet.balance} coins` : 'Loading...'}
          </Text>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Unlock Price:</Text>
          <Text style={styles.priceValue}>{UNLOCK_PRICE} coins</Text>
        </View>
        
        <Text style={styles.disclaimer}>
          Unlocking will reveal the full feedback content. The author remains anonymous.
        </Text>
      </View>
      
      <View style={styles.footer}>
        <Pressable style={styles.cancelButton} onPress={onClose}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
        
        <Pressable 
          style={[styles.unlockButton, !hasEnoughCoins && styles.unlockButtonDisabled]}
          onPress={handleUnlock}
        >
          <Text style={styles.unlockButtonText}>
            {hasEnoughCoins ? 'Unlock Now' : 'Add Coins'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '60%',
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: '#ddd',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 10,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  feedbackPreview: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  previewLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  previewText: {
    fontSize: 16,
    fontStyle: 'italic',
  },
  hintsContainer: {
    marginBottom: 20,
  },
  hintsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  hintItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  hintLabel: {
    fontSize: 14,
    color: '#666',
    width: 80,
  },
  hintValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  positiveText: {
    color: 'green',
  },
  negativeText: {
    color: 'red',
  },
  walletInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  balanceLabel: {
    fontSize: 16,
  },
  balanceValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  priceLabel: {
    fontSize: 16,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  disclaimer: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#444',
    fontSize: 16,
    fontWeight: '600',
  },
  unlockButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  unlockButtonDisabled: {
    backgroundColor: '#ccc',
  },
  unlockButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default UnlockSheet;
