import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { SlideFolderResponse } from '@sw-code/urbo-cms-stele-api';
import { SteleConfiguration } from '../../../../../models/stele.model';

@Component({
  selector: 'lib-stele-screensaver-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule, ButtonModule],
  templateUrl: './stele-screensaver-tab.component.html',
})
export class SteleScreensaverTabComponent {
  @Input() config!: SteleConfiguration;
  @Input() submitted = false;
  @Input() availableFolders: SlideFolderResponse[] = [];
  @Output() folderPickerRequested = new EventEmitter<void>();
  @Output() selectionFolderIdChange = new EventEmitter<{ index: number; folderId: string }>();
  @Output() selectionTakeCountChange = new EventEmitter<{ index: number; takeCount: number }>();
  @Output() selectionMoveUp = new EventEmitter<number>();
  @Output() selectionMoveDown = new EventEmitter<number>();
  @Output() selectionRemove = new EventEmitter<number>();
  @ViewChild('slideDurationInput') slideDurationInput?: NgModel;

  hasErrors(): boolean {
    const ctrl = this.slideDurationInput;
    const slideInvalid =
      !!ctrl && !!(ctrl.invalid && (ctrl.dirty || ctrl.touched || this.submitted));

    const noSelections =
      !this.config.screensaver.selections || this.config.screensaver.selections.length === 0;

    return slideInvalid || noSelections;
  }

  onFolderIdChange(index: number, folderId: string): void {
    this.selectionFolderIdChange.emit({ index, folderId });
  }

  onTakeCountChange(index: number, value: number | null): void {
    const parsed = Number(value);
    this.selectionTakeCountChange.emit({ index, takeCount: parsed });
  }

  onMoveUp(index: number): void {
    this.selectionMoveUp.emit(index);
  }

  onMoveDown(index: number): void {
    this.selectionMoveDown.emit(index);
  }

  onRemove(index: number): void {
    this.selectionRemove.emit(index);
  }

  onOpenFolderPicker(): void {
    this.folderPickerRequested.emit();
  }
}
