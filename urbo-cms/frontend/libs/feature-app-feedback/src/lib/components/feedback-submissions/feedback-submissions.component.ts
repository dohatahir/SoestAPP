import { Component, inject, OnInit } from '@angular/core';
import { FeedbackSubmission } from '../../models/feedback-submission.model';
import { CurrentSort, Permission } from '@sw-code/urbo-cms-core';
import { Router } from '@angular/router';
import { AppFeedbackAdapter } from '../../app-feedback.adapter';
import { SortService, TableColumn } from '@sw-code/urbo-cms-ui';

@Component({
  selector: 'urbo-cms-app-feedback-submissions',
  templateUrl: './feedback-submissions.component.html',
  standalone: false,
})
export class FeedbackSubmissionsComponent implements OnInit {
  baseCols: Array<TableColumn<FeedbackSubmission>> = [
    { header: 'Eingereicht am', field: 'submissionTime', type: 'datetime' },
    { header: 'ID', field: 'id' },
  ];
  feedbackSubmissions!: FeedbackSubmission[];
  totalRecords!: number;
  rows = 10;
  protected readonly Permission = Permission;
  private currentSort: CurrentSort = { field: '', order: 'asc' };
  private readonly SORTABLE_FIELDS = ['submissionTime', 'id'] as const;
  private readonly appFeedbackAdapter = inject(AppFeedbackAdapter);
  private readonly router = inject(Router);
  private readonly sortService = inject(SortService);

  ngOnInit() {
    this.loadData(0, this.rows);
  }

  get cols() {
    return this.sortService.getColumns(this.baseCols, this.SORTABLE_FIELDS);
  }

  loadData(page: number, rows: number, sortField?: string, sortOrder?: string) {
    this.appFeedbackAdapter
      .getFeedbackSubmissions(page, rows, sortField, sortOrder)
      .subscribe((data: { content: FeedbackSubmission[]; totalRecords: number }) => {
        this.feedbackSubmissions = data.content;
        this.totalRecords = data.totalRecords;
      });
  }

  onPage(event: { first: number; rows: number }) {
    const page = event.first / event.rows;
    this.loadData(page, event.rows, this.currentSort.field, this.currentSort.order);
  }

  showSubmissionDetails(clickedRowData: FeedbackSubmission) {
    void this.router.navigate(['/app-feedback', 'feedback-submissions', clickedRowData.id]);
  }

  onSort(sortEvent: CurrentSort) {
    this.currentSort = this.sortService.handleSort(sortEvent);
    this.loadData(0, this.rows, this.currentSort.field, this.currentSort.order);
  }
}
