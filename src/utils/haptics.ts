import { Platform } from 'react-native';

// Simple haptic feedback implementation
// For React Native without expo-haptics, this will be a no-op
// Can be enhanced later with react-native-haptic-feedback if needed
const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' = 'light') => {
  if (Platform.OS === 'ios') {
    try {
      // Try to use expo-haptics if available
      // Dynamic import to avoid breaking if not installed
      const Haptics = require('expo-haptics');
      if (type === 'light') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      } else if (type === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      } else if (type === 'heavy') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      } else if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } catch (error) {
      // Silently fail if haptics not available
      // This allows the app to work without haptics
    }
  }
  // Android haptics would require additional library setup
};

export const Haptic = {
  light: () => triggerHaptic('light'),
  medium: () => triggerHaptic('medium'),
  heavy: () => triggerHaptic('heavy'),
  success: () => triggerHaptic('success'),
};

export default Haptic;