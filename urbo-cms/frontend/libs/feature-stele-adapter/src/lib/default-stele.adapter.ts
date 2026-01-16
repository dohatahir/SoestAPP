import { inject, Injectable } from '@angular/core';
import {
  Contact,
  CreateSteleConfiguration,
  SlideFolder,
  Stele,
  SteleAdapter,
  SteleConfiguration,
} from '@sw-code/urbo-cms-feature-stele';
import { Observable, take } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ContactRequest,
  CreateSlideFolderRequest,
  CreateSteleRequest,
  DefaultApiClient,
  SlideFolderResponse,
  SlideResponse,
  SlidesBatchRequest,
  UpdateSlideFolderRequest,
} from '@sw-code/urbo-cms-stele-api';
import { DefaultFileApiClient } from '@sw-code/urbo-cms-file-api';
import { SteleSearchApiClient } from '@sw-code/urbo-cms-stele-search-api';

@Injectable({ providedIn: 'root' })
export class DefaultSteleAdapter implements SteleAdapter {
  private readonly steleApiClient = inject(DefaultApiClient);
  private readonly fileApiClient = inject(DefaultFileApiClient);
  private readonly steleSearchApiClient = inject(SteleSearchApiClient);

  createContact(contactRequest: ContactRequest): Observable<Contact> {
    return this.steleApiClient.createContact(contactRequest).pipe(
      take(1),
      map((contact) => {
        return contact;
      }),
    );
  }

  updateContact(id: string, contactRequest: ContactRequest): Observable<Contact> {
    return this.steleApiClient.updateContact(id, contactRequest).pipe(
      take(1),
      map((contact) => {
        return contact;
      }),
    );
  }

  deleteContact(id: string): Observable<void> {
    return this.steleApiClient.deleteContact(id).pipe(take(1));
  }

  getAllContacts(): Observable<Contact[]> {
    return this.steleApiClient.listContacts().pipe(
      take(1),
      map((contacts) => {
        return contacts;
      }),
    );
  }

  getSteleConfiguration(id: string): Observable<SteleConfiguration> {
    return this.steleApiClient.getSteleConfiguration(id).pipe(
      take(1),
      map((response) => response),
    );
  }

  reorderSlides(folderId: string, slideIds: string[]): Observable<void> {
    return this.steleApiClient.reorderSlidesInFolder(folderId, { slideIds }).pipe(take(1));
  }

  searchStele(
    searchTerm: string,
    page?: number,
    size?: number,
  ): Observable<{ items: Stele[]; total: number }> {
    const pageNumber = page ?? 1;
    const pageSize = size ?? 10;

    return this.steleSearchApiClient
      .indexesStelesSearchPost({
        hitsPerPage: pageSize,
        page: pageNumber,
        q: searchTerm,
      })
      .pipe(
        take(1),
        map((response) => {
          return {
            items: response.hits ?? [],
            total: response.totalHits ?? 0,
          };
        }),
      );
  }

  searchSteleConfiguration(
    searchTerm: string,
    page?: number,
    size?: number,
  ): Observable<{ items: SteleConfiguration[]; total: number }> {
    const pageNumber = page ?? 1;
    const pageSize = size ?? 10;

    return this.steleSearchApiClient
      .indexesSteleConfigurationsSearchPost({
        hitsPerPage: pageSize,
        page: pageNumber,
        q: searchTerm,
      })
      .pipe(
        take(1),
        map((response) => {
          return {
            items: response.hits ?? [],
            total: response.totalHits ?? 0,
          };
        }),
      );
  }

  uploadFile(file: Blob): Observable<{ url: string; filename: string }> {
    return this.fileApiClient.filesPost(file).pipe(
      take(1),
      map((filename) => ({
        filename: filename,
        url: `${this.fileApiClient.configuration.basePath}/files/${filename}`,
      })),
    );
  }

  getSlideFolders(
    page = 0,
    size = 50,
    search?: string,
  ): Observable<{ content: SlideFolder[]; totalRecords: number }> {
    return this.steleApiClient.listSlideFolders(search, page, size).pipe(
      take(1),
      map((res) => ({
        content: res.content ?? [],
        totalRecords: res.page?.totalElements ?? 0,
      })),
    );
  }

