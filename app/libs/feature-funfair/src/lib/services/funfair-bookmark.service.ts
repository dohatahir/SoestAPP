import { inject, Injectable } from '@angular/core';
import { Feature, Geometry } from 'geojson';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from '@sw-code/urbo-core';
import { Properties } from '../models/feature.model';
import { FUNFAIR_CONFIG, FunfairConfig } from '../funfair-tokens';

const FUNFAIR_BOOKMARKED_KEY = 'funfair_bookmarked';
const FUNFAIR_BOOKMARK_VERSION_KEY = 'funfair_bookmark_version';

@Injectable({ providedIn: 'root' })
export class FunfairBookmarkService {
  private readonly storageService = inject(StorageService);
  private readonly bookmarkedPOIsSubject = new BehaviorSubject<Feature<Geometry, Properties>[]>([]);
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  constructor() {
    this.initializeAsync();
  }

  private initializeAsync(): void {
    void this.initBookmarks();
  }

  getBookmarkedPOIs$(): Observable<Feature<Geometry, Properties>[]> {
    return this.bookmarkedPOIsSubject.asObservable();
  }

  getBookmarkedPOIs(): Feature<Geometry, Properties>[] {
    return this.bookmarkedPOIsSubject.getValue();
  }

  async isPOIBookmarked(id: string): Promise<boolean> {
    const bookmarks = this.getBookmarkedPOIs();
    return bookmarks.some((bookmark) => bookmark.properties['id'].toString() === id);
  }

  async addBookmark(feature: Feature<Geometry, Properties>): Promise<void> {
    const bookmarks = this.getBookmarkedPOIs();
    if (!bookmarks.some((bookmark) => bookmark.properties['id'] === feature.properties['id'])) {
      const updatedBookmarks = [...bookmarks, feature];
      this.bookmarkedPOIsSubject.next(updatedBookmarks);
      await this.storageService.set(FUNFAIR_BOOKMARKED_KEY, JSON.stringify(updatedBookmarks));
    }
  }

  async removeBookmark(id: string): Promise<void> {
    const bookmarks = this.getBookmarkedPOIs();
    const updatedBookmarks = bookmarks.filter(
      (bookmark) => bookmark.properties['id'].toString() !== id,
    );
    this.bookmarkedPOIsSubject.next(updatedBookmarks);
    await this.storageService.set(FUNFAIR_BOOKMARKED_KEY, JSON.stringify(updatedBookmarks));
  }

  private async loadInitialBookmarks() {
    const bookmarksJson = await this.storageService.getString(FUNFAIR_BOOKMARKED_KEY);
    const bookmarks = bookmarksJson ? JSON.parse(bookmarksJson) : [];
    this.bookmarkedPOIsSubject.next(bookmarks);
  }

  private async initBookmarks() {
    if (await this.isBookmarkVersionUndefinedOrIncreased()) {
      await this.resetBookmarks();
      await this.setTargetBookmarkVersion();
    }

    this.loadInitialBookmarks().catch((error) => {
      console.error('Error loading Funfair bookmarks:', error);
    });
  }

  private async getBookmarkVersion(): Promise<number | undefined> {
    const version = await this.storageService.getString(FUNFAIR_BOOKMARK_VERSION_KEY);
    return version ? Number(version) : undefined;
  }

  private async setTargetBookmarkVersion(): Promise<void> {
    await this.storageService.set(FUNFAIR_BOOKMARK_VERSION_KEY, this.funfairConfig.bookmarkVersion);
  }

  private async isBookmarkVersionUndefinedOrIncreased(): Promise<boolean> {
    const userVersion = await this.getBookmarkVersion();
    const targetBookmarkVersion = this.funfairConfig.bookmarkVersion;
    return userVersion === undefined || targetBookmarkVersion > userVersion;
  }

  private async resetBookmarks() {
    await this.storageService.set(FUNFAIR_BOOKMARKED_KEY, JSON.stringify([]));
  }
}
