import type { Timestamp } from 'firebase/firestore';

export type Subject =
  | 'Mathematics'
  | 'Physics'
  | 'Informatics'
  | 'Chemistry'
  | 'Biology'
  | 'General';

export type ExamMode = 'quiz' | 'exam';
export type Difficulty = 'Regional' | 'National' | 'International';
export type QuestionType = 'mcq' | 'short' | 'numeric';
export type AttemptStatus = 'in_progress' | 'submitted' | 'timed_out';
export type UserRole = 'student' | 'admin';

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Physics',
  'Informatics',
  'Chemistry',
  'Biology',
  'General',
];

export const DIFFICULTIES: Difficulty[] = ['Regional', 'National', 'International'];

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  school: string;
  grade: string;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: Subject;
  mode: ExamMode;
  difficulty: Difficulty;
  durationMinutes: number;
  passingScore: number;
  questionCount: number;
  totalPoints: number;
  isPublished: boolean;
  isOfficial: boolean;
  shuffleQuestions: boolean;
  createdBy: string;
  creatorName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Question {
  id: string;
  quizId: string;
  order: number;
  prompt: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  points: number;
  explanation: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface QuestionDraft {
  id: string;
  prompt: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string;
  points: number;
  explanation: string;
}

export interface QuizDraft {
  id?: string;
  title: string;
  description: string;
  subject: Subject;
  mode: ExamMode;
  difficulty: Difficulty;
  durationMinutes: number;
  passingScore: number;
  isPublished: boolean;
  isOfficial: boolean;
  shuffleQuestions: boolean;
  questions: QuestionDraft[];
}

export interface Attempt {
  id: string;
  quizId: string;
  quizOwnerId: string;
  quizTitle: string;
  subject: Subject;
  mode: ExamMode;
  userId: string;
  userName: string;
  status: AttemptStatus;
  durationLimitSec: number;
  timeSpentSec: number;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  tabSwitchCount: number;
  fullscreenExitAttempts: number;
  answers: Record<string, string>;
  correctMap: Record<string, boolean>;
  startedAt: Timestamp;
  updatedAt: Timestamp;
  submittedAt?: Timestamp;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  school: string;
  isPublic: boolean;
  totalPoints: number;
  examsTaken: number;
  bestPercentage: number;
  totalCorrect: number;
  totalQuestions: number;
  updatedAt: Timestamp;
}

export interface GradingSummary {
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  correctMap: Record<string, boolean>;
}

export type AppView =
  | 'overview'
  | 'exams'
  | 'quizzes'
  | 'builder'
  | 'results'
  | 'leaderboard'
  | 'review';

export const SUBJECT_IMAGES: Partial<Record<Subject, string>> = {
  Mathematics: '/src/assets/images/subject_mathematics_1797752662508.jpg',
  Physics: '/src/assets/images/subject_physics_1797752663333.jpg',
  Informatics: '/src/assets/images/subject_informatics_1797752663208.jpg',
};

export const HERO_IMAGE = '/src/assets/images/hero_olympiad_hall_1797752661963.jpg';
