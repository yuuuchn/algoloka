import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_THESIS_PROFILE,
  LEARNING_MODULES,
  POST_TEST_QUESTIONS,
  PRE_TEST_QUESTIONS,
} from '../data/curriculum';
import {
  ADMIN_EMAIL,
  ChatMessage,
  CmsQuizItem,
  LeaderboardEntry,
  LearningModule,
  LIMITS,
  ModuleId,
  NGainCategory,
  QuizScope,
  StudentProgressState,
  SubmissionRecord,
  ThesisProfileSettings,
  UserRole,
} from '../types';
import { normalizeKelas } from '../utils/kelasUtils';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const LOCAL_PROGRESS_KEY = 'algoloka_network_progress_v3';
const LOCAL_PROFILE_KEY = 'algoloka_student_identity_v2';

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function calculateNGain(
  preScore: number | null,
  postScore: number | null
): { nGain: number | null; category: NGainCategory } {
  if (preScore === null || postScore === null) {
    return { nGain: null, category: 'Belum Lengkap' };
  }
  const denominator = 100 - preScore;
  if (denominator <= 0) {
    const score = postScore >= 100 ? 1 : 0;
    return { nGain: score, category: postScore >= 100 ? 'Tinggi' : 'Rendah' };
  }
  const raw = (postScore - preScore) / denominator;
  const rounded = Math.round(raw * 100) / 100;
  let category: NGainCategory = 'Rendah';
  if (rounded >= 0.7) {
    category = 'Tinggi';
  } else if (rounded >= 0.3) {
    category = 'Sedang';
  }
  return { nGain: rounded, category };
}

export function computeLeaderboardMetrics(progress: StudentProgressState): {
  completedCount: number;
  avgQuizScore: number;
  totalPoints: number;
} {
  const completedCount = progress.completedModules.length;
  const quizVals = Object.values(progress.quizBestScores).filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v)
  );
  const quizSum = quizVals.reduce((acc, n) => acc + n, 0);
  const avgQuizScore = quizVals.length > 0 ? Math.round(quizSum / quizVals.length) : 0;
  const totalPoints = Math.round(
    quizSum +
      completedCount * 20 +
      (progress.postTestScore ?? 0) +
      Math.round((progress.preTestScore ?? 0) * 0.5)
  );
  return { completedCount, avgQuizScore, totalPoints };
}

export function createEmptyProgress(
  uid = 'local-student',
  displayName = 'Siswa',
  className = ''
): StudentProgressState {
  return {
    uid,
    displayName,
    className,
    completedModules: [],
    quizBestScores: {},
    preTestScore: null,
    preTestCompletedAt: null,
    preTestAnswers: [],
    postTestScore: null,
    postTestCompletedAt: null,
    postTestAnswers: [],
    nGain: null,
    nGainCategory: 'Belum Lengkap',
    updatedAt: new Date().toISOString(),
  };
}

export function loadLocalProgress(): StudentProgressState {
  try {
    const raw =
      localStorage.getItem(LOCAL_PROGRESS_KEY) ||
      localStorage.getItem('algoloka_network_progress_v2');
    if (!raw) {
      const identity = loadLocalIdentity();
      return createEmptyProgress('local-student', identity.displayName, identity.className);
    }
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    const identity = loadLocalIdentity();
    const preScore = typeof parsed.preTestScore === 'number' ? parsed.preTestScore : null;
    const postScore = typeof parsed.postTestScore === 'number' ? parsed.postTestScore : null;
    const { nGain, category } = calculateNGain(preScore, postScore);
    return {
      uid: parsed.uid || 'local-student',
      displayName: sanitizeText(parsed.displayName || identity.displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX),
      className: normalizeKelas(sanitizeText(parsed.className || identity.className || '', LIMITS.CLASS_NAME_MAX)),
      completedModules: Array.isArray(parsed.completedModules)
        ? (parsed.completedModules.slice(0, LIMITS.MAX_COMPLETED_MODULES) as ModuleId[])
        : [],
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
      preTestScore: preScore,
      preTestCompletedAt: typeof parsed.preTestCompletedAt === 'string' ? parsed.preTestCompletedAt : null,
      preTestAnswers: Array.isArray(parsed.preTestAnswers)
        ? parsed.preTestAnswers.slice(0, LIMITS.MAX_ANSWERS)
        : [],
      postTestScore: postScore,
      postTestCompletedAt: typeof parsed.postTestCompletedAt === 'string' ? parsed.postTestCompletedAt : null,
      postTestAnswers: Array.isArray(parsed.postTestAnswers)
        ? parsed.postTestAnswers.slice(0, LIMITS.MAX_ANSWERS)
        : [],
      nGain,
      nGainCategory: category,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveLocalProgress(progress: StudentProgressState): void {
  try {
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues on restricted browsers
  }
}

export function loadLocalIdentity(): { displayName: string; className: string } {
  try {
    const raw =
      localStorage.getItem(LOCAL_PROFILE_KEY) ||
      localStorage.getItem('algoloka_student_identity_v1');
    if (!raw) return { displayName: 'Siswa', className: '' };
    const parsed = JSON.parse(raw) as { displayName?: string; className?: string };
    return {
      displayName: sanitizeText(parsed.displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX),
      className: normalizeKelas(sanitizeText(parsed.className || '', LIMITS.CLASS_NAME_MAX)),
    };
  } catch {
    return { displayName: 'Siswa', className: '' };
  }
}

export function saveLocalIdentity(displayName: string, className: string): void {
  try {
    localStorage.setItem(
      LOCAL_PROFILE_KEY,
      JSON.stringify({
        displayName: sanitizeText(displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX),
        className: normalizeKelas(sanitizeText(className || '', LIMITS.CLASS_NAME_MAX)),
      })
    );
  } catch {
    // Ignore
  }
}

export function clearLocalDraft(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function loadLocalDraft(key: string): Record<number, number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, number>;
  } catch {
    return {};
  }
}

export function saveLocalDraft(key: string, answers: Record<number, number>): void {
  try {
    localStorage.setItem(key, JSON.stringify(answers));
  } catch {
    // Ignore
  }
}

function timestampToIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === 'number') {
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
  }
  if (typeof value === 'object' && value !== null) {
    if ('toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
      try {
        const dt = (value as { toDate: () => Date }).toDate();
        if (dt instanceof Date && !Number.isNaN(dt.getTime())) {
          return dt.toISOString();
        }
      } catch {
        // Fallback below
      }
    }
    if ('seconds' in value && typeof (value as { seconds?: unknown }).seconds === 'number') {
      const secs = (value as { seconds: number }).seconds;
      const dt = new Date(secs * 1000);
      return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
    }
  }
  return null;
}

