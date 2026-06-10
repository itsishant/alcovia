import { StudentState } from '../types';

export function createSeedState(studentId: string): StudentState {
  return {
    studentId,
    coins: 0,
    streak: 0,
    focusMinutes: 0,
    sessions: [],
    notifications: [],
    logicalClock: 0,
    syllabus: [
      {
        subjectId: 'math',
        title: 'Mathematics',
        chapters: [
          {
            chapterId: 'math-ch1',
            subjectId: 'math',
            title: 'Algebra Basics',
            tasks: [
              {
                taskId: 'math-ch1-t1',
                chapterId: 'math-ch1',
                title: 'Linear equations',
                state: 'not_started',
                version: 0,
                lastModifiedBy: 'seed',
              },
              {
                taskId: 'math-ch1-t2',
                chapterId: 'math-ch1',
                title: 'Quadratic equations',
                state: 'not_started',
                version: 0,
                lastModifiedBy: 'seed',
              },
            ],
          },
          {
            chapterId: 'math-ch2',
            subjectId: 'math',
            title: 'Geometry',
            tasks: [
              {
                taskId: 'math-ch2-t1',
                chapterId: 'math-ch2',
                title: 'Triangles',
                state: 'not_started',
                version: 0,
                lastModifiedBy: 'seed',
              },
            ],
          },
        ],
      },
      {
        subjectId: 'science',
        title: 'Science',
        chapters: [
          {
            chapterId: 'sci-ch1',
            subjectId: 'science',
            title: 'Physics',
            tasks: [
              {
                taskId: 'sci-ch1-t1',
                chapterId: 'sci-ch1',
                title: 'Newton laws',
                state: 'not_started',
                version: 0,
                lastModifiedBy: 'seed',
              },
              {
                taskId: 'sci-ch1-t2',
                chapterId: 'sci-ch1',
                title: 'Energy',
                state: 'not_started',
                version: 0,
                lastModifiedBy: 'seed',
              },
            ],
          },
        ],
      },
    ],
  };
}
