import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { ReactionType } from '../types';
import strings from '../i18n/strings';
import Haptic from '../utils/haptics';

type ReactionSelectorProps = {
  selectedReaction: ReactionType | null;
  onSelectReaction: (reaction: ReactionType) => void;
};

const reactions: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'COMPLIMENT', emoji: '😀', label: strings.reactionFeedback.reactions.COMPLIMENT },
  { type: 'SUPPORT', emoji: '👍', label: strings.reactionFeedback.reactions.SUPPORT },
  { type: 'ADVICE', emoji: '🧠', label: strings.reactionFeedback.reactions.ADVICE },
  { type: 'NEUTRAL', emoji: '😐', label: strings.reactionFeedback.reactions.NEUTRAL },
  { type: 'ROAST', emoji: '🙃', label: strings.reactionFeedback.reactions.ROAST },
];

export const ReactionSelector = ({ selectedReaction, onSelectReaction }: ReactionSelectorProps) => {
  return (
    <View style={styles.container}>
      {reactions.map(({ type, emoji, label }) => {
        const isSelected = selectedReaction === type;
        return (
          <Pressable
            key={type}
            style={[styles.reactionButton, isSelected && styles.reactionButtonSelected]}
            onPress={() => {
              onSelectReaction(type);
              Haptic.light();
            }}
            accessible={true}
            accessibilityLabel={`Select reaction: ${label}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
          >
            <Text style={styles.reactionEmoji}>{emoji}</Text>
            <Text style={[styles.reactionLabel, isSelected && styles.reactionLabelSelected]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  reactionButton: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    minWidth: 70,
    minHeight: 70,
  },
  reactionButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#e6f2ff',
  },
  reactionEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  reactionLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  reactionLabelSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default ReactionSelector;

