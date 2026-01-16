import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs';
import { Permission } from '@sw-code/urbo-cms-core';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { MessageService } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { TabsModule } from 'primeng/tabs';
import { ToastModule } from 'primeng/toast';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogService } from 'primeng/dynamicdialog';
import { FolderPickerComponent } from './folder-picker/folder-picker.component';
import { Widget } from '../../../models/widget.model';
import { GridManagerService } from '../../../services/grid-manager.service';
import { LayoutHelpersService } from '../../../services/layout-helpers.service';
import { SteleAdapter } from '../../../stele.adapter';
import { FolderSelection, SteleConfiguration } from '../../../models/stele.model';
import { SlideFolderResponse } from '@sw-code/urbo-cms-stele-api';
import { WidgetActionBarEvent } from '../../../models/grid-placement.model';
import { newWidgetId } from '../../../utils/layout.utils';
import { SteleGeneralTabComponent } from './tabs/stele-general-tab/stele-general-tab.component';
import { SteleScreensaverTabComponent } from './tabs/stele-screensaver-tab/stele-screensaver-tab.component';
import { SteleWidgetsTabComponent } from './tabs/stele-widgets-tab/stele-widgets-tab.component';
import { SteleAppearanceTabComponent } from './tabs/stele-appearance-tab/stele-appearance-tab.component';
import { SteleTickerTabComponent } from './tabs/stele-ticker-tab/stele-ticker-tab.component';
import { SteleConfigurationMapper } from '../../../utils/stele-configuration-mapper';
import { SteleMediaService } from '../../../services/stele-media.service';
import { SteleWidgetMapper } from '../../../utils/stele-widget-mapper';
import { SteleContentPageTabComponent } from './tabs/stele-content-pages-tab/stele-content-page-tab.component';

@Component({
  selector: 'lib-form-stele-configuration',
  standalone: true,
  imports: [
    UIModule,
    DialogModule,
    CheckboxModule,
    ToastModule,
    TabsModule,
    FileUploadModule,
    FolderPickerComponent,
    SteleGeneralTabComponent,
    SteleTickerTabComponent,
    SteleScreensaverTabComponent,
    SteleWidgetsTabComponent,
    SteleAppearanceTabComponent,
    SteleContentPageTabComponent,
  ],
  providers: [MessageService, DialogService],
  templateUrl: './form-stele-configuration.component.html',
})
export class FormSteleConfigurationComponent implements OnInit {
  @ViewChild('configForm') configForm?: NgForm;

  @ViewChild(SteleGeneralTabComponent) generalTab?: SteleGeneralTabComponent;
  @ViewChild(SteleTickerTabComponent) tickerTab?: SteleTickerTabComponent;
  @ViewChild(SteleScreensaverTabComponent) screensaverTab?: SteleScreensaverTabComponent;

  selectedConfig: SteleConfiguration = {
    id: '',
    name: '',
    displayOrientation: 'PORTRAIT',
    ticker: { enabled: false, filter: '' },
    screensaver: { slideDurationSeconds: 10, selections: [] },
    appearance: {
      logoTopRight: undefined,
      backgroundImage: undefined,
      sponsorLogos: [],
    },
    widgets: [],
    contentPages: [],
  };
  formSubmitted = false;
  widgets: Widget[] = [];
  steleConfigId = '';
  folderPickerVisible = false;
  folderSearch = '';
  activeTab: 'general' | 'ticker' | 'screensaver' | 'widgets' | 'appearance' | 'content' =
    'general';

  availableFolders: SlideFolderResponse[] = [];

  protected readonly Permission = Permission;

