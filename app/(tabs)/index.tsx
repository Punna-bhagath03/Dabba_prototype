import React from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  View,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useTrading } from '@/contexts/trading-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const { getEquity, getTradingPower, getTotalPnL, isAccountFrozen } = useTrading();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];

  if (!user) {
    return null;
  }

  const equity = getEquity();
  const tradingPower = getTradingPower();
  const totalPnL = getTotalPnL();
  const frozen = isAccountFrozen();
  const accountStatus = frozen ? 'FROZEN' : 'ACTIVE';
  const statusColor = frozen ? '#ff4444' : '#00cc00';

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={false} />}>
        <ThemedView style={styles.header}>
          <ThemedView>
            <ThemedText type="title" style={styles.title}>
              Dashboard
            </ThemedText>
            <ThemedText style={styles.username}>@{user.username}</ThemedText>
          </ThemedView>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <ThemedText style={styles.logoutText}>Logout</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Account Status Badge */}
        <ThemedView style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <ThemedText style={[styles.statusText, { color: statusColor }]}>
            {accountStatus}
          </ThemedText>
        </ThemedView>

        {frozen && (
          <ThemedView style={styles.frozenWarning}>
            <ThemedText style={styles.frozenText}>
              ⚠️ Margin exhausted. Trading is disabled.
            </ThemedText>
          </ThemedView>
        )}

        {/* Key Metrics */}
        <ThemedView style={styles.metricsContainer}>
          <ThemedView style={styles.metricCard}>
            <ThemedText style={styles.metricLabel}>Available Balance</ThemedText>
            <ThemedText style={styles.metricValue}>₹{user.deposit.toLocaleString()}</ThemedText>
          </ThemedView>

          <ThemedView style={styles.metricCard}>
            <ThemedText style={styles.metricLabel}>Leverage</ThemedText>
            <ThemedText style={styles.metricValue}>{user.leverage}×</ThemedText>
          </ThemedView>

          <ThemedView style={styles.metricCard}>
            <ThemedText style={styles.metricLabel}>Trading Power</ThemedText>
            <ThemedText style={styles.metricValue}>₹{tradingPower.toLocaleString()}</ThemedText>
          </ThemedView>

          <ThemedView style={styles.metricCard}>
            <ThemedText style={styles.metricLabel}>Equity</ThemedText>
            <ThemedText
              style={[
                styles.metricValue,
                { color: equity >= user.deposit ? '#00cc00' : '#ff4444' },
              ]}>
              ₹{equity.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.metricCard}>
            <ThemedText style={styles.metricLabel}>Total P&L</ThemedText>
            <ThemedText
              style={[
                styles.metricValue,
                { color: totalPnL >= 0 ? '#00cc00' : '#ff4444' },
              ]}>
              {totalPnL >= 0 ? '+' : ''}₹{totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        {/* Quick Actions */}
        <ThemedView style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.tint }, frozen && styles.disabledButton]}
            onPress={() => router.push('/trade')}
            disabled={frozen}>
            <ThemedText style={styles.actionButtonText}>Place Trade</ThemedText>
          </TouchableOpacity>
        </ThemedView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    opacity: 0.7,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  logoutText: {
    fontSize: 14,
    color: '#0a7ea4',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  frozenWarning: {
    backgroundColor: '#ff444420',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  frozenText: {
    color: '#ff4444',
    fontSize: 14,
    textAlign: 'center',
  },
  metricsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(10, 126, 164, 0.1)',
  },
  metricLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
