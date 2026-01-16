import { ModuleWithProviders, NgModule, Type, inject } from '@angular/core';
import { KeycloakAuthService } from './services/auth/keycloak-auth.service';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  createInterceptorCondition,
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
  IncludeBearerTokenCondition,
  includeBearerTokenInterceptor,
  provideKeycloak,
} from 'keycloak-angular';
import { ToastModule } from 'primeng/toast';
import { DragDropModule } from 'primeng/dragdrop';
import { SkeletonModule } from 'primeng/skeleton';
import { LoadingService } from './services/loading.service';
import { ModuleRegistryService } from './services/module-registry/module-registry.service';
import { MenuService } from './services/menu/menu.service';
import { MessageService } from 'primeng/api';
import { HttpInterceptorService } from './services/http-interceptor.service';
import { UserAccessService } from './services/auth/user-access.service';
import { CORE_MODULE_CONFIG, CoreModuleConfig } from './core-module.config';
import { ImagePipe } from './pipes/image.pipe';
import { ImagePathPipe } from './pipes/image-path.pipe';
import { PrettyJsonPipe } from './pipes/pretty-json.pipe';
import { sendTelemetry } from './utils/telemetry.util';

const MODULES: Type<unknown>[] = [ToastModule, DragDropModule, SkeletonModule];

const SERVICES = [
  KeycloakAuthService,
  LoadingService,
  ModuleRegistryService,
  MenuService,
  MessageService,
  { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptorService, multi: true },
  UserAccessService,
];

const PIPES = [ImagePipe, ImagePathPipe, PrettyJsonPipe];

const localhostCondition = createInterceptorCondition<IncludeBearerTokenCondition>({
  urlPattern:
    /^(?!(?:https:\/\/search-urbo\.swcode\.io(?:\/.*)?|http:\/\/localhost:7700(?:\/.*)?)).*$/,
});

@NgModule({
  imports: [...MODULES],
  declarations: [...PIPES],
  exports: [...MODULES, ...PIPES],
})
export class CoreModule {
  static forRoot(config: CoreModuleConfig): ModuleWithProviders<CoreModule> {
    // #region agent log
    sendTelemetry({
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A,B,C,D,E',
      location: 'core.module.ts:55',
      message: 'Keycloak config values',
      data: {
        keycloakUrl: config.keycloakUrl,
        keycloakRealm: config.keycloakRealm,
        keycloakClientId: config.keycloakClientId,
        windowOrigin: window.location.origin,
        silentCheckSsoRedirectUri: window.location.origin + '/core/assets/silent-check-sso.html',
      },
      timestamp: Date.now(),
    });
    // #endregion
    return {
      ngModule: CoreModule,
      providers: [
        { provide: CORE_MODULE_CONFIG, useValue: config },
        provideKeycloak({
          config: {
            url: config.keycloakUrl,
            realm: config.keycloakRealm,
            clientId: config.keycloakClientId,
          },
          initOptions: {
            onLoad: 'login-required',
            checkLoginIframe: false,
            enableLogging: false,
            pkceMethod: 'S256',
          },
          providers: [
            {
              provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
              useValue: [localhostCondition],
            },
          ],
        }),
        ...SERVICES,
        provideHttpClient(
          withInterceptors([includeBearerTokenInterceptor]),
          withInterceptorsFromDi(),
        ),
      ],
    };
  }

  constructor() {
    const parentModule = inject(CoreModule, { optional: true, skipSelf: true });

    if (parentModule) {
      throw new Error(
        'CoreModule has already been loaded. You should only import Core modules in the AppModule only.',
      );
    }
  }
}