  private readonly steleAdapter = inject(SteleAdapter);
  protected readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);
  private readonly steleMediaService = inject(SteleMediaService);

  ngOnInit(): void {
    this.steleConfigId = this.activatedRoute.snapshot.params['id'] ?? '';
    this.loadFolders();
    this.loadSteleConfiguration();
  }

  get widgetColumnCount(): number {
    return this.selectedConfig.displayOrientation === 'LANDSCAPE' ? 4 : 3;
  }

  private loadFolders(): void {
    this.steleAdapter
      .getSlideFolders(0, 100)
      .pipe(take(1))
      .subscribe((res) => (this.availableFolders = res.content));
  }

  loadSteleConfiguration(): void {
    if (this.steleConfigId) {
      this.steleAdapter
        .getSteleConfiguration(this.steleConfigId)
        .pipe(take(1))
        .subscribe((config: SteleConfiguration) => {
          config.screensaver.selections = [...config.screensaver.selections].sort(
            (a, b) => a.position - b.position,
          );
          this.selectedConfig = config;
          this.updateWidgetsFromConfig();
        });
    }
  }

  openFolderPicker(): void {
    this.folderSearch = '';
    this.folderPickerVisible = true;
  }

  onFolderPicked(folder: SlideFolderResponse): void {
    const newSel: FolderSelection = {
      folderId: folder.id,
      takeCount: 1,
      position: this.selectedConfig.screensaver.selections.length,
    };

    this.selectedConfig.screensaver.selections = [
      ...this.selectedConfig.screensaver.selections,
      newSel,
    ];

    this.messageService.add({
      severity: 'success',
      summary: 'Ordner hinzugefügt',
      detail: `„${folder.name}“ wurde hinzugefügt.`,
    });
  }

  saveConfig(): void {
    this.formSubmitted = true;

    if (this.hasFormErrors()) {
      this.handleFormErrors();
      return;
    }

    this.updateConfigWithSelectedWidgets();

    const navigate = () => void this.navigateToDashboard();
    this.persistConfiguration(navigate);
  }

  private hasFormErrors(): boolean {
    return (
      this.hasGeneralTabErrors() || this.hasTickerTabErrors() || this.hasScreensaverTabErrors()
    );
  }

  private persistConfiguration(onSuccess: () => void): void {
    if (this.isEditMode()) {
      const updatePayload = SteleConfigurationMapper.buildUpdatePayload(this.selectedConfig);

      this.steleAdapter
        .updateSteleConfiguration(this.selectedConfig.id, updatePayload)
        .pipe(take(1))
        .subscribe({ next: onSuccess });
    } else {
      const createPayload = SteleConfigurationMapper.buildCreatePayload(this.selectedConfig);

      this.steleAdapter
        .createSteleConfiguration(createPayload)
        .pipe(take(1))
        .subscribe({ next: onSuccess });
    }
  }

  private handleFormErrors(): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Fehler beim Speichern',
      detail: 'Bitte überprüfen Sie die Eingaben. Es sind Fehler im Formular vorhanden.',
      life: 5000,
    });

    const firstErrorTab = this.getFirstErrorTab();
    if (firstErrorTab) {
      this.activeTab = firstErrorTab;
    }
  }

  private getFirstErrorTab(): 'general' | 'ticker' | 'screensaver' | null {
    if (this.hasGeneralTabErrors()) {
      return 'general';
    }

    if (this.hasTickerTabErrors()) {
      return 'ticker';
    }

    if (this.hasScreensaverTabErrors()) {
      return 'screensaver';
    }

    return null;
  }

  private isEditMode(): boolean {
    return !!this.selectedConfig?.id?.trim();
  }

  private async navigateToDashboard(): Promise<void> {
    await this.router.navigate(['/stele/configurations']);
  }

  private updateConfigWithSelectedWidgets(): void {
    this.selectedConfig.widgets = SteleWidgetMapper.toConfigurations(
      this.widgets,
      this.selectedConfig.widgets,
    );
  }

  createWidget(event: WidgetActionBarEvent): void {
    this.widgets = [
      ...this.widgets,
      new Widget(newWidgetId(), this.widgets.length, event.geometry, event.type, 0, 0),
    ];
  }

  removeSelection(index: number): void {
    const selections = [...this.selectedConfig.screensaver.selections];
    selections.splice(index, 1);
    this.selectedConfig.screensaver.selections = this.reindex(selections);
  }

  removeWidget(id: string): void {
    const remaining: Widget[] = this.widgets.filter((w) => w.id !== id);
    this.widgets = LayoutHelpersService.reassignWidgetPositions(remaining);
  }

  updateSelectionFolderId(index: number, folderId: string): void {
    const selections = [...this.selectedConfig.screensaver.selections];
    selections[index] = { ...selections[index], folderId };
    this.selectedConfig.screensaver.selections = selections;
  }

  updateSelectionTakeCount(index: number, takeCount: number): void {
    const selections = [...this.selectedConfig.screensaver.selections];
    selections[index] = { ...selections[index], takeCount: Math.max(1, Math.floor(takeCount)) };
    this.selectedConfig.screensaver.selections = selections;
  }

  moveUp(index: number): void {
    const selections = [...this.selectedConfig.screensaver.selections];
    [selections[index - 1], selections[index]] = [selections[index], selections[index - 1]];
    this.selectedConfig.screensaver.selections = this.reindex(selections);
  }

  moveDown(index: number): void {
    const selections = [...this.selectedConfig.screensaver.selections];
    if (index >= selections.length - 1) {
      return;
    }
    [selections[index + 1], selections[index]] = [selections[index], selections[index + 1]];
    this.selectedConfig.screensaver.selections = this.reindex(selections);
  }

  private reindex(selections: FolderSelection[]): FolderSelection[] {
    return selections.map((s, i) => ({ ...s, position: i }));
  }

  hasGeneralTabErrors(): boolean {
    return this.generalTab?.hasErrors() ?? false;
  }

  hasTickerTabErrors(): boolean {
    return this.tickerTab?.hasErrors() ?? false;
  }

  hasScreensaverTabErrors(): boolean {
    return this.screensaverTab?.hasErrors() ?? false;
  }

  onLogoTopRightSelected(file: File): void {
    this.steleMediaService.uploadAndSetMedia(this.selectedConfig, file, 'logoTopRight');
  }

  onBackgroundImageSelected(file: File): void {
    this.steleMediaService.uploadAndSetMedia(this.selectedConfig, file, 'backgroundImage');
  }

  onSponsorLogoSelected(file: File): void {
    this.steleMediaService.uploadAndSetMedia(this.selectedConfig, file, 'sponsorLogos');
  }

  clearLogoTopRight(): void {
    this.selectedConfig.appearance = {
      ...this.selectedConfig.appearance,
      logoTopRight: undefined,
    };
  }

  clearBackgroundImage(): void {
    this.selectedConfig.appearance = {
      ...this.selectedConfig.appearance,
      backgroundImage: undefined,
    };
  }

  removeSponsorLogo(index: number): void {
    const sponsorLogos = this.selectedConfig.appearance.sponsorLogos;
    sponsorLogos?.splice(index, 1);
    this.selectedConfig.appearance.sponsorLogos = sponsorLogos;
  }

  private updateWidgetsFromConfig(): void {
    this.widgets = SteleWidgetMapper.fromConfigurations(this.selectedConfig.widgets);
  }

  onWidgetListChange(updatedWidgets: Widget[]): void {
    this.widgets = [...updatedWidgets];
  }

  onWidgetConfigurationUpdate(event: { widgetId: string; config: unknown }): void {
    const widgetIndex = this.selectedConfig.widgets.findIndex((w) => w.id === event.widgetId);
    if (widgetIndex >= 0) {
      this.selectedConfig.widgets[widgetIndex].filter = event.config as string;
    } else {
      const widget = this.widgets.find((w) => w.id === event.widgetId);
      if (widget) {
        const widgetConfig = GridManagerService.constructWidgetConfiguration(widget);
        widgetConfig.filter = event.config as string;
        this.selectedConfig.widgets.push(widgetConfig);
      }
    }
  }

  get title(): string {
    return this.steleConfigId ? 'Stelenkonfiguration anpassen' : 'Stelekonfiguration erstellen';
  }
}
