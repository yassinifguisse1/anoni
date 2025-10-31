import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMockData } from '../state/MockDataProvider';
import Toast from '../utils/toast';
import Haptic from '../utils/haptics';

export const Settings = () => {
  const navigation = useNavigation();
  const { currentUser } = useMockData();
  
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [handle, setHandle] = useState(currentUser?.handle || '');
  const [currency, setCurrency] = useState(currentUser?.currency || 'USD');
  const [language, setLanguage] = useState(currentUser?.language || 'en');

  const currencies = ['USD', 'EUR', 'GBP', 'SAR', 'AED'];
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'العربية' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
  ];

  const handleSave = () => {
    // In a real app, this would call an API to update user settings
    Alert.alert('Success', 'Settings saved!');
    Toast.success('Settings updated');
    Haptic.success();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Display Name */}
        <View style={styles.section}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your display name"
            maxLength={50}
          />
        </View>

        {/* Handle */}
        <View style={styles.section}>
          <Text style={styles.label}>Username (Handle)</Text>
          <TextInput
            style={styles.input}
            value={handle}
            onChangeText={setHandle}
            placeholder="@username"
            maxLength={30}
            autoCapitalize="none"
          />
          <Text style={styles.helperText}>
            Your profile link: yourapp.com/u/{handle || 'username'}
          </Text>
        </View>

        {/* Currency */}
        <View style={styles.section}>
          <Text style={styles.label}>Currency</Text>
          <View style={styles.optionsContainer}>
            {currencies.map((curr) => (
              <Pressable
                key={curr}
                style={[
                  styles.optionButton,
                  currency === curr && styles.optionButtonActive,
                ]}
                onPress={() => {
                  setCurrency(curr);
                  Haptic.light();
                }}
              >
                <Text style={[
                  styles.optionText,
                  currency === curr && styles.optionTextActive,
                ]}>
                  {curr}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Language */}
        <View style={styles.section}>
          <Text style={styles.label}>Language</Text>
          <View style={styles.optionsContainer}>
            {languages.map((lang) => (
              <Pressable
                key={lang.code}
                style={[
                  styles.optionButton,
                  language === lang.code && styles.optionButtonActive,
                ]}
                onPress={() => {
                  setLanguage(lang.code);
                  Haptic.light();
                }}
              >
                <Text style={[
                  styles.optionText,
                  language === lang.code && styles.optionTextActive,
                ]}>
                  {lang.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </Pressable>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    color: '#007AFF',
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 14,
    color: '#666',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  optionButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#e6f2ff',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
  },
  optionTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Settings;
