import { Chapter, Subject, Task } from '../types';

export function chapterProgress(chapter: Chapter): number {
  const total = chapter.tasks.length;
  if (total === 0) return 0;
  const completed = chapter.tasks.filter((t) => t.state === 'done').length;
  return completed / total;
}

export function subjectProgress(subject: Subject): number {
  if (subject.chapters.length === 0) return 0;
  const sum = subject.chapters.reduce((acc, ch) => acc + chapterProgress(ch), 0);
  return sum / subject.chapters.length;
}

export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export function nextTaskState(current: Task['state']): Task['state'] {
  if (current === 'not_started') return 'in_progress';
  if (current === 'in_progress') return 'done';
  return 'not_started';
}
