import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  AppStateStatus,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppStore } from '../store/useAppStore';
import {
  DEFAULT_SESSION_MINUTES,
  MAX_SESSION_MINUTES,
  MIN_SESSION_MINUTES,
} from '../constants';

export function FocusScreen() {
  const [duration, setDuration] = useState(String(DEFAULT_SESSION_MINUTES));
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const activeSessionId = useAppStore((s) => s.activeSessionId);
  const startSession = useAppStore((s) => s.startSession);
  const completeActiveSession = useAppStore((s) => s.completeActiveSession);
  const failActiveSession = useAppStore((s) => s.failActiveSession);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const running = activeSessionId !== null && secondsLeft !== null;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next !== 'active' && activeSessionId) {
        void failActiveSession('app_switch');
        clearTimer();
        setSecondsLeft(null);
      }
    });
    return () => sub.remove();
  }, [activeSessionId, failActiveSession]);

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function handleStart() {
    const minutes = Number(duration);
    if (minutes < MIN_SESSION_MINUTES || minutes > MAX_SESSION_MINUTES) {
      return;
    }

    const session = await startSession(minutes);
    if (!session) return;

    // Demo timer: use 10 seconds per minute so sessions finish quickly.
    const demoSeconds = minutes * 10;
    setSecondsLeft(demoSeconds);

    clearTimer();
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearTimer();
          void completeActiveSession();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }

  async function handleGiveUp() {
    clearTimer();
    setSecondsLeft(null);
    await failActiveSession('give_up');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Focus Session</Text>
      <Text style={styles.hint}>
        Duration {MIN_SESSION_MINUTES}–{MAX_SESSION_MINUTES} minutes
      </Text>

      {!running && (
        <>
          <TextInput
            style={styles.input}
            value={duration}
            onChangeText={setDuration}
            keyboardType="number-pad"
            placeholder="Minutes"
          />
          <Pressable style={styles.button} onPress={handleStart}>
            <Text style={styles.buttonText}>Start</Text>
          </Pressable>
        </>
      )}

      {running && (
        <>
          <Text style={styles.timer}>{secondsLeft}s remaining (demo speed)</Text>
          <Pressable style={[styles.button, styles.fail]} onPress={handleGiveUp}>
            <Text style={styles.buttonText}>Give Up</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, marginBottom: 8 },
  hint: { color: '#666', marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 12,
    borderRadius: 4,
  },
  button: {
    backgroundColor: '#333',
    padding: 14,
    borderRadius: 6,
  },
  fail: { backgroundColor: '#a00', marginTop: 12 },
  buttonText: { color: '#fff', textAlign: 'center' },
  timer: { fontSize: 28, marginVertical: 24, textAlign: 'center' },
});
