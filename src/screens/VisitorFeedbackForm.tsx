import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { Check } from 'lucide-react-native';
import { ReactionType } from '../types';
import { ReactionSelector } from '../components/ReactionSelector';
import { containsLinks, checkToxicity } from '../utils/validation';
import strings from '../i18n/strings';
import Toast from '../utils/toast';
import Haptic from '../utils/haptics';

type VisitorFeedbackFormProps = {
  profileOwnerId: string;
  onSubmit: (reaction: ReactionType, text: string) => void;
  canSubmit: boolean;
};

export const VisitorFeedbackForm = ({ profileOwnerId: _profileOwnerId, onSubmit, canSubmit }: VisitorFeedbackFormProps) => {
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
    Haptic.success();
  };

  const handleSendAnother = () => {
    setSubmitted(false);
    setSelectedReaction(null);
    setText('');
    setShowToxicityWarning(false);
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Check size={32} color="#34C759" />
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
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{strings.reactionFeedback.title}</Text>
      <Text style={styles.privacyNote}>{strings.reactionFeedback.privacyNote}</Text>

      <ReactionSelector
        selectedReaction={selectedReaction}
        onSelectReaction={setSelectedReaction}
      />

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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  privacyNote: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 4,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
    padding: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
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
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
  },
  successIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e6f9ec',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34C759',
    textAlign: 'center',
    marginBottom: 16,
  },
  sendAnotherButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  sendAnotherButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default VisitorFeedbackForm;
