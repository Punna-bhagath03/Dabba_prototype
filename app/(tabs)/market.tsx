import React from 'react';
import { StyleSheet, FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTrading } from '@/contexts/trading-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Instrument } from '@/types/trading';

export default function MarketScreen() {
  const { instruments } = useTrading();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  const renderInstrument = ({ item }: { item: Instrument }) => {
    const isPositive = item.change >= 0;
    const changeColor = isPositive ? '#00cc00' : '#ff4444';

    return (
      <ThemedView style={styles.instrumentCard}>
        <ThemedView style={styles.instrumentHeader}>
          <ThemedView>
            <ThemedText style={styles.symbol}>{item.symbol}</ThemedText>
            <ThemedText style={styles.name}>{item.name}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.priceContainer}>
            <ThemedText style={styles.price}>₹{item.currentPrice.toLocaleString()}</ThemedText>
            <ThemedView style={styles.changeContainer}>
              <ThemedText style={[styles.change, { color: changeColor }]}>
                {isPositive ? '+' : ''}
                {item.change.toFixed(2)} ({isPositive ? '+' : ''}
                {item.changePercent.toFixed(2)}%)
              </ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Market Watch
        </ThemedText>
        <ThemedText style={styles.subtitle}>Live prices (updated every 2s)</ThemedText>
      </ThemedView>

      <FlatList
        data={instruments}
        renderItem={renderInstrument}
        keyExtractor={(item) => item.symbol}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  instrumentCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
  },
  instrumentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    opacity: 0.7,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  change: {
    fontSize: 14,
    fontWeight: '600',
  },
});

