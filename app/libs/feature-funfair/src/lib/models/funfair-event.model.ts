export interface FunfairEvent {
  id: string;
  key: string;
  timeKeys: string[];
  link?: string;
  longitude?: number;
  latitude?: number;
  address?: string;
  startDate?: Date;
  endDate?: Date;
}
