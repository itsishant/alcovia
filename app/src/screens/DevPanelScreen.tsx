import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { SessionCard } from '../components/SessionCard';

const DEVICES = ['device-1', 'device-2'];

export function DevPanelScreen() {
  const deviceId = useAppStore((s) => s.deviceId);
  const isOnline = useAppStore((s) => s.isOnline);
  const state = useAppStore((s) => s.state);
  const pendingEvents = useAppStore((s) => s.pendingEvents);
  const syncLogs = useAppStore((s) => s.syncLogs);
  const setOnline = useAppStore((s) => s.setOnline);
  const syncNow = useAppStore((s) => s.syncNow);
  const switchDevice = useAppStore((s) => s.switchDevice);

  if (!state) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Dev Panel</Text>

      <Text style={styles.section}>Device</Text>
      <View style={styles.row}>
        {DEVICES.map((id) => (
          <Pressable
            key={id}
            style={[styles.chip, deviceId === id && styles.chipActive]}
            onPress={() => void switchDevice(id)}
          >
            <Text>{id}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>Connectivity</Text>
      <View style={styles.row}>
        <Pressable
          style={[styles.button, isOnline && styles.buttonActive]}
          onPress={() => setOnline(true)}
        >
          <Text>Go Online</Text>
        </Pressable>
        <Pressable
          style={[styles.button, !isOnline && styles.buttonActive]}
          onPress={() => setOnline(false)}
        >
          <Text>Go Offline</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={() => void syncNow()}>
          <Text>Sync Now</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Stats</Text>
      <Text>Coins: {state.coins}</Text>
      <Text>Streak: {state.streak}</Text>
      <Text>Focus minutes: {state.focusMinutes}</Text>
      <Text>Logical clock: {state.logicalClock}</Text>

      <Text style={styles.section}>
        Pending events ({pendingEvents.length})
      </Text>
      {pendingEvents.map((e) => (
        <Text key={e.eventId} style={styles.mono}>
          {e.type} v{e.version} — {e.eventId.slice(0, 16)}…
        </Text>
      ))}

      <Text style={styles.section}>Sessions ({state.sessions.length})</Text>
      {state.sessions.map((s) => (
        <SessionCard key={s.sessionId} session={s} />
      ))}

      <Text style={styles.section}>
        Notifications ({state.notifications.length})
      </Text>
      {state.notifications.map((n) => (
        <Text key={n.notificationId} style={styles.mono}>
          {n.message}
        </Text>
      ))}

      <Text style={styles.section}>Sync logs</Text>
      {syncLogs.map((log) => (
        <Text
          key={log.id}
          style={[styles.mono, { color: log.success ? '#060' : '#a00' }]}
        >
          [{log.timestamp}] {log.message}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, marginBottom: 12 },
  section: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 4,
  },
  buttonActive: { backgroundColor: '#dfefff' },
  chip: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 4,
  },
  chipActive: { backgroundColor: '#dfefff' },
  mono: { fontFamily: 'monospace', fontSize: 12, marginBottom: 4 },
});
