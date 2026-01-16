import {
  DestroyRef,
  Directive,
  Input,
  OnInit,
  TemplateRef,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Permission, UserAccessService } from '@sw-code/urbo-cms-core';

@Directive({
  selector: '[urboCmsUiHasPermission]',
  standalone: false,
})
export class HasPermissionDirective implements OnInit {
  private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly userAccessService = inject(UserAccessService);
  private readonly destroyRef = inject(DestroyRef);

  @Input('urboCmsUiHasPermission') permission?: Permission;

  private hasView = false;

  ngOnInit(): void {
    this.userAccessService.permissions$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.updateView();
    });
  }

  private updateView(): void {
    const isAdmin = this.userAccessService.hasAccess([Permission.Administration]);
    if (isAdmin || !this.permission || this.userAccessService.hasPermission(this.permission)) {
      if (!this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      }
    } else if (this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
