import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FunfairCategoryService {
  private readonly filterEnabledSubject = new BehaviorSubject<boolean>(true);

  get filterEnabled$(): Observable<boolean> {
    return this.filterEnabledSubject.asObservable();
  }

  setFilterEnabled(enabled: boolean): void {
    this.filterEnabledSubject.next(enabled);
  }

  disableFiltering(): void {
    this.setFilterEnabled(false);
  }

  enableFiltering(): void {
    this.setFilterEnabled(true);
  }
}
