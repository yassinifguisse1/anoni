import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Check } from 'lucide-react-native';
import { ReactionType } from '../types';
import { ReactionSelector } from './ReactionSelector';
import { containsLinks, checkToxicity } from '../utils/validation';
import strings from '../i18n/strings';
import Toast from '../utils/toast';
import Haptic from '../utils/haptics';

type LeaveFeedbackSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (reaction: ReactionType, text: string) => void;
  canSubmit: boolean;
};

export const LeaveFeedbackSheet = ({ visible, onClose, onSubmit, canSubmit }: LeaveFeedbackSheetProps) => {
  const [selectedReaction, setSelectedReaction] = useState<ReactionType | null>(null);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showToxicityWarning, setShowToxicityWarning] = useState(false);

  const handleTextChange = (value: string) => {
    setText(value);
    
    // Check toxicity
    if (value.trim() && checkToxicity(value)) {
      setShowToxicityWarning(true);
    } else {
      setShowToxicityWarning(false);
    }
  };

  const handleSubmit = () => {
    if (!selectedReaction) {
      Toast.error('Please select a reaction');
      return;
    }

    if (!canSubmit) {
      Toast.error(strings.reactionFeedback.rateLimited);
      return;
    }

    if (text.trim() && containsLinks(text)) {
      Toast.error(strings.reactionFeedback.noLinks);
      return;
    }

    onSubmit(selectedReaction, text.trim());
    setSubmitted(true);
    Haptic.light();
  };

  const handleSendAnother = () => {
    setSubmitted(false);
    setSelectedReaction(null);
    setText('');
    setShowToxicityWarning(false);
  };

  const handleClose = () => {
    setSubmitted(false);
    setSelectedReaction(null);
    setText('');
    setShowToxicityWarning(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.placeholder} />
          <Text style={styles.title}>{strings.reactionFeedback.title}</Text>
          <Pressable
            style={styles.closeButton}
            onPress={handleClose}
            accessible={true}
            accessibilityLabel="Close"
            accessibilityRole="button"
          >
            <X size={24} color="#666" />
          </Pressable>
        </View>

        {/* Handle bar */}
        <View style={styles.handleBar} />

        <ScrollView style={styles.content}>
          {submitted ? (
            /* Success State */
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <Check size={40} color="#34C759" />
              </View>
              <Text style={styles.successText}>{strings.reactionFeedback.success}</Text>
              {canSubmit && (
                <Pressable
                  style={styles.sendAnotherButton}
                  onPress={handleSendAnother}
                  accessible={true}
                  accessibilityLabel="Send another feedback"
                  accessibilityRole="button"
                >
                  <Text style={styles.sendAnotherButtonText}>Send another</Text>
                </Pressable>
              )}
              <Pressable
                style={styles.doneButton}
                onPress={handleClose}
                accessible={true}
                accessibilityLabel="Done"
                accessibilityRole="button"
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </Pressable>
            </View>
          ) : (
            /* Form */
            <>
              <Text style={styles.privacyNote}>{strings.reactionFeedback.privacyNote}</Text>

              <Text style={styles.sectionLabel}>Reaction (required)</Text>
              <ReactionSelector
                selectedReaction={selectedReaction}
                onSelectReaction={setSelectedReaction}
              />

              <Text style={styles.sectionLabel}>Optional message</Text>
              <TextInput
                style={styles.textInput}
                placeholder={strings.reactionFeedback.placeholder}
                value={text}
                onChangeText={handleTextChange}
                multiline
                maxLength={200}
                textAlignVertical="top"
                accessible={true}
                accessibilityLabel="Optional feedback text"
              />
              
              <View style={styles.inputFooter}>
                <Text style={styles.charCount}>{text.length}/200</Text>
                {showToxicityWarning && (
                  <Text style={styles.toxicityWarning}>
                    {strings.reactionFeedback.keepKind}
                  </Text>
                )}
              </View>

              <Pressable
                style={[
                  styles.submitButton,
                  !selectedReaction && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={!selectedReaction}
                accessible={true}
                accessibilityLabel="Submit anonymous feedback"
                accessibilityRole="button"
              >
                <Text style={styles.submitButtonText}>{strings.reactionFeedback.ctaSubmit}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 8,
    minWidth: 40,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  handleBar: {
    width: 36,
    height: 5,
    backgroundColor: '#ddd',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  privacyNote: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 24,
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  charCount: {
    fontSize: 12,
    color: '#888',
  },
  toxicityWarning: {
    fontSize: 11,
    color: '#FF3B30',
    fontStyle: 'italic',
    flex: 1,
    textAlign: 'right',
    marginLeft: 8,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e6f9ec',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34C759',
    textAlign: 'center',
    marginBottom: 32,
  },
  sendAnotherButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 12,
    width: '100%',
  },
  sendAnotherButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  doneButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    minHeight: 48,
    justifyContent: 'center',
    width: '100%',
  },
  doneButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default LeaveFeedbackSheet;

