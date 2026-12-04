export type TaskListDensity = 'compact' | 'comfortable';
export type TaskTitleLines = 'one' | 'multiple';
export type NewTaskReveal = 'off' | 'scroll' | 'highlight';

export const isNewTaskReveal = (value: unknown): value is NewTaskReveal =>
  value === 'off' || value === 'scroll' || value === 'highlight';
