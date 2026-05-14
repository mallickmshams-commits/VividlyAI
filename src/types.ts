export type MediaType = 'video' | 'image' | 'audio' | 'text';

export interface MediaAsset {
  id: string;
  url: string;
  type: MediaType;
  thumbnail?: string;
  duration?: number;
  name: string;
}

export interface VideoClip {
  id: string;
  assetId: string;
  startTime: number; // Start time in the asset (seconds)
  duration: number; // Length of the clip (seconds)
  position: number; // Position in the timeline (seconds)
  zIndex: number;
  effects: VideoEffect[];
  transition?: Transition;
}

export interface VideoEffect {
  type: 'blur' | 'brightness' | 'grayscale' | 'sepia';
  value: number;
}

export interface Transition {
  type: 'fade' | 'slide' | 'zoom';
  duration: number;
}

export interface VideoProject {
  id: string;
  name: string;
  clips: VideoClip[];
  assets: MediaAsset[];
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  status: 'draft' | 'rendering' | 'completed';
}

export interface UserProfile {
  uid: string;
  email: string;
  isPremium: boolean;
  storageUsed: number;
  projectsCount: number;
}
