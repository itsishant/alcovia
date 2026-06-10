import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppStore } from '../store/useAppStore';
import { SyncStatus } from '../components/SyncStatus';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const state = useAppStore((s) => s.state);
  const isOnline = useAppStore((s) => s.isOnline);
  const pendingEvents = useAppStore((s) => s.pendingEvents);
  const deviceId = useAppStore((s) => s.deviceId);

  if (!state) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SyncStatus isOnline={isOnline} pendingCount={pendingEvents.length} />
      <Text style={styles.device}>Device: {deviceId}</Text>

      <View style={styles.stats}>
        <Text style={styles.stat}>Coins: {state.coins}</Text>
        <Text style={styles.stat}>Streak: {state.streak}</Text>
        <Text style={styles.stat}>Focus min: {state.focusMinutes}</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('Focus')}
      >
        <Text style={styles.buttonText}>Focus Session</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('Syllabus')}
      >
        <Text style={styles.buttonText}>Syllabus Progress</Text>
      </Pressable>

      <Pressable
        style={[styles.button, styles.devButton]}
        onPress={() => navigation.navigate('DevPanel')}
      >
        <Text style={styles.buttonText}>Dev Panel</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  device: { marginVertical: 8, color: '#666' },
  stats: { marginVertical: 16 },
  stat: { fontSize: 18, marginBottom: 4 },
  button: {
    backgroundColor: '#333',
    padding: 14,
    borderRadius: 6,
    marginBottom: 10,
  },
  devButton: { backgroundColor: '#555' },
  buttonText: { color: '#fff', textAlign: 'center' },
});