export function isUserAdmin(email: string | null | undefined, emailVerified?: boolean): boolean {
  if (!email) return false;
  return Boolean(emailVerified) && email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function syncLeaderboardEntry(progress: StudentProgressState): Promise<void> {
  if (!auth.currentUser || !progress.uid || progress.uid === 'local-student') return;
  const safeClass = normalizeKelas(sanitizeText(progress.className || '', LIMITS.CLASS_NAME_MAX));
  const safeName = sanitizeText(progress.displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX) || 'Siswa';
  const { completedCount, avgQuizScore, totalPoints } = computeLeaderboardMetrics(progress);

  try {
    await setDoc(doc(db, 'leaderboard', progress.uid), {
      uid: progress.uid,
      displayName: safeName,
      className: safeClass,
      completedCount,
      avgQuizScore,
      totalPoints,
      preTestScore: progress.preTestScore,
      postTestScore: progress.postTestScore,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leaderboard/${progress.uid}`);
  }
}

export async function fetchLeaderboard(
  className: string,
  adminView: boolean
): Promise<LeaderboardEntry[]> {
  if (!auth.currentUser) return [];
  try {
    const safeClass = normalizeKelas(className);
    const q = adminView
      ? query(collection(db, 'leaderboard'), limit(100))
      : query(
          collection(db, 'leaderboard'),
          where('className', '==', safeClass),
          limit(50)
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((dSnap) => {
        const d = dSnap.data();
        return {
          uid: String(d.uid || dSnap.id),
          displayName: String(d.displayName || 'Siswa'),
          className: String(d.className || ''),
          completedCount: Number(d.completedCount || 0),
          avgQuizScore: Number(d.avgQuizScore || 0),
          totalPoints: Number(d.totalPoints || 0),
          preTestScore: typeof d.preTestScore === 'number' ? d.preTestScore : null,
          postTestScore: typeof d.postTestScore === 'number' ? d.postTestScore : null,
          updatedAt: timestampToIso(d.updatedAt) || new Date().toISOString(),
        };
      })
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
        return a.displayName.localeCompare(b.displayName, 'id');
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaderboard');
  }
}

export async function ensureCloudUserAndProgress(
  uid: string,
  displayName: string,
  className: string,
  email: string,
  emailVerified: boolean
): Promise<{ progress: StudentProgressState; role: 'student' | 'admin' }> {
  const safeName = sanitizeText(displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX) || 'Siswa';
  const safeClass = normalizeKelas(sanitizeText(className || '', LIMITS.CLASS_NAME_MAX));
  const safeEmail = sanitizeText(email || '', LIMITS.EMAIL_MAX);
  const userPath = `users/${uid}`;
  const progressPath = `progress/${uid}`;
  const role: 'student' | 'admin' = isUserAdmin(safeEmail, emailVerified) ? 'admin' : 'student';

  let resolvedRole: 'student' | 'admin' = role;
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        displayName: safeName,
        className: safeClass,
        email: safeEmail,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = userSnap.data();
      if (data.role === 'admin' && isUserAdmin(safeEmail, emailVerified)) {
        resolvedRole = 'admin';
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const progRef = doc(db, 'progress', uid);
    const progSnap = await getDoc(progRef);
    if (!progSnap.exists()) {
      const initial: StudentProgressState = {
        ...createEmptyProgress(uid, safeName, safeClass),
      };
      await setDoc(progRef, {
        uid,
        displayName: safeName,
        className: safeClass,
        completedModules: [],
        quizBestScores: {},
        preTestScore: null,
        preTestCompletedAt: null,
        preTestAnswers: [],
        postTestScore: null,
        postTestCompletedAt: null,
        postTestAnswers: [],
        nGain: null,
        nGainCategory: 'Belum Lengkap',
        updatedAt: serverTimestamp(),
      });
      await syncLeaderboardEntry(initial).catch(() => {});
      return { progress: initial, role: resolvedRole };
    }

    const d = progSnap.data();
    const preScore = typeof d.preTestScore === 'number' ? d.preTestScore : null;
    const postScore = typeof d.postTestScore === 'number' ? d.postTestScore : null;
    const { nGain, category } = calculateNGain(preScore, postScore);
    const loaded: StudentProgressState = {
      uid,
      displayName: sanitizeText(String(d.displayName || safeName), LIMITS.DISPLAY_NAME_MAX),
      className: normalizeKelas(sanitizeText(String(d.className || ''), LIMITS.CLASS_NAME_MAX)),
      completedModules: Array.isArray(d.completedModules) ? (d.completedModules as ModuleId[]) : [],
      quizBestScores:
        d.quizBestScores && typeof d.quizBestScores === 'object'
          ? (d.quizBestScores as Partial<Record<ModuleId, number>>)
          : {},
      preTestScore: preScore,
      preTestCompletedAt: timestampToIso(d.preTestCompletedAt),
      preTestAnswers: Array.isArray(d.preTestAnswers) ? (d.preTestAnswers as number[]) : [],
      postTestScore: postScore,
      postTestCompletedAt: timestampToIso(d.postTestCompletedAt),
      postTestAnswers: Array.isArray(d.postTestAnswers) ? (d.postTestAnswers as number[]) : [],
      nGain: typeof d.nGain === 'number' ? d.nGain : nGain,
      nGainCategory: (d.nGainCategory as NGainCategory) || category,
      updatedAt: timestampToIso(d.updatedAt) || new Date().toISOString(),
    };
    return { role: resolvedRole, progress: loaded };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, progressPath);
  }
}

export async function updateCloudIdentity(
  uid: string,
  displayName: string,
  className: string,
  currentProgress?: StudentProgressState
): Promise<void> {
  const safeName = sanitizeText(displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX) || 'Siswa';
  const safeClass = normalizeKelas(sanitizeText(className || '', LIMITS.CLASS_NAME_MAX));
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      displayName: safeName,
      className: safeClass,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'progress', uid), {
      displayName: safeName,
      className: safeClass,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
  if (currentProgress) {
    await syncLeaderboardEntry({
      ...currentProgress,
      displayName: safeName,
      className: safeClass,
    }).catch(() => {});
  }
}

export async function updateCloudModuleProgress(
  uid: string,
  completedModules: ModuleId[],
  quizBestScores: Partial<Record<ModuleId, number>>,
  fullProgress?: StudentProgressState
): Promise<void> {
  const safeCompleted = completedModules.slice(0, LIMITS.MAX_COMPLETED_MODULES);
  const safeScores: Record<string, number> = {};
  for (const [k, v] of Object.entries(quizBestScores)) {
    if (typeof v === 'number' && v >= 0 && v <= 100) {
      safeScores[k] = Math.round(v);
    }
  }
  try {
    await updateDoc(doc(db, 'progress', uid), {
      completedModules: safeCompleted,
      quizBestScores: safeScores,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `progress/${uid}`);
  }
  if (fullProgress) {
    await syncLeaderboardEntry({
      ...fullProgress,
      completedModules: safeCompleted,
      quizBestScores: safeScores,
    }).catch(() => {});
  }
}

export async function submitCloudAssessment(
  progress: StudentProgressState,
  type: 'pretest' | 'posttest' | 'quiz',
  moduleId: string,
  score: number,
  correctCount: number,
  totalQuestions: number,
  answers: number[]
): Promise<void> {
  const uid = progress.uid;
  const safeAnswers = answers.slice(0, LIMITS.MAX_ANSWERS).map((a) => Number(a));
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const submissionId = `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    await setDoc(doc(db, 'submissions', submissionId), {
      uid,
      displayName: sanitizeText(progress.displayName || 'Siswa', LIMITS.DISPLAY_NAME_MAX),
      className: normalizeKelas(sanitizeText(progress.className || '', LIMITS.CLASS_NAME_MAX)),
      type,
      moduleId: sanitizeText(moduleId, LIMITS.MODULE_ID_MAX),
      score: safeScore,
      correctCount,
      totalQuestions,
      answers: safeAnswers,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `submissions/${submissionId}`);
  }

  let nextProgressSnapshot: StudentProgressState = progress;

  try {
    if (type === 'pretest') {
      await updateDoc(doc(db, 'progress', uid), {
        preTestScore: safeScore,
        preTestCompletedAt: serverTimestamp(),
        preTestAnswers: safeAnswers,
        updatedAt: serverTimestamp(),
      });
      nextProgressSnapshot = { ...progress, preTestScore: safeScore };
    } else if (type === 'posttest') {
      const { nGain, category } = calculateNGain(progress.preTestScore, safeScore);
      await updateDoc(doc(db, 'progress', uid), {
        postTestScore: safeScore,
        postTestCompletedAt: serverTimestamp(),
        postTestAnswers: safeAnswers,
        nGain,
        nGainCategory: category,
        updatedAt: serverTimestamp(),
      });
      nextProgressSnapshot = {
        ...progress,
        postTestScore: safeScore,
        nGain,
        nGainCategory: category,
      };
    } else if (type === 'quiz') {
      const nextBest: Record<string, number> = {};
      for (const [k, v] of Object.entries(progress.quizBestScores)) {
        if (typeof v === 'number') nextBest[k] = v;
      }
      const prev = nextBest[moduleId] ?? -1;
      nextBest[moduleId] = Math.max(prev, safeScore);
      await updateDoc(doc(db, 'progress', uid), {
        quizBestScores: nextBest,
        updatedAt: serverTimestamp(),
      });
      nextProgressSnapshot = { ...progress, quizBestScores: nextBest };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `progress/${uid}`);
  }

  await syncLeaderboardEntry(nextProgressSnapshot).catch(() => {});
}

export async function mergeLocalIntoCloud(
  local: StudentProgressState,
  cloud: StudentProgressState
): Promise<StudentProgressState> {
  const uid = cloud.uid;
  const mergedModules = Array.from(
    new Set([...cloud.completedModules, ...local.completedModules])
  ).slice(0, LIMITS.MAX_COMPLETED_MODULES) as ModuleId[];

  const mergedScores: Partial<Record<ModuleId, number>> = { ...cloud.quizBestScores };
  for (const [key, val] of Object.entries(local.quizBestScores)) {
    const mId = key as ModuleId;
    if (typeof val === 'number') {
      const current = mergedScores[mId] ?? -1;
      if (val > current) mergedScores[mId] = val;
    }
  }

  const nextName =
    cloud.displayName && cloud.displayName !== 'Siswa'
      ? cloud.displayName
      : local.displayName || 'Siswa';
  const nextClass = normalizeKelas(cloud.className || local.className || '');

  const needsPre = cloud.preTestScore === null && local.preTestScore !== null;
  const needsPost = cloud.postTestScore === null && local.postTestScore !== null;

  const finalPre = needsPre ? local.preTestScore : cloud.preTestScore;
  const finalPost = needsPost ? local.postTestScore : cloud.postTestScore;
  const { nGain, category } = calculateNGain(finalPre, finalPost);

  const merged: StudentProgressState = {
    uid,
    displayName: nextName,
    className: nextClass,
    completedModules: mergedModules,
    quizBestScores: mergedScores,
    preTestScore: finalPre,
    preTestCompletedAt: needsPre ? local.preTestCompletedAt : cloud.preTestCompletedAt,
    preTestAnswers: needsPre ? local.preTestAnswers : cloud.preTestAnswers,
    postTestScore: finalPost,
    postTestCompletedAt: needsPost ? local.postTestCompletedAt : cloud.postTestCompletedAt,
    postTestAnswers: needsPost ? local.postTestAnswers : cloud.postTestAnswers,
    nGain,
    nGainCategory: category,
    updatedAt: new Date().toISOString(),
  };

  await updateCloudIdentity(uid, nextName, nextClass);
  await updateCloudModuleProgress(uid, mergedModules, mergedScores);

  if (needsPre && local.preTestScore !== null) {
    await submitCloudAssessment(
      { ...merged, preTestScore: null },
      'pretest',
      '',
      local.preTestScore,
      Math.round((local.preTestScore / 100) * 10),
      10,
      local.preTestAnswers
    );
  }
  if (needsPost && local.postTestScore !== null) {
    await submitCloudAssessment(
      { ...merged, postTestScore: null },
      'posttest',
      '',
      local.postTestScore,
      Math.round((local.postTestScore / 100) * 10),
      10,
      local.postTestAnswers
    );
  }

  await syncLeaderboardEntry(merged).catch(() => {});
  return merged;
}

export async function fetchAllProgressForAdmin(): Promise<StudentProgressState[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'progress'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const preScore = typeof d.preTestScore === 'number' ? d.preTestScore : null;
      const postScore = typeof d.postTestScore === 'number' ? d.postTestScore : null;
      const { nGain, category } = calculateNGain(preScore, postScore);
      return {
        uid: String(d.uid || docSnap.id),
        displayName: String(d.displayName || 'Siswa'),
        className: String(d.className || ''),
        completedModules: Array.isArray(d.completedModules) ? (d.completedModules as ModuleId[]) : [],
        quizBestScores:
          d.quizBestScores && typeof d.quizBestScores === 'object'
            ? (d.quizBestScores as Partial<Record<ModuleId, number>>)
            : {},
        preTestScore: preScore,
        preTestCompletedAt: timestampToIso(d.preTestCompletedAt),
        preTestAnswers: Array.isArray(d.preTestAnswers) ? (d.preTestAnswers as number[]) : [],
        postTestScore: postScore,
        postTestCompletedAt: timestampToIso(d.postTestCompletedAt),
        postTestAnswers: Array.isArray(d.postTestAnswers) ? (d.postTestAnswers as number[]) : [],
        nGain: typeof d.nGain === 'number' ? d.nGain : nGain,
        nGainCategory: (d.nGainCategory as NGainCategory) || category,
        updatedAt: timestampToIso(d.updatedAt) || new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'progress');
  }
}

export async function adminResetStudentTests(
  uid: string,
  target: 'pretest' | 'posttest' | 'all'
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      nGain: null,
      nGainCategory: 'Belum Lengkap',
      updatedAt: serverTimestamp(),
    };
    if (target === 'pretest' || target === 'all') {
      payload.preTestScore = null;
      payload.preTestCompletedAt = null;
      payload.preTestAnswers = [];
    }
    if (target === 'posttest' || target === 'all') {
      payload.postTestScore = null;
      payload.postTestCompletedAt = null;
      payload.postTestAnswers = [];
    }
    await updateDoc(doc(db, 'progress', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `progress/${uid}`);
  }
}

export async function adminDeleteProgress(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'progress', uid));
    await deleteDoc(doc(db, 'leaderboard', uid)).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `progress/${uid}`);
  }
}

