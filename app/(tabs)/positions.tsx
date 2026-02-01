import React from 'react';
import { StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTrading } from '@/contexts/trading-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { Position } from '@/types/trading';

export default function PositionsScreen() {
  const { positions, closePosition, isAccountFrozen } = useTrading();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const frozen = isAccountFrozen();

  const handleClosePosition = (position: Position) => {
    Alert.alert(
      'Close Position',
      `Close ${position.quantity} ${position.symbol} @ ₹${position.currentPrice.toFixed(2)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close',
          style: 'destructive',
          onPress: () => closePosition(position.id),
        },
      ]
    );
  };

  const renderPosition = ({ item }: { item: Position }) => {
    const isPositive = item.unrealizedPnL >= 0;
    const pnlColor = isPositive ? '#00cc00' : '#ff4444';

    return (
      <ThemedView style={styles.positionCard}>
        <ThemedView style={styles.positionHeader}>
          <ThemedView>
            <ThemedText style={styles.symbol}>{item.symbol}</ThemedText>
            <ThemedText style={styles.side}>
              {item.side.toUpperCase()} • Qty: {item.quantity}
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.pnlContainer}>
            <ThemedText style={[styles.pnl, { color: pnlColor }]}>
              {isPositive ? '+' : ''}₹{item.unrealizedPnL.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.positionDetails}>
          <ThemedView style={styles.detailRow}>
            <ThemedText style={styles.detailLabel}>Entry Price:</ThemedText>
            <ThemedText style={styles.detailValue}>₹{item.entryPrice.toFixed(2)}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.detailRow}>
            <ThemedText style={styles.detailLabel}>Current Price:</ThemedText>
            <ThemedText style={styles.detailValue}>₹{item.currentPrice.toFixed(2)}</ThemedText>
          </ThemedView>
          <ThemedView style={styles.detailRow}>
            <ThemedText style={styles.detailLabel}>Exposure:</ThemedText>
            <ThemedText style={styles.detailValue}>₹{item.exposure.toLocaleString()}</ThemedText>
          </ThemedView>
        </ThemedView>

        {!frozen && (
          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: colors.tint }]}
            onPress={() => handleClosePosition(item)}>
            <ThemedText style={styles.closeButtonText}>Close Position</ThemedText>
          </TouchableOpacity>
        )}
      </ThemedView>
    );
  };

  if (positions.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Positions
          </ThemedText>
        </ThemedView>
        <ThemedView style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>No open positions</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Positions
        </ThemedText>
        <ThemedText style={styles.subtitle}>{positions.length} open position(s)</ThemedText>
      </ThemedView>

      <FlatList
        data={positions}
        renderItem={renderPosition}
        keyExtractor={(item) => item.id}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.7,
  },
  positionCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
  },
  positionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  side: {
    fontSize: 14,
    opacity: 0.7,
  },
  pnlContainer: {
    alignItems: 'flex-end',
  },
  pnl: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  positionDetails: {
    gap: 8,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  closeButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

