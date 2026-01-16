import { Component, OnInit, ViewChild, inject, DestroyRef } from '@angular/core';
import { catchError, finalize, map, take, tap, throwError } from 'rxjs';
import { PoiCategory, PoiGroupCategory } from '../../../models/poi-categories.model';
import { UngroupedCategoriesComponent } from './sub-components/ungrouped-categories/ungrouped-categories.component';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PoiAdapter } from '../../../poi.adapter';
import { Permission } from '@sw-code/urbo-cms-core';
import { POI_MODULE_CONFIG, PoiModuleConfig } from '../../../poi-module.config';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NewCategoryGroupComponent } from './sub-components/new-category-group/new-category-group.component';

@Component({
  selector: 'urbo-cms-pois-category-groups',
  templateUrl: './category-groups.component.html',
  styleUrls: ['./category-groups.component.scss'],
  standalone: false,
})
export class CategoryGroupsComponent implements OnInit {
  private readonly poiCategoryService = inject(PoiAdapter);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly config = inject<PoiModuleConfig>(POI_MODULE_CONFIG);

  groupCategories: PoiGroupCategory[] = [];
  protected readonly Permission = Permission;
  categories: PoiCategory[] = [];
  groupedCategories: { [key: string]: PoiCategory[] } = {};
  groupCategoryToEdit: PoiGroupCategory | null = null;
  @ViewChild(NewCategoryGroupComponent)
  newCategoryGroupComponent?: NewCategoryGroupComponent;
  @ViewChild(UngroupedCategoriesComponent)
  ungroupedCategoriesComponent?: UngroupedCategoriesComponent;

  draggedCategory: PoiCategory | null = null;
  draggedGroupId: string | null = null;
  selectedFile: File | null = null;
  loading = false;

  ngOnInit(): void {
    this.loadContent();
  }

  onDrop(event: DragEvent, groupId: string) {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (data) {
      const category: PoiCategory = JSON.parse(data);
      this.updateCategoryGroup(category, groupId);
      if (this.draggedGroupId) {
        this.updateCategoryOrder(this.draggedGroupId);
      }
      if (groupId !== this.draggedGroupId) {
        this.updateCategoryOrder(groupId);
      }
    }
  }

  allowDrop(event: DragEvent) {
    event.preventDefault();
  }

  loadContent() {
    this.loadGroupCategories();
    this.loadCategories();
  }

  loadGroupCategories() {
    this.poiCategoryService
      .getCategoryGroups()
      .pipe(
        take(1),
        map((groupCategories: PoiGroupCategory[]) => this.sortPoiCategoryGroups(groupCategories)),
      )
      .subscribe((groupCategories: PoiGroupCategory[]) => {
        this.groupCategories = groupCategories;
        this.groupCategoriesByGroup();
      });
  }

  private sortPoiCategoryGroups(groupCategories: PoiGroupCategory[]): PoiGroupCategory[] {
    return groupCategories
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((poiCategoryGroup, index) => {
        poiCategoryGroup.sortOrder = index;
        return poiCategoryGroup;
      });
  }

  loadCategories() {
    this.poiCategoryService
      .getCategories()
      .pipe(take(1))
      .subscribe((categories: PoiCategory[]) => {
        this.categories = categories;
        this.groupCategoriesByGroup();
      });
  }

  groupCategoriesByGroup() {
    this.groupedCategories = this.groupCategories.reduce(
      (acc, group) => {
        if (group.id) {
          acc[group.id] = this.categories.filter(
            (category) => category.groupCategoryId === group.id,
          );
        }
        return acc;
      },
      {} as { [key: string]: PoiCategory[] },
    );

    this.groupedCategories['ungrouped'] = this.categories.filter(
      (category) => !category.groupCategoryId,
    );
  }

  moveGroupCategoryUp(event: Event, groupCategory: PoiGroupCategory) {
    event.stopPropagation();
    const index = this.groupCategories.indexOf(groupCategory);
    if (index > 0) {
      this.updateGroupCategoryOrder(index, index - 1);
    }
  }

  moveGroupCategoryDown(event: Event, groupCategory: PoiGroupCategory) {
    event.stopPropagation();
    const index = this.groupCategories.indexOf(groupCategory);
    if (index < this.groupCategories.length - 1) {
      this.updateGroupCategoryOrder(index, index + 1);
    }
  }

  private updateGroupCategoryOrder(oldIndex: number, newIndex: number) {
    const groupCategoryToMove = this.groupCategories[oldIndex];
    if (!groupCategoryToMove.id) {
      console.error('Invalid group category at the specified index.');
      return;
    }

    const newGroupCategories = [...this.groupCategories];
    newGroupCategories.splice(oldIndex, 1);
    newGroupCategories.splice(newIndex, 0, groupCategoryToMove);

    const updatedGroupOrder = newGroupCategories
      .map((groupCategory, index) => {
        if (!groupCategory.id) {
          console.error(`Group category at index ${index} is missing an ID.`);
          return null;
        }
        return {
          id: groupCategory.id,
          order: index,
        };
      })
      .filter((item): item is { id: string; order: number } => item !== null);

    this.poiCategoryService
      .updateCategoryGroupOrder(updatedGroupOrder)
      .pipe(take(1))
      .subscribe(() => {
        this.loadGroupCategories();
      });
  }

