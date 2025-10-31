import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type OnboardingProps = {
  onComplete: (email: string, handle: string, displayName: string, age: number) => void;
};

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [step, setStep] = useState<'age' | 'details'>('age');
  const [age, setAge] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [handle, setHandle] = useState<string>('');
  const [displayName, setDisplayName] = useState<string>('');

  const handleAgeSubmit = () => {
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 16) {
      Alert.alert(
        'Age Restriction',
        'You must be at least 16 years old to use this app.',
        [{ text: 'OK' }]
      );
      return;
    }
    setStep('details');
  };

  const handleDetailsSubmit = () => {
    // Basic validation
    if (!email.includes('@') || handle.length < 3 || displayName.length < 2) {
      Alert.alert('Invalid Input', 'Please fill in all fields correctly.');
      return;
    }

    // Submit to parent component/navigation
    onComplete(email, handle, displayName, parseInt(age, 10));
  };

  return (
    <SafeAreaView style={styles.container}>
      {step === 'age' ? (
        <View style={styles.formContainer}>
          <Text style={styles.title}>Welcome to AnonFeedback</Text>
          <Text style={styles.subtitle}>First, let's confirm your age</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Your age"
            value={age}
            onChangeText={setAge}
            keyboardType="number-pad"
            maxLength={2}
          />
          
          <Pressable 
            style={styles.button}
            onPress={handleAgeSubmit}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
          
          <Text style={styles.disclaimer}>
            You must be at least 16 years old to use this app.
          </Text>
        </View>
      ) : (
        <View style={styles.formContainer}>
          <Text style={styles.title}>Create Your Profile</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Username (handle)"
            value={handle}
            onChangeText={(text) => setHandle(text.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            autoCapitalize="none"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Display Name"
            value={displayName}
            onChangeText={setDisplayName}
          />
          
          <Pressable 
            style={styles.button}
            onPress={handleDetailsSubmit}
          >
            <Text style={styles.buttonText}>Create Account</Text>
          </Pressable>
          
          <Text style={styles.helperText}>
            Your handle will be used in your profile link:
            {handle ? ` yourapp.com/u/${handle}` : ''}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  formContainer: {
    padding: 20,
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disclaimer: {
    marginTop: 20,
    color: '#666',
    textAlign: 'center',
    fontSize: 14,
  },
  helperText: {
    marginTop: 20,
    color: '#666',
    fontSize: 14,
  },
});

export default Onboarding;
