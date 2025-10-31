import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShoppingCart, Unlock, Gift, RotateCcw } from 'lucide-react-native';
import { useMockData } from '../state/MockDataProvider';
import { CoinTransaction, CoinBundle } from '../types';

// Coin bundles - these match the provider
const COIN_BUNDLES: CoinBundle[] = [
  {
    id: 'bundle_100',
    amount: 100,
    price: 0.99,
    currency: 'USD',
    displayName: '100 Coins',
  },
  {
    id: 'bundle_250',
    amount: 250,
    price: 1.99,
    currency: 'USD',
    displayName: '250 Coins',
  },
  {
    id: 'bundle_600',
    amount: 600,
    price: 3.99,
    currency: 'USD',
    displayName: '600 Coins',
  },
  {
    id: 'bundle_1400',
    amount: 1400,
    price: 7.99,
    currency: 'USD',
    displayName: '1400 Coins',
  },
];

export const Wallet = () => {
  const { wallet, purchaseCoins } = useMockData();

  const handlePurchase = (bundle: CoinBundle) => {
    Alert.alert(
      'Purchase Coins',
      `Buy ${bundle.amount} coins for ${bundle.currency} ${bundle.price.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Buy', 
          onPress: () => {
            purchaseCoins(bundle.id);
            Alert.alert('Success', `Purchased ${bundle.amount} coins!`);
          }
        }
      ]
    );
  };

  const renderBundleItem = ({ item }: { item: CoinBundle }) => (
    <Pressable 
      style={styles.bundleItem}
      onPress={() => handlePurchase(item)}
    >
      <Text style={styles.bundleAmount}>{item.amount}</Text>
      <Text style={styles.bundleCoins}>coins</Text>
      <Text style={styles.bundlePrice}>
        {item.currency} {item.price.toFixed(2)}
      </Text>
    </Pressable>
  );

  const renderTransactionItem = ({ item }: { item: CoinTransaction }) => {
    let Icon;
    let label;
    
    if (item.type === 'PURCHASE') {
      Icon = ShoppingCart;
      label = 'Purchase';
    } else if (item.type === 'UNLOCK') {
      Icon = Unlock;
      label = 'Unlock';
    } else if (item.type === 'BONUS') {
      Icon = Gift;
      label = 'Bonus';
    } else {
      Icon = RotateCcw;
      label = 'Refund';
    }

    return (
      <View style={styles.transactionItem}>
        <View style={styles.transactionLeft}>
          <Icon size={20} color="#666" style={{ marginRight: 8 }} />
          <View>
            <Text style={styles.transactionType}>{label}</Text>
            <Text style={styles.transactionDate}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <Text style={[
          styles.transactionAmount,
          (item.type === 'PURCHASE' || item.type === 'BONUS' || item.type === 'REFUND') 
            ? styles.positiveAmount 
            : styles.negativeAmount
        ]}>
          {(item.type === 'PURCHASE' || item.type === 'BONUS' || item.type === 'REFUND') ? '+' : '-'}
          {item.amount}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Wallet</Text>
      
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Your Balance</Text>
        <Text style={styles.balanceAmount}>
          {wallet.balance}
          <Text style={styles.coinText}> coins</Text>
        </Text>
      </View>
      
      <Text style={styles.sectionTitle}>Buy Coins</Text>
      <FlatList
        data={COIN_BUNDLES}
        renderItem={renderBundleItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bundlesList}
      />
      
      <Text style={styles.sectionTitle}>Transaction History</Text>
      {wallet.transactions.length > 0 ? (
        <FlatList
          data={wallet.transactions}
          renderItem={renderTransactionItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.transactionsList}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No transactions yet. Purchase coins to get started!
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  balanceCard: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    marginBottom: 8,
  },
  balanceAmount: {
    color: 'white',
    fontSize: 36,
    fontWeight: 'bold',
  },
  coinText: {
    fontSize: 18,
    fontWeight: 'normal',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  bundlesList: {
    paddingBottom: 16,
  },
  bundleItem: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 100,
    alignItems: 'center',
  },
  bundleAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bundleCoins: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  bundlePrice: {
    fontSize: 14,
    fontWeight: '500',
  },
  transactionsList: {
    paddingBottom: 16,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '500',
  },
  transactionDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  positiveAmount: {
    color: 'green',
  },
  negativeAmount: {
    color: 'red',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default Wallet;