import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Permission } from '@sw-code/urbo-cms-core';
import { AdminAdapter } from '../../admin.adapter';
import { DeadLetterTask } from '../../model/dead-letter-task.model';
import { TableColumn } from '@sw-code/urbo-cms-ui';
import { sendTelemetry } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-admin-dead-letter-queue',
  template: `
    <urbo-cms-ui-table
      [data]="dataSource"
      [columns]="cols"
      [rows]="rows"
      [totalRecords]="totalRecords"
      [paginator]="true"
      [lazy]="false"
      (pageChange)="onPageChange($event)"
      (view)="showTaskDetails($event)"
      [viewPermission]="Permission.Administration"></urbo-cms-ui-table>
  `,
  standalone: false,
})
export class DeadLetterTasksComponent implements OnInit {
  cols: Array<TableColumn<DeadLetterTask>> = [
    { header: 'ID', field: 'id' },
    { header: 'Payload', field: 'payload' },
    { header: 'Erstellungsdatum', field: 'createdAt' },
  ];
  protected readonly Permission = Permission;
  dataSource: DeadLetterTask[] = [];
  totalRecords = 0;
  rows = 10;
  currentPage = 0;
  private readonly router = inject(Router);
  private readonly adminAdapter = inject(AdminAdapter);

  ngOnInit() {
    // #region agent log
    sendTelemetry({location:'dead-letter-tasks.component.ts:38',message:'Component initialized',data:{componentName:'DeadLetterTasksComponent'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'});
    // #endregion
    this.loadData();
  }

  async showTaskDetails(clickedRowData: DeadLetterTask) {
    await this.router.navigate(['admin/dead-letter', clickedRowData['id']]);
  }

  loadData() {
    // #region agent log
    sendTelemetry({location:'dead-letter-tasks.component.ts:46',message:'loadData called - fetching dead letter tasks',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
    // #endregion
    this.adminAdapter.fetchDeadLetterTasks().subscribe({
      next: (data) => {
        // #region agent log
        sendTelemetry({location:'dead-letter-tasks.component.ts:50',message:'fetchDeadLetterTasks success',data:{taskCount:data.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
        this.dataSource = data;
        this.totalRecords = data.length;
      },
      error: (error: any) => {
        // #region agent log
        sendTelemetry({location:'dead-letter-tasks.component.ts:56',message:'fetchDeadLetterTasks error',data:{status:error?.status,statusText:error?.statusText,url:error?.url,errorMessage:error?.message,errorBody:typeof error?.error === 'string' ? error.error.substring(0,500) : error?.error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D,E'});
        // #endregion
      }
    });
  }

  onPageChange(event: { first: number; rows: number }) {
    this.currentPage = event.first;
    this.rows = event.rows;
    this.loadData();
  }
}
