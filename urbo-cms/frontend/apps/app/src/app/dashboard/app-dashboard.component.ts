import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ModuleRegistryService } from '@sw-code/urbo-cms-core';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'urbo-cms-app-dashboard',
  templateUrl: './app-dashboard.component.html',
  styleUrls: ['./app-dashboard.component.scss'],
  standalone: false,
})
export class AppDashboardComponent implements OnInit, OnDestroy {
  private readonly moduleRegistryService: ModuleRegistryService = inject(ModuleRegistryService);
  private readonly router: Router = inject(Router);
  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private readonly maxRetries = 10;
  private feedbackRetrySubscription?: Subscription;
  private retryCount = 0;

  dashboardData: { moduleName: string; entityCount: number }[] = [];
  latestBugReports: { route: string; answer: string; createdAt: string }[] = [];

  ngOnInit() {
    this.loadDashboardData();
    this.loadLatestFeedbackWithRetry();
  }

  ngOnDestroy() {
    if (this.feedbackRetrySubscription) {
      this.feedbackRetrySubscription.unsubscribe();
    }
  }

  loadDashboardData() {
    this.dashboardData = this.moduleRegistryService.getEntityCounts();
  }

  loadLatestFeedbackWithRetry() {
    this.loadLatestFeedback();

    this.feedbackRetrySubscription = interval(2000).subscribe(() => {
      if (this.latestBugReports.length === 0 && this.retryCount < this.maxRetries) {
        this.retryCount++;
        this.loadLatestFeedback();
      } else if (this.retryCount >= this.maxRetries || this.latestBugReports.length > 0) {
        if (this.feedbackRetrySubscription) {
          this.feedbackRetrySubscription.unsubscribe();
          this.feedbackRetrySubscription = undefined;
        }
      }
    });
  }

  loadLatestFeedback() {
    this.moduleRegistryService.getFeedbackData().subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.latestBugReports = data;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Failed to load latest feedback', error);
        this.latestBugReports = [];
        this.cdr.detectChanges();
      },
    });
  }

  navigateToModule(moduleName: string) {
    const routePath = this.moduleRegistryService.getModuleRoute(moduleName);
    if (routePath) {
      void this.router.navigate([routePath]);
    }
  }
}
