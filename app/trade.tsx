import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTrading } from '@/contexts/trading-context';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function TradeScreen() {
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [quantity, setQuantity] = useState('');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const { instruments, placeTrade, getTradingPower, isAccountFrozen } = useTrading();
  const { user } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const frozen = isAccountFrozen();

  const selectedInstrument = instruments.find((inst) => inst.symbol === selectedSymbol);
  const qty = parseFloat(quantity) || 0;
  const exposure = selectedInstrument ? selectedInstrument.currentPrice * qty : 0;
  const tradingPower = getTradingPower();

  const handlePlaceTrade = () => {
    if (!selectedSymbol) {
      Alert.alert('Error', 'Please select an instrument');
      return;
    }

    if (!quantity || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (exposure > tradingPower) {
      Alert.alert('Error', 'Insufficient trading power');
      return;
    }

    const success = placeTrade(selectedSymbol, qty, side);

    if (success) {
      Alert.alert('Success', 'Trade placed successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
      setQuantity('');
    } else {
      Alert.alert('Error', 'Failed to place trade. Account may be frozen or insufficient margin.');
    }
  };

  if (frozen) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedView style={styles.frozenContainer}>
          <ThemedText type="title" style={styles.frozenTitle}>
            Trading Disabled
          </ThemedText>
          <ThemedText style={styles.frozenText}>
            Margin exhausted. Trading is disabled.
          </ThemedText>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tint }]}
            onPress={() => router.back()}>
            <ThemedText style={styles.buttonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Place Trade
        </ThemedText>

        {/* Side Selection */}
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Side</ThemedText>
          <ThemedView style={styles.sideContainer}>
            <TouchableOpacity
              style={[
                styles.sideButton,
                side === 'buy' && { backgroundColor: '#00cc00' },
                side === 'sell' && { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
              ]}
              onPress={() => setSide('buy')}>
              <ThemedText
                style={[styles.sideButtonText, side === 'buy' && { color: '#fff' }]}>
                BUY
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.sideButton,
                side === 'sell' && { backgroundColor: '#ff4444' },
                side === 'buy' && { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
              ]}
              onPress={() => setSide('sell')}>
              <ThemedText
                style={[styles.sideButtonText, side === 'sell' && { color: '#fff' }]}>
                SELL
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>

        {/* Instrument Selection */}
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Instrument</ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.instrumentsList}>
            {instruments.map((inst) => (
              <TouchableOpacity
                key={inst.symbol}
                style={[
                  styles.instrumentButton,
                  selectedSymbol === inst.symbol && { backgroundColor: colors.tint },
                ]}
                onPress={() => setSelectedSymbol(inst.symbol)}>
                <ThemedText
                  style={[
                    styles.instrumentButtonText,
                    selectedSymbol === inst.symbol && { color: '#fff' },
                  ]}>
                  {inst.symbol}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.instrumentPrice,
                    selectedSymbol === inst.symbol && { color: '#fff', opacity: 0.8 },
                  ]}>
                  ₹{inst.currentPrice.toFixed(2)}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </ThemedView>

        {/* Quantity Input */}
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Quantity</ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.icon }]}
            placeholder="Enter quantity"
            placeholderTextColor={colors.icon}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
          />
        </ThemedView>

        {/* Trade Summary */}
        {selectedInstrument && qty > 0 && (
          <ThemedView style={styles.summaryCard}>
            <ThemedText style={styles.summaryTitle}>Trade Summary</ThemedText>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Instrument:</ThemedText>
              <ThemedText style={styles.summaryValue}>{selectedInstrument.symbol}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Side:</ThemedText>
              <ThemedText style={styles.summaryValue}>{side.toUpperCase()}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Quantity:</ThemedText>
              <ThemedText style={styles.summaryValue}>{qty}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Entry Price:</ThemedText>
              <ThemedText style={styles.summaryValue}>
                ₹{selectedInstrument.currentPrice.toFixed(2)}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Exposure:</ThemedText>
              <ThemedText style={styles.summaryValue}>₹{exposure.toLocaleString()}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Trading Power:</ThemedText>
              <ThemedText style={styles.summaryValue}>₹{tradingPower.toLocaleString()}</ThemedText>
            </ThemedView>
          </ThemedView>
        )}

        {/* Place Trade Button */}
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: side === 'buy' ? '#00cc00' : '#ff4444' },
            (!selectedSymbol || !qty || exposure > tradingPower) && styles.disabledButton,
          ]}
          onPress={handlePlaceTrade}
          disabled={!selectedSymbol || !qty || exposure > tradingPower}>
          <ThemedText style={styles.buttonText}>
            {side === 'buy' ? 'BUY' : 'SELL'} {selectedSymbol || 'INSTRUMENT'}
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  sideContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  sideButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  sideButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  instrumentsList: {
    marginHorizontal: -4,
  },
  instrumentButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    minWidth: 100,
  },
  instrumentButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  instrumentPrice: {
    fontSize: 12,
    opacity: 0.7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  frozenContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  frozenTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  frozenText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.7,
  },
});

