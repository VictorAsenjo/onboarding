// types/video.ts
export interface VideoContent {
  id: string;
  section: string;
  title: string;
  url: string;
  duration: number; // segundos
  thumbnail?: string;
  required: boolean;
  description?: string;
}

export interface VideoProgress {
  video_id: string;
  user_email: string;
  progress: number; // 0-100
  completed: boolean;
  last_position: number; // segundos
  watched_at?: string;
}

export interface VideoPlayerProps {
  video: VideoContent;
  onComplete?: () => void;
  onProgress?: (progress: number) => void;
  autoPlay?: boolean;
}