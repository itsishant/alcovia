import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { TaskItem } from '../components/TaskItem';
import { chapterProgress, formatPercent, subjectProgress } from '../utils/progress';

export function SyllabusScreen() {
  const state = useAppStore((s) => s.state);
  const cycleTask = useAppStore((s) => s.cycleTask);
  const removeTask = useAppStore((s) => s.removeTask);

  if (!state) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {state.syllabus.map((subject) => (
        <View key={subject.subjectId} style={styles.subject}>
          <Text style={styles.subjectTitle}>
            {subject.title} — {formatPercent(subjectProgress(subject))}
          </Text>

          {subject.chapters.map((chapter) => (
            <View key={chapter.chapterId} style={styles.chapter}>
              <Text style={styles.chapterTitle}>
                {chapter.title} — {formatPercent(chapterProgress(chapter))}
              </Text>

              {chapter.tasks.map((task) => (
                <TaskItem
                  key={task.taskId}
                  task={task}
                  onPress={() => void cycleTask(task.taskId)}
                  onDelete={() => void removeTask(task.taskId)}
                />
              ))}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  subject: { marginBottom: 20 },
  subjectTitle: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  chapter: { marginLeft: 8, marginBottom: 12 },
  chapterTitle: { fontSize: 16, marginBottom: 4 },
});
