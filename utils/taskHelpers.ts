import { Task } from '../types';

/**
 * Converts HH:mm string to minutes from start of day for comparison
 */
export const timeToMinutes = (timeStr?: string): number => {
  if (!timeStr) return Infinity;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Formats minutes into a readable duration string (e.g., 90 -> 1h 30m)
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

/**
 * Checks if a task's duration causes it to spill into the next calendar day.
 */
export const spillsIntoNextDay = (startTime?: string, duration: number = 0): boolean => {
  if (!startTime) return false;
  const startMins = timeToMinutes(startTime);
  return (startMins + duration) > 1440; // 1440 minutes in a day
};

/**
 * Checks if the current time is beyond the 15-minute window of a task's planned start time.
 */
export const isPastPlannedTime = (task: Task): boolean => {
  if (!task.plannedStartTime || task.status === 'completed') return false;
  
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const plannedMinutes = timeToMinutes(task.plannedStartTime);
  
  // Is the current time more than 15 minutes after the planned start?
  return currentMinutes > (plannedMinutes + 15);
};

/**
 * Sorts tasks by completion status, then by time (timed vs anytime), then by actual time.
 */
export const sortTasks = (tasks: Task[]): Task[] => {
  return [...tasks].sort((a, b) => {
    // 1. Completed tasks always at the bottom
    if (a.status !== b.status) {
      return a.status === 'completed' ? 1 : -1;
    }

    const timeA = timeToMinutes(a.plannedStartTime);
    const timeB = timeToMinutes(b.plannedStartTime);

    // 2. Both are untimed or both are timed
    if (timeA === timeB) return 0;

    // 3. Timed tasks come before untimed (Infinity)
    return timeA - timeB;
  });
};

/**
 * Detects if a task overlaps with any other task in the provided list.
 */
export const hasOverlap = (targetTask: Task, allTasks: Task[]): boolean => {
  if (!targetTask.plannedStartTime || targetTask.status === 'completed') return false;

  const targetStart = timeToMinutes(targetTask.plannedStartTime);
  const targetEnd = targetStart + targetTask.plannedMinutes;

  return allTasks.some(other => {
    if (
      other.id === targetTask.id || 
      !other.plannedStartTime || 
      other.status === 'completed' ||
      new Date(other.date).toDateString() !== new Date(targetTask.date).toDateString()
    ) return false;

    const otherStart = timeToMinutes(other.plannedStartTime);
    const otherEnd = otherStart + other.plannedMinutes;

    // Check if intervals [start, end) intersect
    return targetStart < otherEnd && otherStart < targetEnd;
  });
};

/**
 * Checks if current time is within ±15 minutes of the task's planned start time.
 */
export const isReadyForFocus = (task: Task): boolean => {
  if (!task.plannedStartTime || task.status === 'completed') return false;

  // Check if task is for today
  if (new Date(task.date).toDateString() !== new Date().toDateString()) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const plannedMinutes = timeToMinutes(task.plannedStartTime);

  const diff = Math.abs(currentMinutes - plannedMinutes);
  return diff <= 15;
};

/**
 * Filters tasks for the Progress Tracker based on the selected period
 */
export const filterTasksByPeriod = (tasks: Task[], period: 'today' | 'week' | 'month', anchorDate: Date = new Date()): Task[] => {
  const anchorTime = anchorDate.getTime();
  const startOfPeriod = new Date(anchorDate);
  const endOfPeriod = new Date(anchorDate);

  if (period === 'today') {
    startOfPeriod.setHours(0, 0, 0, 0);
    endOfPeriod.setHours(23, 59, 59, 999);
  } else if (period === 'week') {
    const day = startOfPeriod.getDay();
    const diff = startOfPeriod.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    startOfPeriod.setDate(diff);
    startOfPeriod.setHours(0, 0, 0, 0);
    endOfPeriod.setDate(startOfPeriod.getDate() + 6);
    endOfPeriod.setHours(23, 59, 59, 999);
  } else if (period === 'month') {
    startOfPeriod.setDate(1);
    startOfPeriod.setHours(0, 0, 0, 0);
    endOfPeriod.setMonth(startOfPeriod.getMonth() + 1, 0);
    endOfPeriod.setHours(23, 59, 59, 999);
  }

  const start = startOfPeriod.getTime();
  const end = endOfPeriod.getTime();

  return tasks.filter(t => t.date >= start && t.date <= end);
};
