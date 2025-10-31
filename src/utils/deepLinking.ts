/**
 * Deep linking configuration and utilities
 * 
 * This file contains configuration for handling deep links to profiles
 * and polls in the app. It supports both Universal Links (iOS) and App Links (Android).
 */

/**
 * Parses a deep link URL and extracts relevant parameters
 * 
 * @param url The deep link URL to parse
 * @returns An object with extracted parameters or null if the URL doesn't match expected patterns
 */
export const parseDeepLink = (url: string): DeepLinkParams | null => {
  try {
    const parsedUrl = new URL(url);
    const pathSegments = parsedUrl.pathname.split('/').filter(Boolean);
    
    // Profile link: /u/[handle]
    if (pathSegments[0] === 'u' && pathSegments[1]) {
      return {
        type: 'profile',
        handle: pathSegments[1]
      };
    }
    
    // Poll link: /p/[id]
    if (pathSegments[0] === 'p' && pathSegments[1]) {
      return {
        type: 'poll',
        id: pathSegments[1]
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error parsing deep link:', error);
    return null;
  }
};

/**
 * Generates a shareable profile link
 * 
 * @param handle User handle
 * @returns A shareable URL for the user's profile
 */
export const getProfileShareLink = (handle: string): string => {
  return `https://yourapp.com/u/${handle}`;
};

/**
 * Generates a shareable poll link
 * 
 * @param pollId Poll ID
 * @returns A shareable URL for the poll
 */
export const getPollShareLink = (pollId: string): string => {
  return `https://yourapp.com/p/${pollId}`;
};

/**
 * Generates a share card image URL
 * 
 * @param pollId Poll ID
 * @returns URL for the poll's share card image
 */
export const getShareCardUrl = (pollId: string): string => {
  return `https://yourapp.com/s/${pollId}.png`;
};

/**
 * Types for deep link parameters
 */
export type ProfileLinkParams = {
  type: 'profile';
  handle: string;
};

export type PollLinkParams = {
  type: 'poll';
  id: string;
};

export type DeepLinkParams = ProfileLinkParams | PollLinkParams;

/**
 * React Navigation linking configuration
 */
export const linkingConfig = {
  prefixes: ['https://yourapp.com', 'yourapp://'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: '',
          Profile: 'profile',
        }
      },
      PollDetail: 'p/:id',
      Profile: 'u/:handle',
    }
  },
  // Custom function to handle links that don't match the config above
  getStateFromPath: (path: string) => {
    // Custom parsing logic if needed
    return undefined;
  }
};
