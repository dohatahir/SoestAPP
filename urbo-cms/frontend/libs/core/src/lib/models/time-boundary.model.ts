export interface TimeBoundary {
  dateKey?: string;
  date?: Date | null;
  from: Date | null;
  to: Date | null;
  closed: boolean;
  descriptionDe?: string;
  descriptionEn?: string;
}
