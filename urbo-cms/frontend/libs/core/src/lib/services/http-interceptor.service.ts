import { Injectable, inject } from '@angular/core';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { LoadingService } from './loading.service';
import { sendTelemetry } from '../utils/telemetry.util';

@Injectable()
export class HttpInterceptorService implements HttpInterceptor {
  private readonly messageService = inject(MessageService);
  private readonly loadingService = inject(LoadingService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const LOADING_DELAY_MS = 200;
    let loadingShown = false;
    const showLoading = setTimeout(() => {
      this.loadingService.startLoading();
      loadingShown = true;
    }, LOADING_DELAY_MS);

    // #region agent log
    sendTelemetry({
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A,B,C,D,E',
      location: 'http-interceptor.service.ts:27',
      message: 'HTTP request',
      data: {
        method: req.method,
        url: req.url,
        hasBody: !!req.body,
      },
      timestamp: Date.now(),
    });
    // #endregion
    return next.handle(req).pipe(
      tap((event: HttpEvent<unknown>) => {
        if (event instanceof HttpResponse && this.shouldShowSuccess(req)) {
          // #region agent log
          sendTelemetry({
            sessionId: 'debug-session',
            runId: 'run1',
            hypothesisId: 'A,B,C,D,E',
            location: 'http-interceptor.service.ts:50',
            message: 'HTTP success',
            data: {
              method: req.method,
              url: req.url,
              status: event.status,
            },
            timestamp: Date.now(),
          });
          // #endregion
          this.handleSuccess(req.method);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        clearTimeout(showLoading);
        if (loadingShown) {
          this.loadingService.stopLoading();
        }
        // #region agent log
        const headerObj: Record<string, string> = {};
        if (error.headers) {
          error.headers.keys().forEach((key) => {
            headerObj[key] = error.headers.get(key) || '';
          });
        }
        sendTelemetry({
          sessionId: 'debug-session',
          runId: 'run1',
          hypothesisId: 'A,B,C,D,E',
          location: 'http-interceptor.service.ts:33',
          message: 'HTTP error',
          data: {
            method: req.method,
            status: error.status,
            statusText: error.statusText,
            url: error.url || req.url,
            error: typeof error.error === 'string' ? error.error.substring(0, 500) : error.error,
            headers: headerObj,
          },
          timestamp: Date.now(),
        });
        // #endregion
        this.handleError(error);
        return throwError(() => error);
      }),
      finalize(() => {
        clearTimeout(showLoading);
        if (loadingShown) {
          this.loadingService.stopLoading();
        }
      }),
    );
  }

  private shouldShowSuccess(req: HttpRequest<unknown>): boolean {
    const isNonGetRequest = req.method !== 'GET';
    const isNotSearchEndpoint = !req.url.includes('/search');

    return isNonGetRequest && isNotSearchEndpoint;
  }

  private handleSuccess(method: string) {
    let successMsg = 'Erfolgreich';
    switch (method) {
      case 'POST':
        successMsg = 'Erfolgreich erstellt';
        break;
      case 'PUT':
      case 'PATCH':
        successMsg = 'Erfolgreich aktualisiert';
        break;
      case 'DELETE':
        successMsg = 'Erfolgreich gelöscht';
        break;
    }
    this.messageService.add({
      severity: 'success',
      summary: successMsg,
    });
  }

  private handleError(error: HttpErrorResponse) {
    let userFriendlyMsg: string;

    if (error.error instanceof ErrorEvent) {
      userFriendlyMsg = `Ein Fehler ist aufgetreten: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 0:
          userFriendlyMsg =
            'Keine Verbindung zum Server. Bitte überprüfen Sie Ihre Internetverbindung.';
          break;
        case 400:
          userFriendlyMsg = 'Ungültige Anfrage. Bitte überprüfen Sie Ihre Eingaben.';
          break;
        case 401:
          userFriendlyMsg = 'Nicht autorisiert. Bitte melden Sie sich erneut an.';
          break;
        case 403:
          userFriendlyMsg = 'Zugriff verweigert. Sie haben keine Berechtigung für diese Aktion.';
          break;
        case 404:
          userFriendlyMsg = 'Die angeforderte Ressource wurde nicht gefunden.';
          break;
        case 500:
          userFriendlyMsg = 'Interner Serverfehler. Bitte versuchen Sie es später erneut.';
          break;
        case 503:
          userFriendlyMsg = 'Dienst derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.';
          break;
        default:
          userFriendlyMsg = `Ein Fehler ist aufgetreten (Statuscode: ${error.status}).`;
          break;
      }
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Fehler',
      detail: userFriendlyMsg,
    });
  }
}
