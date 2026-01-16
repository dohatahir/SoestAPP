import { ContentPageType, FolderSelectionResponse } from '@sw-code/urbo-cms-stele-search-api';
import {
  CreateSlideRequest,
  Language,
  MediaRequest,
  MediaResponse,
} from '@sw-code/urbo-cms-stele-api';

export interface Stele {
  id: string;
  name: string;
  geolocation: GeoCoordinates;
  steleConfigurationId: string;
}

export interface CreateStele {
  name: string;
  geolocation: GeoCoordinates;
  steleConfigurationId: string;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface SteleConfiguration {
  id: string;
  name: string;
  displayOrientation: DisplayOrientation;
  ticker: TickerConfiguration;
  screensaver: Screensaver;
  appearance: Appearance;
  widgets: Array<WidgetConfiguration>;
  contentPages: Array<ContentPage>;
}

export type DisplayOrientation = 'PORTRAIT' | 'LANDSCAPE';

export interface Appearance {
  logoTopRight?: MediaResponse;
  backgroundImage?: MediaResponse;
  sponsorLogos?: Array<MediaResponse>;
}

export interface ContentPageTranslation {
  language: Language;
  title: string;
  contentHtml: string;
}

export interface ContentPage {
  id: string;
  position: number;
  type: ContentPageType;
  pageTranslations: Array<ContentPageTranslation>;
}

export interface CreateSteleConfiguration {
  name: string;
  displayOrientation: DisplayOrientation;
  ticker: TickerConfiguration;
  screensaver: CreateScreensaver;
  appearance?: AppearanceRequest;
  widgets: Array<CreateWidget>;
  contentPages: Array<ContentPage>;
}

export interface AppearanceRequest {
  logoTopRight?: MediaRequest;
  backgroundImage?: MediaRequest;
  sponsorLogos?: Array<MediaRequest>;
}

export interface CreateScreensaver {
  slideDurationSeconds: number;
  selections: Array<FolderSelectionRequest>;
}

export interface CreateWidget {
  geometry: WidgetGeometry;
  position: number;
  type: string;
  filter: string;
}

export interface TickerConfiguration {
  enabled: boolean;
  filter: string;
}

export interface Screensaver {
  slideDurationSeconds: number;
  selections: Array<FolderSelectionResponse>;
}

export interface SlideFolder {
  id: string;
  name: string;
  description?: string;
  slideCount: number;
}

export interface WidgetConfiguration {
  id: string;
  geometry: WidgetGeometry;
  position: number;
  type: string;
  filter: string;
}

export interface FolderSelection {
  folderId: string;
  takeCount: number;
  position: number;
}

export interface FolderSelectionRequest {
  folderId: string;
  takeCount: number;
}

export interface CreateSlideFolderRequest {
  name: string;
  description?: string;
}

export interface SlidesBatch {
  slides: Array<CreateSlideRequest>;
}

export interface Slide {
  id: string;
  url: string;
  mediaType: string;
  mediaFilename: string;
  sortIndex: number;
}

export type WidgetGeometry = 'LANDSCAPE' | 'PORTRAIT' | 'SQUARE' | 'LARGE_SQUARE';
