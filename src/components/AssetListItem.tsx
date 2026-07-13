import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { FlatAsset } from '../types';

interface AssetListItemProps {
  asset: FlatAsset;
}

function AssetListItemComponent({ asset }: AssetListItemProps) {
  return (
    <View style={styles.row}>
      <View style={styles.symbolBadge}>
        <Text style={styles.symbolText}>{asset.symbol.slice(0, 4)}</Text>
      </View>
      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {asset.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {asset.blockchain} · {asset.address}
        </Text>
      </View>
    </View>
  );
}

export const AssetListItem = memo(AssetListItemComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2A2A2E',
  },
  symbolBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#232326',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  symbolText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  meta: { flex: 1 },
  name: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  subtitle: { color: '#8A8A8E', fontSize: 12, marginTop: 2 },
});
