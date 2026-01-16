import { BehaviorSubject } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { CoreAdapter } from '../../core.adapter';

@Injectable({ providedIn: 'root' })
export class UserAccessService {
  private readonly coreAdapter = inject(CoreAdapter);

  private readonly permissionsSubject = new BehaviorSubject<string[]>([]);
  private readonly isInitializedSubject = new BehaviorSubject<boolean>(false);
  public isInitialized$ = this.isInitializedSubject.asObservable();
  public permissions$ = this.permissionsSubject.asObservable();

  public async initialize(): Promise<void> {
    if (!this.isInitializedSubject.value) {
      try {
        await this.fetchAndCacheUserRolesPermissions();
        this.isInitializedSubject.next(true);
      } catch (error) {
        console.error('Failed to initialize UserAccessService:', error);
      }
    }
  }

  public hasPermission(permission: string): boolean {
    return this.permissionsSubject.value.includes(permission);
  }

  public hasAccess(requiredPermissions: string[] = []): boolean {
    return (
      requiredPermissions.length === 0 ||
      requiredPermissions.some((permission) => this.hasPermission(permission))
    );
  }

  private async fetchAndCacheUserRolesPermissions(): Promise<void> {
    try {
      this.permissionsSubject.next(await this.coreAdapter.fetchCurrentUserPermissions());
    } catch (error) {
      console.error('Failed to fetch user roles and permissions:', error);
      throw error;
    }
  }

  public clearCache(): void {
    this.permissionsSubject.next([]);
    this.isInitializedSubject.next(false);
  }
}
