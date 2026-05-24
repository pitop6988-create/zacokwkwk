export interface UserProfile {
  uid: string;
  displayName: string;
  coins: number;
  totalTaps: number;
  level: number;
  currentFrame?: string | null;
  currentBackground?: string | null;
  inventory: string[]; // List of asset IDs
  lastActive: any; // Firestore Timestamp
  isAdmin: boolean;
}

export interface Asset {
  id: string;
  type: 'frame' | 'background';
  name: string;
  url: string;
  price: number;
  createdAt: any;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
