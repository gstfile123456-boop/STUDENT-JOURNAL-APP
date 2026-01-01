import React from 'react';
import { 
  BookOpen, Target, Zap, Wallet, Calendar, 
  Film, Gamepad2, Bike, Music, Coffee, Heart, Palette,
  Rocket, Tv, Users, Book, Dumbbell, Map, Home, Star
} from 'lucide-react';
import { Category, Subject, JournalGroup, StudySession, Assignment, Task, Exam, Skill, LeisureCategory, SideHustle, ReminderSettings, ExpenseCategory, LeisureActivityType, SideHustleType, CurrencySettings } from './types';

export const MOCK_ANALYTICS = {
  todayFocus: 0,
  studyTime: [0, 0, 0, 0, 0],
  streak: 0,
  timeSplit: []
};

export const CURRENCY_OPTIONS: CurrencySettings[] = [
  { code: 'USD', symbol: '$' },
  { code: 'INR', symbol: '₹' },
  { code: 'GBP', symbol: '£' },
  { code: 'EUR', symbol: '€' },
  { code: 'CHF', symbol: 'CHF' },
  { code: 'JPY', symbol: '¥' },
  { code: 'KRW', symbol: '₩' },
  { code: 'NZD', symbol: '$' },
  { code: 'NOK', symbol: 'kr' },
  { code: 'SEK', symbol: 'kr' },
  { code: 'DKK', symbol: 'kr' },
  { code: 'PLN', symbol: 'zł' },
  { code: 'CZK', symbol: 'Kč' },
  { code: 'HUF', symbol: 'Ft' },
  { code: 'RON', symbol: 'lei' },
  { code: 'BGN', symbol: 'лв' },
  { code: 'HRK', symbol: 'kn' },
  { code: 'ISK', symbol: 'kr' }
];

export const SIDE_HUSTLE_TYPES: { key: SideHustleType, label: string, icon: string }[] = [
  { key: 'content', label: 'Content Creation', icon: '🎥' },
  { key: 'freelance', label: 'Freelancing', icon: '💻' },
  { key: 'product', label: 'Digital Product', icon: '📦' },
  { key: 'learning', label: 'Learning Skill', icon: '🧠' },
  { key: 'job', label: 'Part-Time Jobs', icon: '💼' },
  { key: 'teaching', label: 'Teaching', icon: '👨‍🏫' },
  { key: 'custom', label: 'Custom Project', icon: '✨' }
];

export const CATEGORIES: Category[] = [
  {
    id: 'study',
    name: 'Study Hub',
    icon: <BookOpen size={24} />,
    gradient: 'from-emerald-400 to-lime-300',
    color: '#10b981',
    stats: { usage: 0, progress: 0, streak: 0 },
  },
  {
    id: 'exam',
    name: 'Exam Prep',
    icon: <Target size={24} />,
    gradient: 'from-amber-400 to-yellow-300',
    color: '#f59e0b',
    stats: { usage: 0, progress: 0, streak: 0 }
  },
  {
    id: 'skills',
    name: 'Skills',
    icon: <Zap size={24} />,
    gradient: 'from-cyan-400 to-sky-300',
    color: '#06b6d4',
    stats: { usage: 0, progress: 0, streak: 0 }
  },
  {
    id: 'expenses',
    name: 'Expenses',
    icon: <Wallet size={24} />,
    gradient: 'from-rose-400 to-pink-300',
    color: '#f43f5e',
    stats: { usage: 0, progress: 0, streak: 0 }
  }
];

export const LEISURE_ACTIVITY_TYPES: LeisureActivityType[] = [
  { key: 'movies', label: 'Movies', icon: '🎬', color: '#7dd3fc' },
  { key: 'series', label: 'Series', icon: '📺', color: '#60a5fa' },
  { key: 'friends', label: 'Hangout', icon: '🤝', color: '#fb923c' },
  { key: 'music', label: 'Music', icon: '🎵', color: '#f472b6' },
  { key: 'gaming', label: 'Gaming', icon: '🎮', color: '#c084fc' },
  { key: 'reading', label: 'Reading', icon: '📖', color: '#34d399' },
  { key: 'sports', label: 'Sports', icon: '⚽', color: '#fbbf24' },
  { key: 'outdoor', label: 'Outdoor', icon: '🌲', color: '#4ade80' },
  { key: 'family', label: 'Family', icon: '🏠', color: '#f87171' },
  { key: 'rest', label: 'Rest/Nap', icon: '😴', color: '#94a3b8' },
  { key: 'hobby', label: 'Creative', icon: '🎨', color: '#a78bfa' },
  { key: 'travel', label: 'Travel', icon: '✈️', color: '#2dd4bf' },
  { key: 'custom', label: 'Custom', icon: '✨', color: '#10b981' }
];

export const INITIAL_SUBJECTS: Subject[] = [];

export const SUBJECTS = INITIAL_SUBJECTS;

export const MOCK_SIDE_HUSTLES: SideHustle[] = [];

export const MOCK_TASKS: Task[] = [];

export const LEISURE_CATEGORIES: LeisureCategory[] = [
  { id: 'lc-1', name: 'Movies', icon: <Film size={20} />, color: '#7dd3fc' },
  { id: 'lc-2', name: 'Gaming', icon: <Gamepad2 size={20} />, color: '#c084fc' },
  { id: 'lc-3', name: 'Exercise', icon: <Bike size={20} />, color: '#6ee7b7' },
  { id: 'lc-4', name: 'Music', icon: <Music size={20} />, color: '#fda4af' }
];

export const MOCK_EXAMS: Exam[] = [];
export const MOCK_SKILLS: Skill[] = [];

export const STUDY_JOURNAL_GROUPS: JournalGroup[] = [
  {
    title: 'Strategic Planning',
    journals: [
      { id: 'dsp', name: 'Daily Study Planner', purpose: 'Track daily effort', gradient: 'from-emerald-400 to-teal-500', icon: <Calendar size={20}/>, progress: 0, lastUpdated: 'Never', chartType: 'bar', dataType: 'logs' },
    ]
  }
];

export const MOCK_SESSIONS: StudySession[] = [];
export const MOCK_ASSIGNMENTS: Assignment[] = [];

export const DEFAULT_REMINDERS: ReminderSettings = {
  dailyStart: { enabled: true, time: "08:00" },
  missedTasks: { enabled: true, time: "20:00" },
  weeklyPlanning: { enabled: true, day: 0, time: "19:00" },
  examReminders: { enabled: true, daysBefore: 2 },
  focusMode: false,
};

export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'ec-1', name: 'Food', icon: '🍔', color: '#f87171', isArchived: false },
  { id: 'ec-2', name: 'Transport', icon: '🚌', color: '#60a5fa', isArchived: false },
  { id: 'ec-3', name: 'Bills', icon: '⚡', color: '#fbbf24', isArchived: false },
  { id: 'ec-4', name: 'Shopping', icon: '🛍️', color: '#f43f5e', isArchived: false },
  { id: 'ec-5', name: 'Education', icon: '🎓', color: '#10b981', isArchived: false },
  { id: 'ec-6', name: 'Health', icon: '🏥', color: '#ef4444', isArchived: false },
  { id: 'ec-7', name: 'Entertainment', icon: '🎬', color: '#a78bfa', isArchived: false },
  { id: 'ec-8', name: 'Subscriptions', icon: '📅', color: '#34d399', isArchived: false },
  { id: 'ec-9', name: 'Other', icon: '📦', color: '#94a3b8', isArchived: false }
];