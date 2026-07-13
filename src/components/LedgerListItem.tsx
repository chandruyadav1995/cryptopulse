import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { PriceSnapshot } from '../types';

interface LedgerListItemProps {
  snapshot: PriceSnapshot;
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function LedgerListItemComponent({ snapshot }: LedgerListItemProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.time}>{formatTime(snapshot.timestamp)}</Text>
      <Text style={styles.price}>
        {snapshot.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </Text>
      <Text style={styles.currency}>{snapshot.currency}</Text>
    </View>
  );
}

// Item only depends on its own snapshot prop, which is a stable reference for
// every row except the newest one (Immer preserves identity for untouched
// array entries), so memo keeps recycled FlashList rows from re-rendering.
export const LedgerListItem = memo(LedgerListItemComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2A2A2E',
  },
  time: { color: '#8A8A8E', fontSize: 13, width: 90 },
  price: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', flex: 1, textAlign: 'right' },
  currency: { color: '#8A8A8E', fontSize: 13, width: 40, textAlign: 'right' },
});
