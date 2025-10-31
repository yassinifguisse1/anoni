import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Import provider
import { MockDataProvider, useMockData } from '../state/MockDataProvider';
import Haptic from '../utils/haptics';

// Import screens
import Onboarding from '../screens/Onboarding';
import Home from '../screens/Home';
import Profile from '../screens/Profile';
import PollDetail from '../screens/PollDetail';
import CreatePollSheet from '../screens/CreatePollSheet';
import UnlockSheet from '../screens/UnlockSheet';
import Wallet from '../screens/Wallet';
import Settings from '../screens/Settings';

// Types
import { Poll } from '../types';

// Define navigation types
export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  PollDetail: { poll: Poll };
  CreatePoll: undefined;
  UnlockFeedback: { feedbackId: string };
  Settings: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Create: undefined;
  Wallet: undefined;
  Profile: undefined;
};

// Create navigators
const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab icon renderer
const getTabIcon = (routeName: string, focused: boolean) => {
  let iconName = '';
  if (routeName === 'Home') {
    iconName = focused ? 'home' : 'home-outline';
  } else if (routeName === 'Create') {
    // Using 'add' which is closer to plus-square intent in Ionicons
    iconName = focused ? 'add' : 'add-outline';
  } else if (routeName === 'Wallet') {
    iconName = focused ? 'wallet' : 'wallet-outline';
  } else if (routeName === 'Profile') {
    iconName = focused ? 'person' : 'person-outline';
  }
  return iconName;
};

// Main tab navigator
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconName = getTabIcon(route.name, focused);
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'Home' }}
        listeners={{
          tabPress: () => {
            Haptic.light();
          },
        }}
      />
      <Tab.Screen 
        name="Create" 
        component={CreateScreen} 
        options={{ title: 'Create' }}
        listeners={{
          tabPress: () => {
            Haptic.light();
          },
        }}
      />
      <Tab.Screen 
        name="Wallet" 
        component={WalletScreen} 
        options={{ title: 'Wallet' }}
        listeners={{
          tabPress: () => {
            Haptic.light();
          },
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'Profile' }}
        listeners={{
          tabPress: () => {
            Haptic.light();
          },
        }}
      />
    </Tab.Navigator>
  );
};

// Screen components for tabs
const HomeScreen = () => <Home />;

const CreateScreenWrapper = ({ navigation }: any) => {
  const { createPoll } = useMockData();
  
  return (
    <CreatePollSheet 
      onClose={() => navigation.navigate('Home')}
      onSubmit={(question, options, expiresIn) => {
        createPoll(question, options, expiresIn);
        navigation.navigate('Home');
      }}
    />
  );
};

const CreateScreen = ({ navigation }: any) => <CreateScreenWrapper navigation={navigation} />;

const WalletScreen = () => <Wallet />;

const ProfileScreenWrapper = ({ route }: any) => {
  const { currentUser } = useMockData();
  
  if (!currentUser) {
    return null;
  }
  
  // Handle deep link: if handle is in route params, show that profile (visitor mode)
  // Otherwise show own profile
  // To test visitor mode: navigate to Profile with a different handle, e.g.:
  // navigation.navigate('Main', { screen: 'Profile', params: { handle: 'other_user' } })
  const handleFromRoute = route?.params?.handle;
  const isOwnProfile = !handleFromRoute || handleFromRoute === currentUser.handle;
  
  // Debug log for testing
  if (__DEV__) {
    console.log('[ProfileScreenWrapper] handleFromRoute:', handleFromRoute, '| currentUser.handle:', currentUser.handle, '| isOwnProfile:', isOwnProfile);
  }
  
  return (
    <Profile 
      handle={handleFromRoute || currentUser.handle}
      isOwnProfile={isOwnProfile}
    />
  );
};

const ProfileScreen = (props: any) => <ProfileScreenWrapper {...props} />;

// Stack screen components
const PollDetailScreen = ({ route }: any) => {
  const { polls, currentUser } = useMockData();
  
  // Handle both direct poll object and pollId from deep link
  let poll: Poll | undefined;
  if (route.params?.poll) {
    poll = route.params.poll;
  } else if (route.params?.pollId) {
    poll = polls.find(p => p.id === route.params.pollId);
  }
  
  if (!poll) {
    // Fallback: show first poll or handle error
    poll = polls[0];
  }
  
  const isOwnPoll = poll?.authorId === currentUser?.id;
  
  return poll ? (
    <PollDetail 
      poll={poll}
      isOwnPoll={isOwnPoll}
    />
  ) : null;
};

const CreatePollStackScreen = ({ navigation }: any) => {
  const { createPoll } = useMockData();
  return (
    <CreatePollSheet 
      onClose={() => navigation.goBack()}
      onSubmit={(question, options, expiresIn) => {
        createPoll(question, options, expiresIn);
        navigation.goBack();
      }}
    />
  );
};

const UnlockFeedbackScreen = ({ route, navigation }: any) => {
  const { wallet, unlockPollComments, polls } = useMockData();
  // Find the poll that contains this feedback
  let poll = null;
  let feedback = null;
  for (const p of polls) {
    const fb = p.feedback?.find(f => f.id === route.params.feedbackId);
    if (fb) {
      poll = p;
      feedback = fb;
      break;
    }
  }
  
  if (!poll || !feedback) {
    // Fallback - should not happen but handle gracefully
    navigation.goBack();
    return null;
  }
  
  return (
    <UnlockSheet 
      feedback={feedback}
      wallet={wallet}
      onClose={() => navigation.goBack()}
      onUnlock={() => {
        // Unlock all comments for the poll that contains this feedback
        if (unlockPollComments(poll.id)) {
          navigation.goBack();
        }
      }}
      onAddCoins={() => (navigation as any).navigate('Wallet')}
    />
  );
};

// Deep linking configuration
const linking: any = {
  prefixes: ['yourapp://', 'https://yourapp.com', 'http://yourapp.com'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Profile: 'u/:handle',
          Wallet: 'wallet',
          Create: 'create',
        },
      },
      PollDetail: 'poll/:pollId',
    },
  },
};

// Root navigation
const NavigationContent = () => {
  const { currentUser, completeOnboarding } = useMockData();

  const handleOnboarding = (email: string, handle: string, displayName: string, age: number) => {
    // Age is validated in Onboarding, we pass it through but don't use it
    completeOnboarding(email, handle, displayName, age);
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer linking={linking}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!currentUser ? (
            <Stack.Screen name="Onboarding">
              {(props) => <Onboarding {...props} onComplete={handleOnboarding} />}
            </Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen 
                name="PollDetail" 
                component={PollDetailScreen}
              />
              <Stack.Screen 
                name="CreatePoll" 
                component={CreatePollStackScreen}
              />
              <Stack.Screen 
                name="UnlockFeedback" 
                component={UnlockFeedbackScreen}
              />
              <Stack.Screen 
                name="Settings" 
                component={Settings}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

// Export navigation wrapped with provider
export const Navigation = () => {
  return (
    <MockDataProvider>
      <NavigationContent />
    </MockDataProvider>
  );
};

export default Navigation;