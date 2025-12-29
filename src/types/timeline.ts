// types/timeline.ts
import { LucideIcon } from 'lucide-react';

export type TimelineCategory = 'milestone' | 'award' | 'project' | 'certification';
export type TimelineImportance = 'high' | 'medium' | 'low';

export interface TimelineEvent {
  year: string;
  title: string;
  description: string | string[];
  icon: LucideIcon;
  category: TimelineCategory;
  importance: TimelineImportance;
  image?: string;
  video?: string;
  details?: string;
}

export interface TimelineFilter {
  category?: TimelineCategory;
  decade?: string;
  search?: string;
}