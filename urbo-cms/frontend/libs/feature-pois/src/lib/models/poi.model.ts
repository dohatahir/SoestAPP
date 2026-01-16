import { Image } from '@sw-code/urbo-cms-core';

export interface Poi {
  id: string;
  name: string;
  description?: string;
  location: Location;
  contactPoint: ContactPoint;
  dateModified: Date | null;
  url?: string;
  categories: string[];
  copyrightHolder?: string;
  accessibility: Accessibility;
  image: Image | null;
  polygon: Polygon | null;
}

export interface Polygon {
  type: 'LineString' | 'Polygon' | 'MultiLineString' | 'MultiPolygon';
  coordinates: PolygonCoordinate[][];
}

export interface PolygonCoordinate {
  lon: number;
  lat: number;
}

export interface Accessibility {
  level: AccessibilityLevel;
  info?: string | null;
}

export type AccessibilityLevel = 'FULLY_ACCESSIBLE' | 'PARTIALLY_ACCESSIBLE' | 'NOT_ACCESSIBLE';

export interface Location {
  street?: string;
  postalCode?: string;
  city?: string;
  coordinates: Coordinates;
}

export interface ContactPoint {
  telephone: string;
  email: string;
  contactPerson: string;
}

export interface Coordinates {
  lat: number | null;
  long: number | null;
}
