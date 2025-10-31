export const containsLinks = (text: string): boolean => {
  const urlPattern = /(https?:\/\/|www\.)/i;
  return urlPattern.test(text);
};

export const checkToxicity = (text: string): boolean => {
  // Simple keyword list for MVP
  const toxicKeywords = ['hate', 'kill', 'die', 'stupid', 'ugly', 'loser', 'dumb', 'idiot'];
  const lowerText = text.toLowerCase();
  return toxicKeywords.some(word => lowerText.includes(word));
};

