import { FlashList } from '@shopify/flash-list';
import React, { useCallback, useMemo } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Switch, Text, View } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { AssetListItem } from '../components/AssetListItem';
import { useAccentColor, useFiatCurrency } from '../context/AppPreferencesContext';
import { useHeavyLoadDataset } from '../features/heavyLoad/useHeavyLoadDataset';
import { useLivePricePolling } from '../features/livePrice/useLivePricePolling';
import { useGuardedNavigation } from '../navigation/useGuardedNavigation';
import type { FiatCurrency } from '../types';

const CURRENCIES: FiatCurrency[] = ['USD', 'GBP', 'EUR'];

const CURRENCY_SYMBOL: Record<FiatCurrency, string> = { USD: '$', GBP: '£', EUR: '€' };

export function DashboardScreen() {
  const { accent, cycleAccent } = useAccentColor();
  const { currency, setCurrency } = useFiatCurrency();

  useLivePricePolling(currency);

  const price = useAppSelector((state) => state.livePrice.currentPrice);
  const status = useAppSelector((state) => state.livePrice.status);

  const [heavyLoadEnabled, setHeavyLoadEnabled] = React.useState(false);
  const { assets, isLoading } = useHeavyLoadDataset(heavyLoadEnabled);

  const navigation = useGuardedNavigation();

  const goToHistory = useCallback(() => {
    navigation.navigate('History');
  }, [navigation]);

  const renderAsset = useCallback(({ item }: { item: (typeof assets)[number] }) => (
    <AssetListItem asset={item} />
  ), []);
  const assetKeyExtractor = useCallback((item: (typeof assets)[number]) => item.key, []);

  const formattedPrice = useMemo(() => {
    if (price === null) return '—';
    return `${CURRENCY_SYMBOL[currency]}${price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, [price, currency]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>BTC Spot Price</Text>
        <Text style={[styles.price, { color: accent }]}>{formattedPrice}</Text>
        <Text style={styles.status}>{status === 'loading' && price === null ? 'Loading…' : `Updated every 10s`}</Text>
      </View>

      <View style={styles.row}>
        {CURRENCIES.map((option) => (
          <Pressable
            key={option}
            onPress={() => setCurrency(option)}
            style={[
              styles.pill,
              option === currency && { backgroundColor: accent, borderColor: accent },
            ]}
          >
            <Text style={[styles.pillText, option === currency && styles.pillTextActive]}>{option}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <Pressable style={[styles.secondaryButton, { borderColor: accent }]} onPress={cycleAccent}>
          <Text style={[styles.secondaryButtonText, { color: accent }]}>Cycle accent color</Text>
        </Pressable>
        <Pressable style={[styles.secondaryButton, { borderColor: accent }]} onPress={goToHistory}>
          <Text style={[styles.secondaryButtonText, { color: accent }]}>View ledger history</Text>
        </Pressable>
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Simulate Heavy Load ({assets.length || 0} rows)</Text>
        <Switch value={heavyLoadEnabled} onValueChange={setHeavyLoadEnabled} trackColor={{ true: accent }} />
      </View>

      {heavyLoadEnabled && (
        <View style={styles.listContainer}>
          {isLoading && assets.length === 0 ? (
            <Text style={styles.status}>Fetching DIA asset directory…</Text>
          ) : (
            <FlashList data={assets} renderItem={renderAsset} keyExtractor={assetKeyExtractor} />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F12' },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 },
  label: { color: '#8A8A8E', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 },
  price: { fontSize: 44, fontWeight: '700', marginTop: 4 },
  status: { color: '#8A8A8E', fontSize: 12, marginTop: 4 },
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 16 },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2E',
  },
  pillText: { color: '#8A8A8E', fontWeight: '600' },
  pillTextActive: { color: '#0F0F12' },
  secondaryButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryButtonText: { fontWeight: '600', fontSize: 13 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  listContainer: { flex: 1, marginTop: 12 },
});
