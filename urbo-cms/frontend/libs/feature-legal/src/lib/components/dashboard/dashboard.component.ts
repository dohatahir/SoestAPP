import { Component, OnInit, AfterViewInit, OnDestroy, inject, DestroyRef, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { LegalAdapter } from '../../legal.adapter';
import { LegalLanguage, LegalPage, LegalPageType, LegalRequest } from '../../models/legal.model';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { Button } from 'primeng/button';
import { Editor } from 'primeng/editor';
import { InputText } from 'primeng/inputtext';
import { SelectButton } from 'primeng/selectbutton';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { sendTelemetry } from '@sw-code/urbo-cms-core';

@Component({
  selector: 'urbo-cms-legal-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [CommonModule, FormsModule, UIModule, Button, Editor, InputText, SelectButton, Tabs, TabPanel, TabList, Tab, TabPanels],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly legalAdapter = inject(LegalAdapter);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  
  @ViewChild('editorContainer', { static: false }) editorContainer?: ElementRef<HTMLElement>;
  
  private mutationObserver?: MutationObserver;
  private editorContentBackup: Map<string, string> = new Map();
  private lastKnownContent: Map<string, string> = new Map();

  readonly typeTabs: { type: LegalPageType; label: string }[] = [
    { type: 'IMPRINT', label: 'Impressum' },
    { type: 'PRIVACY_POLICY', label: 'Datenschutzerklärung' },
    { type: 'ACCESSIBILITY', label: 'Barrierefreiheitserklärung' },
  ];

  readonly languages: LegalLanguage[] = ['DE', 'EN'];

  readonly languageOptions = [
    { label: 'Deutsch', value: 'DE' },
    { label: 'Englisch', value: 'EN' },
  ];

  activeIndex = 0;
  selectedType: LegalPageType = 'IMPRINT';
  private _selectedLanguage: LegalLanguage = 'DE';
  
  get selectedLanguage(): LegalLanguage {
    return this._selectedLanguage;
  }
  
  set selectedLanguage(value: LegalLanguage) {
    this._selectedLanguage = value;
  }

  loading = false;
  saving = false;
  deleting = false;

  attemptedSave = false;

  pageIds: Partial<Record<LegalPageType, string>> = {};

  formState: Record<LegalPageType, Record<LegalLanguage, { title: string; contentHtml: string }>> =
    {
      IMPRINT: {
        DE: { title: '', contentHtml: '' },
        EN: { title: '', contentHtml: '' },
      },
      PRIVACY_POLICY: {
        DE: { title: '', contentHtml: '' },
        EN: { title: '', contentHtml: '' },
      },
      ACCESSIBILITY: {
        DE: { title: '', contentHtml: '' },
        EN: { title: '', contentHtml: '' },
      },
    };

  private get currentType(): LegalPageType {
    return this.selectedType;
  }

  private get currentLanguage(): LegalLanguage {
    return this.selectedLanguage;
  }

  getContentHtml(type: LegalPageType, language: LegalLanguage): string {
    const content = this.formState[type]?.[language]?.contentHtml || '';
    // #region agent log
    sendTelemetry({location:'dashboard.component.ts:81',message:'getContentHtml called',data:{type,language,contentLength:content?.length || 0,stackTrace:new Error().stack?.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
    // #endregion
    return content;
  }

  setContentHtml(type: LegalPageType, language: LegalLanguage, value: string): void {
    // #region agent log
    const beforeValue = this.formState[type]?.[language]?.contentHtml || '';
    const editorKey = `${type}_${language}`;
    sendTelemetry({location:'dashboard.component.ts:91',message:'setContentHtml called',data:{type,language,beforeLength:beforeValue?.length || 0,newLength:value?.length || 0,isCurrentType:type === this.selectedType,isCurrentLang:language === this.selectedLanguage,editorKey},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
    // #endregion
    if (this.formState[type] && this.formState[type][language]) {
      this.formState[type][language].contentHtml = value;
      // Update backup when user types
      const editorKey = `${type}_${language}`;
      if (value) {
        this.editorContentBackup.set(editorKey, value);
        this.lastKnownContent.set(editorKey, value);
      }
    }
  }

  ngOnInit(): void {
    this.loadPages();
  }

  ngAfterViewInit(): void {
    this.setupTranslationProtection();
  }

  ngOnDestroy(): void {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
    }
  }

  private setupTranslationProtection(): void {
    // #region agent log
    sendTelemetry({location:'dashboard.component.ts:109',message:'Setting up translation protection',data:{hasGoogleTranslate:!!(window as any).google?.translate,hasMutationObserver:typeof MutationObserver !== 'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
    // #endregion

    // Monitor for DOM mutations that might be caused by translation extensions
    if (typeof MutationObserver !== 'undefined') {
      this.mutationObserver = new MutationObserver((mutations) => {
        this.handleMutations(mutations);
      });
      
      setTimeout(() => {
        const targetNode = document.body;
        if (targetNode) {
          this.mutationObserver?.observe(targetNode, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'style', 'data-google-translate']
          });
          // #region agent log
          sendTelemetry({location:'dashboard.component.ts:127',message:'MutationObserver started',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
          // #endregion
        }
      }, 1000);
    }
  }

  private handleMutations(mutations: MutationRecord[]): void {
    const editorKey = `${this.selectedType}_${this.selectedLanguage}`;
    const currentContent = this.formState[this.selectedType]?.[this.selectedLanguage]?.contentHtml || '';
    
    // Check if mutations affect editor elements
    const hasEditorMutations = mutations.some(m => {
      const addedNodes = Array.from(m.addedNodes);
      const removedNodes = Array.from(m.removedNodes);
      return addedNodes.some((node: any) => 
        node?.querySelector?.('p-editor') || 
        node?.querySelector?.('.ql-editor') ||
        node?.tagName === 'P-EDITOR' ||
        (node?.classList?.contains && node.classList.contains('ql-editor'))
      ) || removedNodes.some((node: any) => 
        node?.querySelector?.('p-editor') || 
        node?.querySelector?.('.ql-editor') ||
        node?.tagName === 'P-EDITOR' ||
        (node?.classList?.contains && node.classList.contains('ql-editor'))
      );
    });

    // Check for Google Translate markers
    const hasGoogleTranslate = mutations.some(m => {
      const target = m.target as HTMLElement;
      return target?.hasAttribute?.('data-google-translate') ||
             target?.classList?.contains?.('goog-te-banner-frame') ||
             target?.classList?.contains?.('goog-te-menu-frame');
    });

    if (hasEditorMutations || hasGoogleTranslate) {
      // #region agent log
      sendTelemetry({location:'dashboard.component.ts:155',message:'DOM mutation detected affecting editor',data:{mutationsCount:mutations.length,hasEditorMutations,hasGoogleTranslate,currentContentLength:currentContent?.length || 0,editorKey,lastKnownLength:this.lastKnownContent.get(editorKey)?.length || 0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
      // #endregion

      // Backup current content before DOM manipulation
      if (currentContent) {
        this.editorContentBackup.set(editorKey, currentContent);
        this.lastKnownContent.set(editorKey, currentContent);
      }

      // Restore content after a short delay to allow DOM to settle
      setTimeout(() => {
        this.restoreEditorContent();
      }, 100);
    }
  }

  private restoreEditorContent(): void {
    const editorKey = `${this.selectedType}_${this.selectedLanguage}`;
    const backupContent = this.editorContentBackup.get(editorKey);
    const currentContent = this.formState[this.selectedType]?.[this.selectedLanguage]?.contentHtml || '';
    
    if (backupContent && backupContent !== currentContent) {
      // #region agent log
      sendTelemetry({location:'dashboard.component.ts:178',message:'Restoring editor content',data:{editorKey,backupLength:backupContent?.length || 0,currentLength:currentContent?.length || 0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'H'});
      // #endregion

      // Restore the content
      if (this.formState[this.selectedType] && this.formState[this.selectedType][this.selectedLanguage]) {
        this.formState[this.selectedType][this.selectedLanguage].contentHtml = backupContent;
        this.cdr.detectChanges();
      }
    }
  }

  onTabChange(index: number | string | undefined): void {
    const parsedIndex = this.parseTabIndex(index);
    if (parsedIndex === null) {
      return;
    }

    this.setActiveTab(parsedIndex);
  }

  hasExistingPage(type: LegalPageType): boolean {
    return !!this.pageIds[type];
  }

  private loadPages(): void {
    this.loading = true;

    this.legalAdapter
      .getAllLegalPages()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (pages) => this.handleLoadSuccess(pages),
        error: (err) => console.error('Failed to load legal pages', err),
      });
  }

  canSaveCurrent(): boolean {
    const type = this.currentType;
    const lang = this.currentLanguage;
    const current = this.formState[type][lang];

    const titleEmpty = !current.title?.trim();
    const contentEmpty = this.isEmptyHtml(current.contentHtml);

    return !titleEmpty && !contentEmpty;
  }

  isInvalidField(
    type: LegalPageType,
    language: LegalLanguage,
    field: 'title' | 'contentHtml',
  ): boolean {
    if (!this.attemptedSave) return false;
    const value = this.formState[type][language][field];

    if (field === 'contentHtml') {
      return this.isEmptyHtml(value);
    }

    return !value?.trim();
  }

  saveCurrentType(): void {
    this.attemptedSave = true;

    if (!this.canSaveCurrent()) {
      console.warn('Validation failed: title and content are required for current language.');
      return;
    }

    const type = this.currentType;
    const payload = this.buildLegalRequest(type);

    if (!payload) {
      console.warn('Nothing to save: no translations filled.');
      return;
    }

    this.saving = true;

    this.persistLegalPage(type, payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (page) => this.handleSaveSuccess(type, page),
        error: (err) => {
          console.error('Failed to save legal page', err);
        },
      });
  }

  deleteCurrentType(): void {
    const type = this.currentType;
    const id = this.pageIds[type];
    if (!id) {
      return;
    }

    this.deleting = true;

    this.legalAdapter
      .deleteLegalPage(id)
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe({
        next: () => this.handleDeleteSuccess(type),
        error: (err) => this.handleDeleteError(err),
      });
  }

  private isEmptyHtml(value: string | null | undefined): boolean {
    if (!value) return true;

    let text = value.replaceAll(/<[^>]*>/g, '');
    text = text.replaceAll(/&nbsp;/gi, ' ');

    return text.trim().length === 0;
  }

  private buildLegalRequest(type: LegalPageType): LegalRequest | null {
    const translations = this.buildTranslationsForType(type);

    if (translations.length === 0) {
      return null;
    }

    return {
      type,
      translations,
    };
  }

  private buildTranslationsForType(
    type: LegalPageType,
  ): { language: LegalLanguage; title: string; contentHtml: string }[] {
    return this.languages
      .map((language) => {
        const values = this.formState[type][language];
        if (!values.title && !values.contentHtml) {
          return null;
        }

        return {
          language,
          title: values.title,
          contentHtml: values.contentHtml,
        };
      })
      .filter(
        (t): t is { language: LegalLanguage; title: string; contentHtml: string } => t !== null,
      );
  }

  private persistLegalPage(type: LegalPageType, payload: LegalRequest) {
    const id = this.pageIds[type];

    return id
      ? this.legalAdapter.updateLegalPage(id, payload)
      : this.legalAdapter.createLegalPage(payload);
  }

  private handleSaveSuccess(type: LegalPageType, page: LegalPage): void {
    this.pageIds[type] = page.id;

    for (const t of page.translations) {
      const state = this.formState[type][t.language];
      if (state) {
        state.title = t.title;
        state.contentHtml = t.contentHtml;
      }
    }
  }

  private handleLoadSuccess(pages: LegalPage[]): void {
    for (const page of pages) {
      this.mapPageToState(page);
    }
  }

  private mapPageToState(page: LegalPage): void {
    this.pageIds[page.type] = page.id;

    const stateForType = this.formState[page.type];
    if (!stateForType) return;

    for (const t of page.translations) {
      const state = stateForType[t.language];
      if (state) {
        // Only update if not currently being edited, or if server has actual content
        const isCurrentlyEditing = page.type === this.selectedType && t.language === this.selectedLanguage;
        if (!isCurrentlyEditing || t.contentHtml?.trim()) {
          state.title = t.title;
          state.contentHtml = t.contentHtml;
        }
      }
    }
  }

  private handleDeleteSuccess(type: LegalPageType): void {
    this.pageIds[type] = undefined;
    this.resetFormStateForType(type);
  }

  private handleDeleteError(err: unknown): void {
    console.error('Failed to delete legal page', err);
  }

  private resetFormStateForType(type: LegalPageType): void {
    for (const language of this.languages) {
      this.formState[type][language] = { title: '', contentHtml: '' };
    }
  }

  private parseTabIndex(index: number | string | undefined): number | null {
    const numericIndex = typeof index === 'string' ? Number(index) : (index ?? 0);

    if (Number.isNaN(numericIndex) || !this.isTabIndexInRange(numericIndex)) {
      return null;
    }

    return numericIndex;
  }

  private isTabIndexInRange(index: number): boolean {
    return index >= 0 && index < this.typeTabs.length;
  }

  private setActiveTab(index: number): void {
    this.activeIndex = index;
    this.selectedType = this.typeTabs[index].type;
  }
}
