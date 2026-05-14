export const ADMIN_EMAILS = [
  'maddheshiyapriyanshu398@gmail.com',
  'priyeshutcei@gmail.com'
];

export type UserRole = 'student' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  createdAt: any;
  attendance?: string[]; // Array of dates YYYY-MM-DD
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  createdAt: any;
}

export interface Video {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string;
  views: number;
  createdAt: any;
}

export interface StatusUpdate {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption?: string;
  createdAt: any;
  adminId: string;
}

export interface SocialMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  createdAt: any;
}

export interface EducationalNote {
  id: string;
  title: string;
  url: string;
  courseId?: string;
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
  }
}