  confirmDeleteGroupCategory(event: Event, groupCategoryId: string) {
    event.stopPropagation();
    this.confirmationService.confirm({
      key: 'deleteGroupCategory',
      message: 'Bist du dir sicher, dass du diese Gruppen-Kategorie löschen möchtest?',
      header: 'Bestätigung',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Ja',
      rejectLabel: 'Abbrechen',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-default',
      accept: () => this.deleteGroupCategory(groupCategoryId),
    });
  }

  private deleteGroupCategory(groupCategoryId: string) {
    this.poiCategoryService
      .deleteCategoryGroup(groupCategoryId)
      .pipe(
        take(1),
        catchError((err) => {
          throw err;
        }),
      )
      .subscribe(() => {
        this.loadGroupCategories();
      });
  }

  isFirstGroupCategory(groupCategory: PoiGroupCategory): boolean {
    return this.groupCategories.indexOf(groupCategory) === 0;
  }

  isLastGroupCategory(groupCategory: PoiGroupCategory): boolean {
    return this.groupCategories.indexOf(groupCategory) === this.groupCategories.length - 1;
  }

  editGroupCategory(event: Event, groupCategory: PoiGroupCategory) {
    event.stopPropagation();
    this.groupCategoryToEdit = groupCategory;
    this.newCategoryGroupComponent?.showDialog();
  }

  private updateCategoryGroup(category: PoiCategory, groupId: string) {
    category.groupCategoryId = groupId;
    this.poiCategoryService
      .updateCategory(category)
      .pipe(
        take(1),
        catchError((err) => {
          throw err;
        }),
      )
      .subscribe(() => {
        this.ungroupedCategoriesComponent?.loadUngroupedCategories();
        this.loadCategories();
      });
  }

  updateCategoryGroupData(categoryGroup: PoiGroupCategory) {
    if (this.selectedFile) {
      this.loading = true;

      this.poiCategoryService
        .uploadFile(this.selectedFile)
        .pipe(
          tap((filename) => {
            categoryGroup.iconFilename = filename;
            this.updateCategoryGroupAttributes(categoryGroup);
          }),
          catchError((error) => {
            this.loading = false;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'File upload failed',
            });
            return throwError(() => error);
          }),
          finalize(() => {
            this.loading = false;
          }),
        )
        .subscribe();
    } else {
      this.updateCategoryGroupAttributes(categoryGroup);
    }
  }

  private updateCategoryGroupAttributes(categoryGroup: PoiGroupCategory) {
    this.poiCategoryService
      .updateCategoryGroup(categoryGroup)
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadGroupCategories();
      });
  }

  showDialogForNewGroupCategory() {
    this.groupCategoryToEdit = null;
    this.newCategoryGroupComponent?.showDialog();
  }

  onDragStart(event: DragEvent, category: PoiCategory, groupId: string) {
    if (!event.dataTransfer) {
      console.error('Drag event does not have a dataTransfer object.');
      return;
    }

    this.draggedCategory = category;
    this.draggedGroupId = groupId;
    event.dataTransfer.setData('application/json', JSON.stringify(category));
    event.dataTransfer.dropEffect = 'move';
  }

  onDragEnd() {
    this.draggedCategory = null;
    this.draggedGroupId = null;
  }

  onDragOver(event: DragEvent, groupId: string, index: number) {
    event.preventDefault();
    if (this.draggedCategory && this.draggedGroupId === groupId) {
      const currentIndex = this.groupedCategories[groupId].indexOf(this.draggedCategory);
      if (currentIndex !== index) {
        this.groupedCategories[groupId].splice(currentIndex, 1);
        this.groupedCategories[groupId].splice(index, 0, this.draggedCategory);
      }
    }
  }

  private updateCategoryOrder(groupId: string) {
    const categories = this.groupedCategories[groupId];

    const updatedCategories = categories
      .map((category, index) => {
        if (!category.id) {
          console.error(`Category at index ${index} is missing an ID.`);
          return null;
        }
        return {
          id: category.id,
          order: index,
        };
      })
      .filter((item): item is { id: string; order: number } => item !== null);

    if (updatedCategories.length !== categories.length) {
      console.warn('Some categories were excluded due to missing IDs.');
    }

    this.poiCategoryService
      .updateCategoryOrder(updatedCategories)
      .pipe(take(1))
      .subscribe(() => {
        this.loadCategories();
      });
  }

  onCategoryUpdated() {
    this.loadCategories();
  }

  handleFileSelected(file: File) {
    this.selectedFile = file;
  }

  onSave($event: MouseEvent, groupCategory: PoiGroupCategory) {
    $event.preventDefault();
    $event.stopPropagation();
    $event.stopImmediatePropagation();
    this.updateCategoryGroupData(groupCategory);
  }
}
