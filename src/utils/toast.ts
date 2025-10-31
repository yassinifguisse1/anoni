import { Platform, ToastAndroid, Alert } from 'react-native';

type ToastType = 'success' | 'info' | 'error';

const showToast = (message: string, type: ToastType = 'info', duration: number = 2000) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, duration === 2000 ? ToastAndroid.SHORT : ToastAndroid.LONG);
  } else {
    // iOS - use Alert for now, could be replaced with a custom toast component
    // For MVP, we'll use a simple Alert with an OK button that auto-dismisses
    Alert.alert(type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ', message);
  }
};

export const Toast = {
  success: (message: string) => showToast(message, 'success'),
  info: (message: string) => showToast(message, 'info'),
  error: (message: string) => showToast(message, 'error'),
  show: (message: string, type?: ToastType) => showToast(message, type),
};

export default Toast;
