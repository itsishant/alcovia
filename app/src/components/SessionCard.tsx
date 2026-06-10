import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FocusSession } from '../types';

interface Props {
  session: FocusSession;
}

export function SessionCard({ session }: Props) {
  return (
    <View style={styles.card}>
      <Text>
        {session.durationMinutes} min — {session.state}
      </Text>
      {session.failureReason && (
        <Text style={styles.fail}>Reason: {session.failureReason}</Text>
      )}
      <Text style={styles.meta}>id: {session.sessionId.slice(0, 12)}…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 6,
    borderRadius: 4,
  },
  fail: { color: '#a00' },
  meta: { fontSize: 11, color: '#999' },
});
