import React from 'react';

export interface MicroStats {
  usage: number; 
  progress: number;
  streak: number;
}

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  gradient: string;
  stats: MicroStats;
  badge?: string;
  color: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskType = 'study' | 'exam' | 'skill' | 'leisure' | 'hustle' | 'career';

export type SkillFrequency = 'daily' | 'weekly' | 'custom';

export interface SkillResource {
  id: string;
  title: string;
  link?: string;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  status: 'active' | 'paused';
  methodTags: string[];
  resources: SkillResource[];
  frequency: SkillFrequency;
  sessionMinutes?: number;
  createdAt: number;
  updatedAt: number;
}

export interface SkillJournalEntry {
  id: string;
  skillId: string;
  date: number;
  did: string;
  learned: string;
  nextStep: string;
  confidence?: number; // 1-5
}

export type SideHustleType = 'content' | 'freelance' | 'product' | 'learning' | 'job' | 'teaching' | 'custom';

export interface SideHustle {
  id: string;
  name: string;
  type: SideHustleType;
  description?: string;
  color: string;
  icon: string;
  status: 'active' | 'paused';
  createdAt: number;
}

export interface SideHustleJournalEntry {
  id: string;
  sideHustleId: string;
  date: number;
  workedOn: string;
  learned: string;
  problems: string;
  nextStep: string;
}

export type TransactionType = 'income' | 'expense';

export interface SideHustleTransaction {
  id: string;
  sideHustleId: string;
  type: TransactionType;
  amount: number;
  date: number;
  note?: string;
}

export type PaymentMethod = 'cash' | 'card' | 'bank' | 'other';

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  isArchived: boolean;
}

export interface Expense {
  id: string;
  amount: number;
  currencyCode: string;
  categoryId: string;
  date: number;
  paymentMethod: PaymentMethod;
  note?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CashBookEntry {
  id: string;
  type: 'receipt' | 'payment';
  title: string;
  description?: string;
  amount: number;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO string
}

export interface LeisureActivityType {
  key: string;
  label: string;
  icon: string;
  color: string;
}

export interface LeisureEntry {
  id: string;
  activityTypeKey: string;
  activityTypeCustom?: string;
  details?: string;
  date: number;
  plannedStartTime?: string;
  plannedMinutes?: number;
  status: 'pending' | 'completed';
  createdAt: number;
  updatedAt: number;
}

export interface LeisureCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
}

export interface ExamSubjectOverride {
  subjectId: string;
  subjectExamDate?: number;
  subjectExamTime?: string;
  topics?: string[];
}

export interface Exam {
  id: string;
  title: string;
  examDate: number; // main date
  subjectIds: string[];
  overrides?: ExamSubjectOverride[];
  location?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Topic {
  id: string;
  name: string;
  status: 'pending' | 'in-progress' | 'done';
  confidence: number; // 0-100
  revisionCount: number;
  difficulty?: Difficulty;
  baseEstMinutes?: number;
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  plannedMinutes: number;
  date: number;
  plannedStartTime?: string; // HH:mm format
  priority: TaskPriority;
  status: 'pending' | 'completed';
  completedAt?: number;
  type: TaskType;
  notes?: string;
  focusNotes?: string; // Added for Study Hub Focus
  remindMe?: boolean;
  linkedExamId?: string;
  skillId?: string; 
}

export interface StudyProgressEntry {
  id: string;
  taskId: string;
  date: number;
  actualMinutes: number; // Updated name
  notes?: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  gradient: string;
  icon: string;
  isArchived: boolean;
  weeklyProgress: number; // 0-100
  totalHours: number;
  topics?: Topic[];
  progress?: number;
}

export interface CurrencySettings {
  code: string;
  symbol: string;
}

export interface AuthState {
  isLoggedIn: boolean;
  provider?: 'google' | 'email';
  email?: string;
  userId?: string;
}

export interface ReminderSettings {
  dailyStart: {
    enabled: boolean;
    time: string; 
  };
  custom?: string;
  missedTasks: {
    enabled: boolean;
    time: string;
  };
  weeklyPlanning: {
    enabled: boolean;
    day: number; 
    time: string;
  };
  examReminders: {
    enabled: boolean;
    daysBefore: number;
  };
  focusMode: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface PlannerSection {
  id: string;
  label: string;
  type: string; // 'text' | 'checklist' | 'time' | 'rating'
  placeholder?: string;
  value: string | number;
  items?: ChecklistItem[];
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  completed: boolean;
  timestamp: number;
  rating?: number;
  duration?: number;
  subjectId?: string;
  detailedTemplate?: PlannerSection[];
}

export interface Journal {
  id: string;
  name: string;
  purpose: string;
  gradient: string;
  icon: React.ReactNode;
  progress: number;
  lastUpdated: string;
  chartType: 'bar' | 'line' | 'donut';
  dataType: 'tasks' | 'logs' | 'notes';
  entries?: JournalEntry[];
}

export interface JournalGroup {
  title: string;
  journals: Journal[];
}

export interface StudySession {
  id: string;
  subjectId: string;
  durationMinutes: number;
  date: number;
  notes?: string;
}

export interface Assignment {
  id: string;
  subjectId: string;
  title: string;
  dueDate: number;
  progress: number;
}

export type ApplicationStatus = 'planned' | 'applied' | 'interview' | 'offer' | 'rejected';

export interface Application {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
}

export interface CareerGoal {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'paused';
}

export interface AppState {
  subjects: Subject[];
  tasks: Task[];
  exams: Exam[];
  skills: Skill[];
  skillJournal: SkillJournalEntry[];
  expenses: Expense[];
  expenseCategories: ExpenseCategory[];
  leisureEntries: LeisureEntry[];
  sideHustles: SideHustle[];
  sideHustleJournals: SideHustleJournalEntry[];
  sideHustleTx: SideHustleTransaction[];
  reminders: ReminderSettings;
  studyProgressEntries?: StudyProgressEntry[];
  cashBookEntries?: CashBookEntry[];
  currency?: CurrencySettings; // Kept for legacy migration
  currencyByUserId?: Record<string, CurrencySettings>;
  auth?: AuthState;
  onboarding?: {
    hasCompleted: boolean;
  };
}

export interface StorageEnvelope {
  version: number;
  lastUpdated: string;
  data: AppState;
}