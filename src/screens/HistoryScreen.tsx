import { FlashList } from '@shopify/flash-list';
import React, { useCallback } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { LedgerListItem } from '../components/LedgerListItem';
import type { PriceSnapshot } from '../types';

// Deliberately does not read AppPreferencesContext at all — neither the accent
// nor currency context — so nothing here re-renders when the Dashboard's accent
// toggle fires. Combined with LedgerListItem's memo, rows only ever re-render
// when their own snapshot changes.
export function HistoryScreen() {
  const history = useAppSelector((state) => state.livePrice.history);

  const renderItem = useCallback(({ item }: { item: PriceSnapshot }) => <LedgerListItem snapshot={item} />, []);
  const keyExtractor = useCallback((item: PriceSnapshot) => item.id, []);

  const reversedHistory = React.useMemo(() => [...history].reverse(), [history]);

  return (
    <SafeAreaView style={styles.container}>
      {reversedHistory.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Waiting for the first snapshot…</Text>
        </View>
      ) : (
        <FlashList data={reversedHistory} renderItem={renderItem} keyExtractor={keyExtractor} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F12' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#8A8A8E' },
});
