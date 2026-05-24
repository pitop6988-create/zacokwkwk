import { auth } from './lib/firebase';
import { OperationType, FirestoreErrorInfo } from './types';

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const GAME_CONSTANTS = {
  LEVEL_UP_BASE: 100, // Taps to level up increment
  LEVEL_UP_FACTOR: 1.5,
  COINS_PER_TAP: 1,
  ADMIN_PASSWORD: 'EMAD8912',
};

export function calculateLevel(taps: number): number {
  // Simple level formula: level = floor(sqrt(taps / 100)) + 1
  return Math.floor(Math.sqrt(taps / 100)) + 1;
}

export function tapsForNextLevel(currentLevel: number): number {
  return Math.pow(currentLevel, 2) * 100;
}
