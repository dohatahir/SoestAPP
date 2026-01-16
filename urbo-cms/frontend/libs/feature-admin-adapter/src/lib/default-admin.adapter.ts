import { inject, Injectable } from '@angular/core';
import { AdminAdapter, DeadLetterTask, Role, User } from '@sw-code/urbo-cms-feature-admin';
import { Observable, take, catchError } from 'rxjs';
import { Permission } from '@sw-code/urbo-cms-core';
import { RoleApiClient, UserApiClient } from '@sw-code/urbo-cms-auth-api';
import { DeadLetterApiClient } from '@sw-code/urbo-cms-queue-api';
import { SearchIndexApiClient, SearchReindexNamesResponseDto } from '@sw-code/urbo-cms-backend-api';
import { sendTelemetry } from '@sw-code/urbo-cms-core';
import { throwError } from 'rxjs';

@Injectable()
export class DefaultAdminAdapter implements AdminAdapter {
  private readonly roleApiClient = inject(RoleApiClient);
  private readonly deadLetterApiClient = inject(DeadLetterApiClient);
  private readonly userApiClient = inject(UserApiClient);
  private readonly searchIndexApiClient = inject(SearchIndexApiClient);

  getPermissions(): Observable<string[]> {
    return this.roleApiClient.v1PermissionsGet().pipe(take(1));
  }

  getRoles(): Observable<Role[]> {
    return this.roleApiClient.getRoles().pipe(take(1));
  }

  deleteRole(id: string): Observable<void> {
    return this.roleApiClient.deleteRole(id).pipe(take(1));
  }

  updateRole(role: Role): Observable<Role> {
    return this.roleApiClient
      .updateRole(role.id, {
        name: role.name,
        permissions: role.permissions,
      })
      .pipe(take(1));
  }

  deleteDeadLetterTask(id: string): Observable<void> {
    return this.deadLetterApiClient.deleteDeadLetterTask(id).pipe(take(1));
  }

  fetchDeadLetterTasks(): Observable<DeadLetterTask[]> {
    // #region agent log
    sendTelemetry({location:'default-admin.adapter.ts:41',message:'fetchDeadLetterTasks called',data:{endpoint:'/v1/dead-letter-tasks'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
    // #endregion
    return this.deadLetterApiClient.getDeadLetterTasks().pipe(
      take(1),
      catchError((error) => {
        // #region agent log
        sendTelemetry({location:'default-admin.adapter.ts:45',message:'fetchDeadLetterTasks API error',data:{status:error?.status,statusText:error?.statusText,url:error?.url,errorMessage:error?.message,errorBody:typeof error?.error === 'string' ? error.error.substring(0,500) : error?.error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
        return throwError(() => error);
      })
    );
  }

  requeueDeadLetterTask(id: string): Observable<DeadLetterTask> {
    return this.deadLetterApiClient.requeueDeadLetterTask(id).pipe(take(1));
  }

  fetchDeadLetterTask(id: string): Observable<DeadLetterTask> {
    return this.deadLetterApiClient.fetchDeadLetterTask(id).pipe(take(1));
  }

  deleteUser(id: string): Observable<User> {
    return this.userApiClient.v1UsersIdDelete(id).pipe(take(1));
  }

  getUsers(): Observable<User[]> {
    return this.userApiClient.v1UsersGet().pipe(take(1));
  }

  updateUser(id: string, user: User): Observable<User> {
    return this.userApiClient.v1UsersIdPut(id, user).pipe(take(1));
  }

  sendPasswordResetEmail(id: string): Observable<void> {
    return this.userApiClient.sendPasswordResetEmail(id).pipe(take(1));
  }

  createUser(user: User): Observable<User> {
    return this.userApiClient.v1UsersPost(user).pipe(take(1));
  }

  createRole(role: { name: string; permissions: Array<Permission> }): Observable<Role> {
    return this.roleApiClient.createRole(role).pipe(take(1));
  }

  getSeachIndexNames(): Observable<SearchReindexNamesResponseDto> {
    // #region agent log
    sendTelemetry({location:'default-admin.adapter.ts:77',message:'getSeachIndexNames called',data:{endpoint:'/v1/search-index'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
    // #endregion
    return this.searchIndexApiClient.getSearchIndexNames().pipe(
      take(1),
      catchError((error) => {
        // #region agent log
        sendTelemetry({location:'default-admin.adapter.ts:81',message:'getSeachIndexNames API error',data:{status:error?.status,statusText:error?.statusText,url:error?.url,errorMessage:error?.message,errorBody:typeof error?.error === 'string' ? error.error.substring(0,500) : error?.error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
        return throwError(() => error);
      })
    );
  }

  updateSearchIndexByNames(names: string[]): Observable<void> {
    return this.searchIndexApiClient.updateSearchIndex({ entityNames: names });
  }
}
