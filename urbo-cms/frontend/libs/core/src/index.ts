import { InjectionToken } from '@angular/core';

export { DynamicAuthorizationGuard } from './lib/guards/dynamic-authorization/dynamic-authorization.guard';

export { CurrentSort } from './lib/interfaces/current-sort.interface';
export { FeatureModule } from './lib/interfaces/feature-module.interface';

export { AbstractMapper } from './lib/mappers/base/abstract-mapper';
export { SourceCategoryMapper } from './lib/mappers/source-category-mapper';

export { I18nString } from './lib/models/i18n-string.model';
export * from './lib/models/image.model';
export * from './lib/models/permission.model';
export { MenuChangeEvent } from './lib/models/menu-change-event';

export { ImagePipe } from './lib/pipes/image.pipe';
export { ImagePathPipe } from './lib/pipes/image-path.pipe';
export { PrettyJsonPipe } from './lib/pipes/pretty-json.pipe';
export * from './lib/util/day-time/day-time-util';
export { sendTelemetry } from './lib/utils/telemetry.util';

export { UserAccessService } from './lib/services/auth/user-access.service';
export { KeycloakAuthService } from './lib/services/auth/keycloak-auth.service';
export { MenuService } from './lib/services/menu/menu.service';
export { ModuleRegistryService } from './lib/services/module-registry/module-registry.service';
export { LayoutService } from './lib/services/app.layout.service';
export { KeycloakInitializationService } from './lib/services/keycloak/keycloak-initialization.service';
export * from './lib/models/menu.model';
export * from './lib/models/source-category.model';
export * from './lib/models/grouped-source-category.model';
export * from './lib/models/time-boundary.model';

export { HttpInterceptorService } from './lib/services/http-interceptor.service';
export { LoadingService } from './lib/services/loading.service';

export { CoreModule } from './lib/core.module';
export { CoreTestModule } from './lib/test/core-test.module';
export { CoreAdapter } from './lib/core.adapter';
export * from './lib/core-module.config';

export const MAP_STYLE_URL = new InjectionToken<string>('MapStyleUrl');
export const MAP_ZOOM = new InjectionToken<number>('MapZoom');
