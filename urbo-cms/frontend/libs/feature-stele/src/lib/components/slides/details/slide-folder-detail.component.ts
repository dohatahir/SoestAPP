import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UIModule } from '@sw-code/urbo-cms-ui';
import {
  CreateSlideRequest,
  SlideFolderResponse,
  SlideResponse,
  SlidesBatchRequest,
} from '@sw-code/urbo-cms-stele-api';
import { catchError, forkJoin, map, of, take, tap } from 'rxjs';
import { SteleAdapter } from '../../../stele.adapter';

@Component({
  selector: 'lib-slide-folder-detail',
  standalone: true,
  imports: [UIModule],
  templateUrl: './slide-folder-detail.component.html',
})
export class SlideFolderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adapter = inject(SteleAdapter);

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  folderId = '';
  folder: SlideFolderResponse | null = null;

  slides: SlideResponse[] = [];
  total = 0;

  rows = 1000;
  page = 0;

  pendingSlides: CreateSlideRequest[] = [];
  pendingDialogVisible = false;

  ngOnInit(): void {
    this.folderId = this.route.snapshot.params['id'];
    this.loadFolder();
    this.loadSlides();
  }

  private loadFolder(): void {
    this.adapter
      .getSlideFolder(this.folderId)
      .pipe(take(1))
      .subscribe({ next: (f) => (this.folder = f) });
  }

  loadSlides(): void {
    this.adapter
      .listSlides(this.folderId, 0, this.rows)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.slides = [...res.content].sort((a, b) => a.sortIndex - b.sortIndex);
          this.total = res.totalRecords;
          this.slides = this.slides.map((s, i) => ({ ...s, sortIndex: i }));
        },
      });
  }

  pickFiles(): void {
    this.fileInput?.nativeElement?.click();
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    const uploads$ = files.map((file) =>
      this.adapter.uploadFile(file).pipe(
        map((res) => ({ file, url: res.url }) as const),
        catchError(() => of(null)),
      ),
    );

    forkJoin(uploads$)
      .pipe(
        take(1),
        map(
          (results): Array<{ file: File; url: string }> =>
            results.filter(Boolean) as Array<{ readonly file: File; readonly url: string }>,
        ),
        tap(() => this.resetPicker()),
      )
      .subscribe((successful) => {
        if (successful.length === 0) return;

        const toStage = successful.map<CreateSlideRequest>(({ file, url }) => ({
          url,
          mediaType: file.type,
          mediaFilename: file.name,
        }));

        this.pendingSlides = [...this.pendingSlides, ...toStage];
        this.pendingDialogVisible = true;
      });
  }

  removePending(index: number): void {
    this.pendingSlides = this.pendingSlides.filter((_, i) => i !== index);
  }

  discardPending(): void {
    this.pendingSlides = [];
    this.pendingDialogVisible = false;
  }

  confirmAddSlides(): void {
    if (this.pendingSlides.length === 0) return;

    const body: SlidesBatchRequest = { slides: this.pendingSlides };
    this.adapter
      .addSlidesBatch(this.folderId, body)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.pendingSlides = [];
          this.pendingDialogVisible = false;
          this.loadSlides();
        },
      });
  }

  deleteSlide(slide: SlideResponse): void {
    this.adapter
      .deleteSlide(this.folderId, slide.id)
      .pipe(take(1))
      .subscribe({ next: () => this.loadSlides() });
  }

  moveSlide(index: number, direction: 'up' | 'down'): void {
    if (direction === 'up' && index > 0) {
      [this.slides[index - 1], this.slides[index]] = [this.slides[index], this.slides[index - 1]];
      this.persistOrder();
    } else if (direction === 'down' && index < this.slides.length - 1) {
      [this.slides[index + 1], this.slides[index]] = [this.slides[index], this.slides[index + 1]];
      this.persistOrder();
    }
  }

  private persistOrder(): void {
    const slideIds = this.slides.map((s, i) => {
      s.sortIndex = i;
      return s.id;
    });

    this.adapter
      .reorderSlides(this.folderId, slideIds)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.loadSlides();
        },
      });
  }

  private resetPicker(): void {
    if (this.fileInput?.nativeElement) this.fileInput.nativeElement.value = '';
  }
}
