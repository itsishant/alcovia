import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Task } from '../types';

interface Props {
  task: Task;
  onPress: () => void;
  onDelete: () => void;
}

const STATE_LABEL: Record<Task['state'], string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  done: 'Done',
};

export function TaskItem({ task, onPress, onDelete }: Props) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.main} onPress={onPress}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.state}>{STATE_LABEL[task.state]}</Text>
        <Text style={styles.meta}>v{task.version}</Text>
      </Pressable>
      <Pressable style={styles.delete} onPress={onDelete}>
        <Text>Delete</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 8,
  },
  main: { flex: 1 },
  title: { fontSize: 16 },
  state: { color: '#555' },
  meta: { fontSize: 11, color: '#999' },
  delete: { justifyContent: 'center', paddingHorizontal: 8 },
});
