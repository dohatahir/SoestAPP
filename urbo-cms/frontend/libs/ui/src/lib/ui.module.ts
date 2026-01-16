import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MenuItemComponent } from './components/menu-item/menu-item.component';
import { InputTextModule } from 'primeng/inputtext';
import { BadgeModule } from 'primeng/badge';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { RippleModule } from 'primeng/ripple';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { PaginatorModule } from 'primeng/paginator';
import { ChipModule } from 'primeng/chip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { AccordionModule } from 'primeng/accordion';
import { GalleriaModule } from 'primeng/galleria';
import { OrderListModule } from 'primeng/orderlist';
import { DialogModule } from 'primeng/dialog';

import { AvatarModule } from 'primeng/avatar';
import { DeleteButtonComponent } from './components/table/subcomponents/delete-button.component';
import { LoadingIndicatorComponent } from './components/loading-indicator.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { CreateButtonComponent } from './components/table/subcomponents/create-button.component';
import { EditButtonComponent } from './components/table/subcomponents/edit-button.component';
import { ViewButtonComponent } from './components/table/subcomponents/view-button.component';
import { TableComponent } from './components/table/table.component';
import { HighlightButtonComponent } from './components/table/subcomponents/highlight-button.component';
import { TableCellRendererDirective } from './directives/table-cell-renderer.directive';
import { HasPermissionDirective } from './directives/has-permission.directive';
import { CarouselModule } from 'primeng/carousel';
import { TagModule } from 'primeng/tag';
import { FileUploadModule } from 'primeng/fileupload';
import { CheckboxModule } from 'primeng/checkbox';
import { SkeletonModule } from 'primeng/skeleton';

import { UnmappedCategoriesComponent } from './components/unmapped-categories/unmapped-categories.component';

import { Select } from 'primeng/select';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { Drawer } from 'primeng/drawer';
import { Textarea } from 'primeng/textarea';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SortService } from './services/sort/sort.service';
import { DatePicker } from 'primeng/datepicker';

const MODULES = [
  CommonModule,
  FormsModule,
  RouterModule,
  InputTextModule,

  BadgeModule,
  RadioButtonModule,
  SelectButtonModule,

  ButtonModule,
  TooltipModule,
  RippleModule,
  TableModule,
  CardModule,
  PaginatorModule,
  ChipModule,
  ProgressSpinnerModule,
  ConfirmDialogModule,
  MultiSelectModule,
  AccordionModule,
  GalleriaModule,
  OrderListModule,
  DialogModule,
  ReactiveFormsModule,
  CheckboxModule,
  FileUploadModule,
  AvatarModule,
  CardModule,
  ButtonModule,
  TagModule,
  CarouselModule,
  SkeletonModule,
  Select,
  IconField,
  InputIcon,
  Drawer,
  Textarea,
];

const COMPONENTS = [
  MenuItemComponent,
  LoadingIndicatorComponent,
  FileUploadComponent,
  NotFoundComponent,
  CreateButtonComponent,
  DeleteButtonComponent,
  EditButtonComponent,
  ViewButtonComponent,
  TableComponent,
  HighlightButtonComponent,
  UnmappedCategoriesComponent,
];

const SERVICES = [SortService];

const DIRECTIVES = [TableCellRendererDirective, HasPermissionDirective];

@NgModule({
  declarations: [...COMPONENTS, ...DIRECTIVES],
  imports: [...MODULES, DatePicker],
  exports: [...MODULES, ...COMPONENTS, ...DIRECTIVES],
  providers: [...DIRECTIVES, ...SERVICES],
})
export class UIModule {}