export async function fetchMySubmissions(uid: string): Promise<SubmissionRecord[]> {
  try {
    const q = query(
      collection(db, 'submissions'),
      where('uid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((s) => {
        const d = s.data();
        return {
          id: s.id,
          uid: String(d.uid || uid),
          displayName: String(d.displayName || 'Siswa'),
          className: String(d.className || ''),
          type: (d.type as 'pretest' | 'posttest' | 'quiz') || 'quiz',
          moduleId: String(d.moduleId || ''),
          score: Number(d.score || 0),
          correctCount: Number(d.correctCount || 0),
          totalQuestions: Number(d.totalQuestions || 0),
          answers: Array.isArray(d.answers) ? (d.answers as number[]) : [],
          createdAt: timestampToIso(d.createdAt) || new Date().toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'submissions');
  }
}

/* -------------------------------------------------------------------------- */
/*  REALTIME CHAT (Diskusi Kelas & Tanya Guru DM)                             */
/* -------------------------------------------------------------------------- */

export function subscribeClassMessages(
  className: string,
  onUpdate: (messages: ChatMessage[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const safeClass = normalizeKelas(className);
  if (!safeClass || !auth.currentUser) {
    onUpdate([]);
    return () => {};
  }
  const q = query(
    collection(db, 'messages'),
    where('threadType', '==', 'class'),
    where('className', '==', safeClass),
    orderBy('createdAt', 'desc'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((dSnap) => {
          const d = dSnap.data();
          return {
            id: dSnap.id,
            threadType: 'class' as const,
            className: String(d.className || ''),
            dmOwnerUid: String(d.dmOwnerUid || ''),
            dmOwnerName: String(d.dmOwnerName || ''),
            senderUid: String(d.senderUid || ''),
            senderName: String(d.senderName || 'Pengguna'),
            senderRole: (d.senderRole as UserRole) || 'student',
            text: String(d.text || ''),
            createdAt: timestampToIso(d.createdAt) || new Date().toISOString(),
          };
        })
        .reverse();
      onUpdate(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeDmMessages(
  dmOwnerUid: string,
  onUpdate: (messages: ChatMessage[]) => void,
  onError?: (err: unknown) => void
): () => void {
  if (!dmOwnerUid || !auth.currentUser) {
    onUpdate([]);
    return () => {};
  }
  const q = query(
    collection(db, 'messages'),
    where('threadType', '==', 'dm'),
    where('dmOwnerUid', '==', dmOwnerUid),
    orderBy('createdAt', 'desc'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((dSnap) => {
          const d = dSnap.data();
          return {
            id: dSnap.id,
            threadType: 'dm' as const,
            className: String(d.className || ''),
            dmOwnerUid: String(d.dmOwnerUid || ''),
            dmOwnerName: String(d.dmOwnerName || ''),
            senderUid: String(d.senderUid || ''),
            senderName: String(d.senderName || 'Pengguna'),
            senderRole: (d.senderRole as UserRole) || 'student',
            text: String(d.text || ''),
            createdAt: timestampToIso(d.createdAt) || new Date().toISOString(),
          };
        })
        .reverse();
      onUpdate(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function fetchDmThreadsForAdmin(): Promise<
  { dmOwnerUid: string; dmOwnerName: string; className: string; lastText: string; lastAt: string }[]
> {
  if (!auth.currentUser) return [];
  try {
    const q = query(
      collection(db, 'messages'),
      where('threadType', '==', 'dm'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    const map = new Map<
      string,
      { dmOwnerUid: string; dmOwnerName: string; className: string; lastText: string; lastAt: string }
    >();
    snap.docs.forEach((dSnap) => {
      const d = dSnap.data();
      const ownerUid = String(d.dmOwnerUid || '');
      if (!ownerUid || map.has(ownerUid)) return;
      map.set(ownerUid, {
        dmOwnerUid: ownerUid,
        dmOwnerName: String(d.dmOwnerName || d.senderName || 'Siswa'),
        className: String(d.className || ''),
        lastText: String(d.text || ''),
        lastAt: timestampToIso(d.createdAt) || new Date().toISOString(),
      });
    });
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  }
}

export async function sendChatMessage(params: {
  threadType: 'class' | 'dm';
  className: string;
  dmOwnerUid: string;
  dmOwnerName: string;
  senderUid: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
}): Promise<void> {
  const cleanText = sanitizeText(params.text, LIMITS.CHAT_TEXT_MAX);
  if (!cleanText || !auth.currentUser) return;
  try {
    await addDoc(collection(db, 'messages'), {
      threadType: params.threadType,
      className: normalizeKelas(sanitizeText(params.className || '', LIMITS.CLASS_NAME_MAX)),
      dmOwnerUid: sanitizeText(params.dmOwnerUid || '', LIMITS.UID_MAX),
      dmOwnerName: sanitizeText(params.dmOwnerName || '', LIMITS.DISPLAY_NAME_MAX),
      senderUid: params.senderUid,
      senderName: sanitizeText(params.senderName || 'Pengguna', LIMITS.DISPLAY_NAME_MAX),
      senderRole: params.senderRole,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'messages');
  }
}

export async function deleteChatMessage(messageId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `messages/${messageId}`);
  }
}

/* -------------------------------------------------------------------------- */
/*  TEACHER CMS: MODULES & QUIZ ITEMS (Fallback to Built-in Curriculum)       */
/* -------------------------------------------------------------------------- */

export async function fetchCmsModules(): Promise<LearningModule[] | null> {
  try {
    const q = query(collection(db, 'modules'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const rows: LearningModule[] = snap.docs.map((dSnap) => {
      const d = dSnap.data();
      return {
        id: dSnap.id,
        chapterNumber: String(d.chapterNumber || '01'),
        order: Number(d.order || 1),
        shortTitle: String(d.shortTitle || d.title || 'Modul'),
        title: String(d.title || 'Modul Pembelajaran'),
        subtitle: String(d.subtitle || ''),
        durationMinutes: Number(d.durationMinutes || 15),
        image: typeof d.image === 'string' ? d.image : undefined,
        imageAlt: typeof d.imageAlt === 'string' ? d.imageAlt : undefined,
        objectives: Array.isArray(d.objectives) ? (d.objectives as string[]) : [],
        sections: Array.isArray(d.sections)
          ? (d.sections as LearningModule['sections'])
          : [],
        simulatorType: (d.simulatorType as LearningModule['simulatorType']) || 'net-classify',
        quiz: [],
      };
    });
    return rows.sort((a, b) => a.order - b.order);
  } catch {
    return null;
  }
}

export async function saveCmsModule(mod: LearningModule): Promise<void> {
  const safeId = sanitizeText(mod.id, LIMITS.MODULE_ID_MAX).replace(/[^a-zA-Z0-9_-]/g, '-');
  try {
    await setDoc(doc(db, 'modules', safeId), {
      chapterNumber: sanitizeText(mod.chapterNumber, 6),
      order: Math.max(1, Math.min(99, Number(mod.order) || 1)),
      shortTitle: sanitizeText(mod.shortTitle, 80),
      title: sanitizeText(mod.title, LIMITS.CMS_TITLE_MAX),
      subtitle: sanitizeText(mod.subtitle, 400),
      durationMinutes: Math.max(5, Math.min(180, Number(mod.durationMinutes) || 15)),
      image: mod.image || '',
      imageAlt: mod.imageAlt || '',
      objectives: mod.objectives.map((o) => sanitizeText(o, 400)).filter(Boolean).slice(0, 10),
      sections: mod.sections.slice(0, 8).map((s) => ({
        title: sanitizeText(s.title, 160),
        body: sanitizeText(s.body, LIMITS.CMS_BODY_MAX),
        keyPoints: Array.isArray(s.keyPoints)
          ? s.keyPoints.map((k) => sanitizeText(k, 400)).filter(Boolean).slice(0, 12)
          : [],
        codeExample: s.codeExample ? sanitizeText(s.codeExample, 1000) : '',
        tip: s.tip ? sanitizeText(s.tip, 400) : '',
      })),
      simulatorType: mod.simulatorType,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `modules/${safeId}`);
  }
}

export async function deleteCmsModule(moduleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'modules', moduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `modules/${moduleId}`);
  }
}

export async function seedDefaultModulesToCloud(): Promise<void> {
  for (const mod of LEARNING_MODULES) {
    await saveCmsModule(mod);
  }
}

export async function fetchCmsQuizItems(): Promise<CmsQuizItem[] | null> {
  try {
    const q = query(collection(db, 'quizItems'), limit(200));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs
      .map((dSnap) => {
        const d = dSnap.data();
        const opts = Array.isArray(d.options) && d.options.length === 4
          ? (d.options.map(String) as [string, string, string, string])
          : (['A', 'B', 'C', 'D'] as [string, string, string, string]);
        const cIdx = Number(d.correctIndex);
        const correctIndex = (cIdx >= 0 && cIdx <= 3 ? cIdx : 0) as 0 | 1 | 2 | 3;
        return {
          id: dSnap.id,
          scope: String(d.scope || 'modul-1') as QuizScope,
          order: Number(d.order || 0),
          indicator: String(d.indicator || 'Umum'),
          question: String(d.question || ''),
          options: opts,
          correctIndex,
          explanation: String(d.explanation || ''),
          updatedAt: timestampToIso(d.updatedAt) || new Date().toISOString(),
        };
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch {
    return null;
  }
}

export async function saveCmsQuizItem(item: CmsQuizItem): Promise<void> {
  const safeId = sanitizeText(item.id, 60).replace(/[^a-zA-Z0-9_-]/g, '-');
  try {
    await setDoc(doc(db, 'quizItems', safeId), {
      scope: sanitizeText(item.scope, 40),
      order: Math.max(0, Math.min(200, Number(item.order) || 0)),
      indicator: sanitizeText(item.indicator || 'Umum', 120),
      question: sanitizeText(item.question, 1000),
      options: item.options.map((o) => sanitizeText(o, 300)),
      correctIndex: item.correctIndex,
      explanation: sanitizeText(item.explanation, 800),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `quizItems/${safeId}`);
  }
}

export async function deleteCmsQuizItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quizItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `quizItems/${itemId}`);
  }
}

export async function seedDefaultQuizItemsToCloud(): Promise<void> {
  const allItems: CmsQuizItem[] = [];
  PRE_TEST_QUESTIONS.forEach((q, idx) =>
    allItems.push({ ...q, scope: 'pretest', order: idx + 1 })
  );
  POST_TEST_QUESTIONS.forEach((q, idx) =>
    allItems.push({ ...q, scope: 'posttest', order: idx + 1 })
  );
  LEARNING_MODULES.forEach((mod) => {
    mod.quiz.forEach((q, idx) =>
      allItems.push({ ...q, scope: mod.id, order: idx + 1 })
    );
  });
  for (const item of allItems) {
    await saveCmsQuizItem(item);
  }
}

/* -------------------------------------------------------------------------- */
/*  THESIS PROFILE & BIBLIOGRAPHY                                             */
/* -------------------------------------------------------------------------- */

export async function fetchThesisProfileSettings(): Promise<ThesisProfileSettings> {
  try {
    const snap = await getDoc(doc(db, 'appSettings', 'profile'));
    if (!snap.exists()) return DEFAULT_THESIS_PROFILE;
    const d = snap.data();
    return {
      thesisTitle: sanitizeText(String(d.thesisTitle || DEFAULT_THESIS_PROFILE.thesisTitle), LIMITS.THESIS_TITLE_MAX),
      researcherName: sanitizeText(String(d.researcherName || DEFAULT_THESIS_PROFILE.researcherName), LIMITS.RESEARCHER_NAME_MAX),
      studentId: sanitizeText(String(d.studentId || DEFAULT_THESIS_PROFILE.studentId), LIMITS.STUDENT_ID_MAX),
      studyProgram: sanitizeText(String(d.studyProgram || DEFAULT_THESIS_PROFILE.studyProgram), LIMITS.STUDY_PROGRAM_MAX),
      faculty: sanitizeText(String(d.faculty || DEFAULT_THESIS_PROFILE.faculty), LIMITS.FACULTY_MAX),
      institution: sanitizeText(String(d.institution || DEFAULT_THESIS_PROFILE.institution), LIMITS.INSTITUTION_MAX),
      advisorOne: sanitizeText(String(d.advisorOne || DEFAULT_THESIS_PROFILE.advisorOne), LIMITS.ADVISOR_MAX),
      advisorTwo: sanitizeText(String(d.advisorTwo || DEFAULT_THESIS_PROFILE.advisorTwo), LIMITS.ADVISOR_MAX),
      researchYear: sanitizeText(String(d.researchYear || DEFAULT_THESIS_PROFILE.researchYear), LIMITS.YEAR_MAX),
      targetLevel: sanitizeText(String(d.targetLevel || DEFAULT_THESIS_PROFILE.targetLevel), LIMITS.TARGET_LEVEL_MAX),
      learningOutcomes: Array.isArray(d.learningOutcomes)
        ? d.learningOutcomes.map((item) => sanitizeText(String(item), 400)).filter(Boolean).slice(0, LIMITS.MAX_LEARNING_OUTCOMES)
        : DEFAULT_THESIS_PROFILE.learningOutcomes,
      references: Array.isArray(d.references)
        ? d.references.map((item) => sanitizeText(String(item), 600)).filter(Boolean).slice(0, LIMITS.MAX_REFERENCES)
        : DEFAULT_THESIS_PROFILE.references,
    };
  } catch {
    return DEFAULT_THESIS_PROFILE;
  }
}

export async function saveThesisProfileSettings(settings: ThesisProfileSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'appSettings', 'profile'), {
      thesisTitle: sanitizeText(settings.thesisTitle, LIMITS.THESIS_TITLE_MAX),
      researcherName: sanitizeText(settings.researcherName, LIMITS.RESEARCHER_NAME_MAX),
      studentId: sanitizeText(settings.studentId, LIMITS.STUDENT_ID_MAX),
      studyProgram: sanitizeText(settings.studyProgram, LIMITS.STUDY_PROGRAM_MAX),
      faculty: sanitizeText(settings.faculty, LIMITS.FACULTY_MAX),
      institution: sanitizeText(settings.institution, LIMITS.INSTITUTION_MAX),
      advisorOne: sanitizeText(settings.advisorOne, LIMITS.ADVISOR_MAX),
      advisorTwo: sanitizeText(settings.advisorTwo, LIMITS.ADVISOR_MAX),
      researchYear: sanitizeText(settings.researchYear, LIMITS.YEAR_MAX),
      targetLevel: sanitizeText(settings.targetLevel, LIMITS.TARGET_LEVEL_MAX),
      learningOutcomes: settings.learningOutcomes
        .map((item) => sanitizeText(item, 400))
        .filter(Boolean)
        .slice(0, LIMITS.MAX_LEARNING_OUTCOMES),
      references: settings.references
        .map((item) => sanitizeText(item, 600))
        .filter(Boolean)
        .slice(0, LIMITS.MAX_REFERENCES),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'appSettings/profile');
  }
}

/* -------------------------------------------------------------------------- */
/*  EXCEL CSV EXPORT (Indonesian ';' delimiter + Formula-Injection Guard)     */
/* -------------------------------------------------------------------------- */

function escapeCsvCell(value: string | number | null): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportRecapToCsv(
  rows: StudentProgressState[],
  modules: LearningModule[] = LEARNING_MODULES
): void {
  const SEP = ';';
  const header = [
    'No',
    'Nama Siswa',
    'Kelas',
    'Modul Selesai',
    ...modules.map((m) => `Kuis Bab ${m.chapterNumber}`),
    'Pre-Test',
    'Post-Test',
    'Selisih',
    'N-Gain',
    'Kategori N-Gain',
    'Terakhir Diperbarui',
  ];

  const lines = rows.map((row, idx) => {
    const diff =
      row.preTestScore !== null && row.postTestScore !== null
        ? row.postTestScore - row.preTestScore
        : '';
    return [
      idx + 1,
      row.displayName,
      row.className || '-',
      `${row.completedModules.length}/${modules.length}`,
      ...modules.map((m) => row.quizBestScores[m.id] ?? ''),
      row.preTestScore ?? '',
      row.postTestScore ?? '',
      diff,
      row.nGain ?? '',
      row.nGainCategory,
      row.updatedAt ? new Date(row.updatedAt).toLocaleString('id-ID') : '',
    ]
      .map(escapeCsvCell)
      .join(SEP);
  });

  // UTF-8 BOM + sep=; so Indonesian Excel automatically splits columns correctly
  const csvContent = `\uFEFFsep=${SEP}\r\n${header.map(escapeCsvCell).join(SEP)}\r\n${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `rekap-nilai-algoloka-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