  getSteleConfigurations(
    page: number,
    rows: number,
  ): Observable<{ content: SteleConfiguration[]; totalRecords: number }> {
    return this.steleApiClient.getAllSteleConfigurations(page, rows).pipe(
      take(1),
      map((response) => {
        return {
          content: response.content ?? [],
          totalRecords: response.page?.totalElements ?? 0,
        };
      }),
    );
  }

  getSlideFolder(id: string): Observable<SlideFolder> {
    return this.steleApiClient.getSlideFolder(id).pipe(take(1));
  }

  createSlideFolder(payload: CreateSlideFolderRequest): Observable<SlideFolderResponse> {
    return this.steleApiClient.createSlideFolder(payload).pipe(take(1));
  }

  updateSlideFolder(
    id: string,
    payload: UpdateSlideFolderRequest,
  ): Observable<SlideFolderResponse> {
    return this.steleApiClient.updateSlideFolder(id, payload).pipe(take(1));
  }

  deleteSlideFolder(id: string): Observable<void> {
    return this.steleApiClient.deleteSlideFolder(id).pipe(take(1));
  }

  listSlides(
    folderId: string,
    page = 0,
    size = 20,
  ): Observable<{
    content: SlideResponse[];
    totalRecords: number;
  }> {
    return this.steleApiClient.listSlidesInFolder(folderId, page, size).pipe(
      take(1),
      map((res) => ({
        content: res.content ?? [],
        totalRecords: res.page?.totalElements ?? 0,
      })),
    );
  }

  addSlidesBatch(folderId: string, body: SlidesBatchRequest): Observable<SlideResponse[]> {
    return this.steleApiClient.addSlidesBatch(folderId, body).pipe(take(1));
  }

  deleteSlide(folderId: string, slideId: string): Observable<void> {
    return this.steleApiClient.deleteSlideFromFolder(folderId, slideId).pipe(take(1));
  }

  createSteleConfiguration(
    steleConfiguration: CreateSteleConfiguration,
  ): Observable<SteleConfiguration> {
    return this.steleApiClient.createSteleConfiguration(steleConfiguration).pipe(
      take(1),
      map((dto) => dto),
    );
  }

  updateSteleConfiguration(
    steleConfigurationId: string,
    steleConfiguration: CreateSteleConfiguration,
  ): Observable<SteleConfiguration> {
    return this.steleApiClient
      .updateSteleConfiguration(steleConfigurationId, steleConfiguration)
      .pipe(take(1));
  }

  deleteSteleConfiguration(steleConfigurationId: string): Observable<void> {
    return this.steleApiClient.deleteSteleConfiguration(steleConfigurationId).pipe(take(1));
  }

  getStele(id: string): Observable<Stele> {
    return this.steleApiClient.getStele(id).pipe(
      take(1),
      map((response) => response),
    );
  }

  getSteles(page: number, rows: number): Observable<{ content: Stele[]; totalRecords: number }> {
    return this.steleApiClient.getAllSteles(page, rows).pipe(
      take(1),
      map((response) => {
        return {
          content: response.content ?? [],
          totalRecords: response.page?.totalElements ?? 0,
        };
      }),
    );
  }

  createStele(stele: Stele): Observable<Stele> {
    return this.steleApiClient.createStele(this.mapSteleToResource(stele)).pipe(
      take(1),
      map((dto) => dto),
    );
  }

  updateStele(stele: Stele): Observable<Stele> {
    return this.steleApiClient.updateStele(stele.id, this.mapSteleToResource(stele)).pipe(
      take(1),
      map((dto) => dto),
    );
  }

  deleteStele(steleId: string): Observable<void> {
    return this.steleApiClient.deleteStele(steleId).pipe(take(1));
  }

  private mapSteleToResource(stele: Stele): CreateSteleRequest {
    return {
      geolocation: stele.geolocation,
      steleConfigurationId: stele.steleConfigurationId,
      name: stele.name,
    };
  }
}
