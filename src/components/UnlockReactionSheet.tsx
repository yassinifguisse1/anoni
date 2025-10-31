import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReactionFeedback } from '../types';
import strings from '../i18n/strings';
import Haptic from '../utils/haptics';

type UnlockReactionSheetProps = {
  feedback: ReactionFeedback;
  balance: number;
  onUnlock: () => void;
  onGetCoins: () => void;
  onClose: () => void;
};

export const UnlockReactionSheet = ({
  feedback,
  balance,
  onUnlock,
  onGetCoins,
  onClose,
}: UnlockReactionSheetProps) => {
  const canAfford = balance >= feedback.priceCoins;

  const handleUnlock = () => {
    onUnlock();
    Haptic.success();
  };

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <SafeAreaView style={styles.sheetContainer}>
          <View style={styles.sheet}>
            <Text style={styles.title}>{strings.feedbackInbox.unlockSheetTitle}</Text>
            
            <Text style={styles.body}>
              {strings.feedbackInbox.unlockSheetBody.replace('{balance}', balance.toString())}
            </Text>

            <View style={styles.actions}>
              {canAfford ? (
                <>
                  <Pressable
                    style={styles.primaryButton}
                    onPress={handleUnlock}
                    accessible={true}
                    accessibilityLabel="Unlock feedback for 5 coins"
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryButtonText}>
                      {strings.feedbackInbox.unlockSheetPrimary}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={onClose}
                    accessible={true}
                    accessibilityLabel="Cancel"
                    accessibilityRole="button"
                  >
                    <Text style={styles.secondaryButtonText}>Cancel</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Pressable
                    style={styles.primaryButton}
                    onPress={onGetCoins}
                    accessible={true}
                    accessibilityLabel="Get more coins"
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryButtonText}>
                      {strings.feedbackInbox.unlockSheetSecondary}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={styles.secondaryButton}
                    onPress={onClose}
                    accessible={true}
                    accessibilityLabel="Cancel"
                    accessibilityRole="button"
                  >
                    <Text style={styles.secondaryButtonText}>Cancel</Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheetContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  sheet: {
    padding: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  actions: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default UnlockReactionSheet;

