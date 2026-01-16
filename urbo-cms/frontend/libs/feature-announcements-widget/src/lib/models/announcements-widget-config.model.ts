import { Media } from '@sw-code/urbo-cms-feature-stele';

export interface AnnouncementConfig {
  title: string;
  text: string;
  createdAt: string;
  visibleUntil: string | null;
  items: Media[];
}

export interface AnnouncementsWidgetConfig {
  announcements: AnnouncementConfig[];
}
