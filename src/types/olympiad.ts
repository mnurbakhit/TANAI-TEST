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

export const SUBJECT_LABELS: Record<Subject, string> = {
  Mathematics: 'Математик',
  Physics: 'Физик',
  Informatics: 'Мэдээлэл зүй',
  Chemistry: 'Хими',
  Biology: 'Биологи',
  General: 'Ерөнхий / Хэл',
};

export const DIFFICULTIES: Difficulty[] = ['Regional', 'National', 'International'];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  Regional: 'Аймгийн',
  National: 'Улсын',
  International: 'Олон улсын',
};

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  school: string;
  grade: string;
  rdCode?: string;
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

export interface ChatMessage {
  id: string;
  channel: 'general';
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'teacher' | 'admin';
  text: string;
  createdAt: Timestamp;
}

export interface OlympiadRegistration {
  id: string;
  olympiadId: string;
  olympiadTitle: string;
  userId: string;
  userName: string;
  rdCode: string;
  registeredAt: Timestamp;
}

export interface OlympiadEventInfo {
  id: string;
  badge: string;
  badgeTone: 'blue' | 'amber';
  date: string;
  title: string;
  description: string;
  linkedSubject: Subject;
}

export const OLYMPIAD_EVENTS: OlympiadEventInfo[] = [
  {
    id: 'bayan_olgii_math_2027',
    badge: 'АЙМГИЙН ШАТ',
    badgeTone: 'blue',
    date: '2027.01.25',
    title: 'Математикийн аймгийн олимпиад',
    description:
      'Баян-Өлгий аймгийн 6–12-р ангийн сурагчдад нээлттэй. Байршил: Өлгий хот, 1-р сургууль.',
    linkedSubject: 'Mathematics',
  },
  {
    id: 'bayan_olgii_info_2027',
    badge: 'УДАХГҮЙ',
    badgeTone: 'amber',
    date: '2027.02.10',
    title: 'Мэдээлэл зүй & Програмчлалын олимпиад',
    description:
      'Python болон C++ хэл дээрх алгоритмын бодлогууд. 9–12-р ангийн сурагчид оролцоно.',
    linkedSubject: 'Informatics',
  },
  {
    id: 'bayan_olgii_physics_2027',
    badge: 'АЙМГИЙН ШАТ',
    badgeTone: 'blue',
    date: '2027.02.24',
    title: 'Физикийн бүсийн олимпиад',
    description:
      'Механик, оптик ба цахилгаан соронзон үзэгдлийн онол болон бодлогын шалгалт.',
    linkedSubject: 'Physics',
  },
];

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
  | 'dashboard'
  | 'tests'
  | 'duel'
  | 'olympiad'
  | 'chat'
  | 'grades'
  | 'builder'
  | 'review';
