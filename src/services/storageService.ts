import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  serverTimestamp, 
  setDoc, 
  doc,
  getFirestore
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { VideoProject, MediaAsset, UserProfile } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const storageService = {
  async saveProject(project: VideoProject): Promise<void> {
    if (!auth.currentUser) return;
    const path = `projects/${project.id}`;
    try {
      await setDoc(doc(db, path), {
        ...project,
        updatedAt: serverTimestamp(),
        ownerId: auth.currentUser.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getProjects(): Promise<VideoProject[]> {
    if (!auth.currentUser) return [];
    const path = 'projects';
    try {
      const q = query(collection(db, path), where('ownerId', '==', auth.currentUser.uid));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as VideoProject));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  async uploadAsset(file: File): Promise<MediaAsset> {
    // In a real app, you'd use Firebase Storage here.
    // For this applet, we'll store the asset metadata in Firestore and use a mock URL or object URL.
    if (!auth.currentUser) throw new Error("Auth required");
    
    const url = URL.createObjectURL(file);
    const assetData: MediaAsset = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      url,
      type: file.type.startsWith('video') ? 'video' : 'image',
    };

    const path = `users/${auth.currentUser.uid}/assets`;
    try {
      await addDoc(collection(db, path), {
        ...assetData,
        ownerId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      return assetData;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  },

  async getUserProfile(): Promise<UserProfile> {
    if (!auth.currentUser) {
       return {
        uid: 'anonymous',
        email: 'guest@vividly.ai',
        isPremium: false,
        storageUsed: 0,
        projectsCount: 0
      };
    }
    return {
      uid: auth.currentUser.uid,
      email: auth.currentUser.email || '',
      isPremium: true, // For demo purposes, we'll assume everyone is premium or check a document
      storageUsed: 1024 * 1024 * 50,
      projectsCount: 3
    };
  }
};
