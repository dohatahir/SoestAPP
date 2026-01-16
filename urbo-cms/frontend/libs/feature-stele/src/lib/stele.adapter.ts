import { Observable } from 'rxjs';
import {
  CreateSlideFolderRequest,
  CreateStele,
  CreateSteleConfiguration,
  Slide,
  SlideFolder,
  SlidesBatch,
  Stele,
  SteleConfiguration,
} from './models/stele.model';
import { Contact } from './models/contact.model';

export abstract class SteleAdapter {
  abstract createContact(contactRequest: Contact): Observable<Contact>;

  abstract updateContact(id: string, contactRequest: Contact): Observable<Contact>;

  abstract deleteContact(id: string): Observable<void>;

  abstract getAllContacts(): Observable<Contact[]>;

  abstract getStele(id: string): Observable<Stele>;

  abstract getSteles(
    page: number,
    rows: number,
  ): Observable<{ content: Stele[]; totalRecords: number }>;

  abstract createStele(stele: CreateStele): Observable<Stele>;

  abstract updateStele(stele: Stele): Observable<Stele>;

  abstract deleteStele(steleId: string): Observable<void>;

  abstract getSteleConfiguration(id: string): Observable<SteleConfiguration>;

  abstract getSteleConfigurations(
    page: number,
    rows: number,
  ): Observable<{ content: SteleConfiguration[]; totalRecords: number }>;

  abstract createSteleConfiguration(
    steleConfiguration: CreateSteleConfiguration,
  ): Observable<SteleConfiguration>;

  abstract updateSteleConfiguration(
    steleConfigurationId: string,
    steleConfiguration: CreateSteleConfiguration,
  ): Observable<SteleConfiguration>;

  abstract uploadFile(file: Blob): Observable<{ url: string; filename: string }>;

  abstract deleteSteleConfiguration(steleConfigurationId: string): Observable<void>;

  abstract searchStele(
    searchTerm: string,
    page?: number,
    size?: number,
  ): Observable<{ items: Stele[]; total: number }>;

  abstract searchSteleConfiguration(
    searchTerm: string,
    page?: number,
    size?: number,
  ): Observable<{ items: SteleConfiguration[]; total: number }>;

  abstract getSlideFolders(
    page: number,
    size: number,
    search?: string,
  ): Observable<{ content: SlideFolder[]; totalRecords: number }>;

  abstract createSlideFolder(payload: CreateSlideFolderRequest): Observable<SlideFolder>;

  abstract updateSlideFolder(
    id: string,
    payload: CreateSlideFolderRequest,
  ): Observable<SlideFolder>;

  abstract deleteSlideFolder(id: string): Observable<void>;

  abstract listSlides(
    folderId: string,
    page: number,
    size: number,
  ): Observable<{
    content: Slide[];
    totalRecords: number;
  }>;

  abstract addSlidesBatch(folderId: string, body: SlidesBatch): Observable<Slide[]>;

  abstract deleteSlide(folderId: string, slideId: string): Observable<void>;

  abstract getSlideFolder(id: string): Observable<SlideFolder>;

  abstract reorderSlides(folderId: string, slideIds: string[]): Observable<void>;
}
