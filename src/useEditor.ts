import { useState, useCallback } from 'react';
import { VideoProject, VideoClip, MediaAsset } from './types';

export function useEditor(initialProject?: VideoProject) {
  const [project, setProject] = useState<VideoProject>(initialProject || {
    id: 'new-project',
    name: 'Untitled Project',
    clips: [],
    assets: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId: 'current-user',
    status: 'draft'
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const addAsset = useCallback((asset: MediaAsset) => {
    setProject(prev => ({
      ...prev,
      assets: [...prev.assets, asset]
    }));
  }, []);

  const addClip = useCallback((assetId: string) => {
    const asset = project.assets.find(a => a.id === assetId);
    if (!asset) return;

    const newClip: VideoClip = {
      id: Math.random().toString(36).substr(2, 9),
      assetId,
      startTime: 0,
      duration: asset.duration || 5, // Default to 5s if unknown
      position: project.clips.reduce((acc, clip) => Math.max(acc, clip.position + clip.duration), 0),
      zIndex: project.clips.length,
      effects: []
    };

    setProject(prev => ({
      ...prev,
      clips: [...prev.clips, newClip]
    }));
  }, [project.assets, project.clips]);

  const updateClip = useCallback((clipId: string, updates: Partial<VideoClip>) => {
    setProject(prev => ({
      ...prev,
      clips: prev.clips.map(c => c.id === clipId ? { ...c, ...updates } : c)
    }));
  }, []);

  const removeClip = useCallback((clipId: string) => {
    setProject(prev => ({
      ...prev,
      clips: prev.clips.filter(c => c.id !== clipId)
    }));
  }, []);

  return {
    project,
    isPlaying,
    setIsPlaying,
    currentTime,
    setCurrentTime,
    addAsset,
    addClip,
    updateClip,
    removeClip
  };
}
