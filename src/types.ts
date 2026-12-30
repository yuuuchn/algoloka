export type PortalMode = 'selector' | 'student' | 'admin';

export type ActiveView = 'home' | 'modules' | 'evaluation' | 'leaderboard' | 'guide';

export type AdminSection = 'overview' | 'recap' | 'materi' | 'questions' | 'chat' | 'profile';

export type ModuleId = string;

export type SimulatorType =
  | 'net-classify'
  | 'internet-history'
  | 'ip-packet'
  | 'transmission-media'
  | 'topology'
  | 'troubleshoot';

export type NGainCategory = 'Tinggi' | 'Sedang' | 'Rendah' | 'Belum Lengkap';

export type UserRole = 'student' | 'admin';

export const LIMITS = {
  UID_MAX: 128,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 100,
  CLASS_NAME_MAX: 30,
  EMAIL_MAX: 160,
  MODULE_ID_MAX: 40,
  MAX_COMPLETED_MODULES: 20,
  MAX_ANSWERS: 20,
  MAX_SUBMISSION_ANSWERS: 50,
  THESIS_TITLE_MAX: 300,
  RESEARCHER_NAME_MAX: 120,
  STUDENT_ID_MAX: 40,
  STUDY_PROGRAM_MAX: 120,
  FACULTY_MAX: 120,
  INSTITUTION_MAX: 160,
  ADVISOR_MAX: 120,
  YEAR_MAX: 10,
  TARGET_LEVEL_MAX: 100,
  MAX_LEARNING_OUTCOMES: 12,
  MAX_REFERENCES: 30,
  CHAT_TEXT_MAX: 600,
  CMS_TITLE_MAX: 160,
  CMS_BODY_MAX: 3000,
} as const;

export const ADMIN_EMAIL = 'tegarfahrezi07@gmail.com';

export interface QuizQuestion {
  id: string;
  indicator: string;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type QuizScope = 'pretest' | 'posttest' | ModuleId;

export interface CmsQuizItem extends QuizQuestion {
  scope: QuizScope;
  order?: number;
  updatedAt?: string;
}

export interface ModuleSection {
  title: string;
  body: string;
  keyPoints?: string[];
  codeExample?: string;
  tip?: string;
}

export interface LearningModule {
  id: ModuleId;
  chapterNumber: string;
  order: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  image?: string;
  imageAlt?: string;
  objectives: string[];
  sections: ModuleSection[];
  simulatorType: SimulatorType;
  quiz: QuizQuestion[];
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  className: string;
  email: string;
  role: UserRole;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface StudentProgressState {
  uid: string;
  displayName: string;
  className: string;
  completedModules: ModuleId[];
  quizBestScores: Partial<Record<ModuleId, number>>;
  preTestScore: number | null;
  preTestCompletedAt: string | null;
  preTestAnswers: number[];
  postTestScore: number | null;
  postTestCompletedAt: string | null;
  postTestAnswers: number[];
  nGain: number | null;
  nGainCategory: NGainCategory;
  updatedAt: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  className: string;
  completedCount: number;
  avgQuizScore: number;
  totalPoints: number;
  preTestScore: number | null;
  postTestScore: number | null;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  threadType: 'class' | 'dm';
  className: string;
  dmOwnerUid: string;
  dmOwnerName: string;
  senderUid: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}

export interface SubmissionRecord {
  id: string;
  uid: string;
  displayName: string;
  className: string;
  type: 'pretest' | 'posttest' | 'quiz';
  moduleId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  answers: number[];
  createdAt: string;
}

export interface ThesisProfileSettings {
  thesisTitle: string;
  researcherName: string;
  studentId: string;
  studyProgram: string;
  faculty: string;
  institution: string;
  advisorOne: string;
  advisorTwo: string;
  researchYear: string;
  targetLevel: string;
  learningOutcomes: string[];
  references: string[];
}

export interface AddieStage {
  code: string;
  phase: string;
  indoTitle: string;
  summary: string;
  deliverable: string;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
