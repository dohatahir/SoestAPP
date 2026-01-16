import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapDeeplinkService {
  private readonly deepLinkData$ = new BehaviorSubject<SpecialModeDeepLink | null>(null);

  setSpecialModeDeepLink(data: SpecialModeDeepLink) {
    this.deepLinkData$.next(data);
  }

  getSpecialModeDeepLink(): Observable<SpecialModeDeepLink | null> {
    return this.deepLinkData$.asObservable();
  }
}

export interface SpecialModeDeepLink {
  poiId: string;
  categoryId: string;
  categoryName: string;
  selectedCategoryIds: string[];
}
