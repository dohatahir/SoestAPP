import {
  DestroyRef,
  Directive,
  inject,
  OnInit,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { DeviceService, GeolocationService, SimplifiedPermissionState } from '@sw-code/urbo-core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[libShowGeolocationRequest]',
  standalone: true,
})
export class ShowGeolocationRequestDirective implements OnInit {
  private readonly geolocationService = inject(GeolocationService);
  private readonly templateRef = inject(TemplateRef<HTMLElement>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.shouldShowPermissionRequest();
  }

  private shouldShowPermissionRequest(): void {
    this.geolocationService.permissionState$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => this.resolvePermissionRequestVisibility(state));
  }

  private resolvePermissionRequestVisibility(state: SimplifiedPermissionState): void {
    const isGranted: boolean = state === SimplifiedPermissionState.granted;
    const shouldShow = DeviceService.isNativePlatform() && !isGranted;

    if (shouldShow) {
      if (this.viewContainer.length === 0) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    } else {
      this.viewContainer.clear();
    }
  }
}
