import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  isOnline: boolean;
  pendingCount: number;
}

export function SyncStatus({ isOnline, pendingCount }: Props) {
  return (
    <View style={styles.bar}>
      <Text>{isOnline ? '🟢 Online' : '🔴 Offline'}</Text>
      <Text>Pending: {pendingCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8,
    backgroundColor: '#f0f0f0',
  },
});
