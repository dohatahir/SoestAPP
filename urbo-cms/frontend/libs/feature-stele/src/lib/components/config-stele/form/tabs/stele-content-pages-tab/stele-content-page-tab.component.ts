import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { EditorModule } from 'primeng/editor';
import {
  SteleConfiguration,
  ContentPage,
  ContentPageTranslation,
} from '../../../../../models/stele.model';
import { ContentPageType, Language } from '@sw-code/urbo-cms-stele-api';

@Component({
  selector: 'lib-stele-content-pages-tab',
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    DialogModule,
    EditorModule,
  ],
  templateUrl: './stele-content-page-tab.component.html',
})
export class SteleContentPageTabComponent {
  @Input() config!: SteleConfiguration;
  @Input() submitted = false;

  contentPageTypes: ContentPageType[] = Object.values(ContentPageType);
  languages: Language[] = [Language.De, Language.En];

  contentPageTypeLabels: Record<ContentPageType, string> = {
    HELP: 'Hilfe',
    INFO: 'Informationen',
  };

  translationDialogVisible = false;
  editingPageIndex: number | null = null;
  editingTranslationIndex: number | null = null;
  editingTranslation: ContentPageTranslation | null = null;

  addPage(): void {
    const newPage: ContentPage = {
      id: '',
      position: this.config.contentPages.length,
      type: ContentPageType.Help,
      pageTranslations: [],
    };

    this.config.contentPages = [...this.config.contentPages, newPage];
    this.reindexPages();
  }

  removePage(index: number): void {
    const pages = [...this.config.contentPages];
    pages.splice(index, 1);
    this.config.contentPages = pages;
    this.reindexPages();
  }

  movePageUp(index: number): void {
    if (index === 0) {
      return;
    }
    const pages = [...this.config.contentPages];
    [pages[index - 1], pages[index]] = [pages[index], pages[index - 1]];
    this.config.contentPages = pages;
    this.reindexPages();
  }

  movePageDown(index: number): void {
    if (index >= this.config.contentPages.length - 1) {
      return;
    }
    const pages = [...this.config.contentPages];
    [pages[index + 1], pages[index]] = [pages[index], pages[index + 1]];
    this.config.contentPages = pages;
    this.reindexPages();
  }

  onTypeChange(index: number, value: ContentPageType): void {
    const pages = [...this.config.contentPages];
    pages[index] = { ...pages[index], type: value };
    this.config.contentPages = pages;
  }

  addTranslation(pageIndex: number): void {
    const pages = [...this.config.contentPages];
    const page = pages[pageIndex];

    const used = this.getUsedLanguages(page);
    const available = this.languages.filter((l) => !used.has(l));

    if (available.length === 0) {
      return;
    }

    const newTranslation: ContentPageTranslation = {
      language: available[0],
      title: '',
      contentHtml: '',
    };

    page.pageTranslations = [...page.pageTranslations, newTranslation];
    this.config.contentPages = pages;

    const newIndex = page.pageTranslations.length - 1;
    this.openTranslationEditor(pageIndex, newIndex);
  }

  removeTranslation(pageIndex: number, translationIndex: number): void {
    const pages = [...this.config.contentPages];
    const page = pages[pageIndex];
    const pageTranslations = [...page.pageTranslations];
    pageTranslations.splice(translationIndex, 1);
    page.pageTranslations = pageTranslations;
    this.config.contentPages = pages;

    if (this.editingPageIndex === pageIndex && this.editingTranslationIndex === translationIndex) {
      this.closeTranslationDialog();
    }
  }

  isAddTranslationDisabled(page: ContentPage): boolean {
    const used = this.getUsedLanguages(page);
    return used.size >= this.languages.length;
  }

  isTitleInvalid(t: ContentPageTranslation): boolean {
    return this.submitted && !t.title?.trim();
  }

  isHtmlInvalid(t: ContentPageTranslation): boolean {
    return this.submitted && !t.contentHtml?.trim();
  }

  hasNoTranslations(page: ContentPage): boolean {
    return this.submitted && page.pageTranslations.length === 0;
  }

  isLanguageOptionDisabled(page: ContentPage, translationIndex: number, lang: Language): boolean {
    const used = this.getUsedLanguages(page);
    const currentLang = page.pageTranslations[translationIndex].language;

    if (currentLang === lang) {
      return false;
    }

    return used.has(lang);
  }

  getTeaser(t: ContentPageTranslation): string {
    const raw = t.contentHtml || '';
    const plain = raw.replaceAll(/<[^>]+>/g, '').trim();
    if (!plain) {
      return '';
    }
    return plain.length > 80 ? plain.slice(0, 80) + '…' : plain;
  }

  openTranslationEditor(pageIndex: number, translationIndex: number): void {
    const page = this.config.contentPages[pageIndex];
    const translation = page.pageTranslations[translationIndex];

    this.editingPageIndex = pageIndex;
    this.editingTranslationIndex = translationIndex;
    this.editingTranslation = { ...translation };
    this.translationDialogVisible = true;
  }

  saveTranslation(): void {
    if (
      this.editingPageIndex === null ||
      this.editingTranslationIndex === null ||
      !this.editingTranslation
    ) {
      return;
    }

    if (!this.editingTranslation.title?.trim() || !this.editingTranslation.contentHtml?.trim()) {
      return;
    }

    const pages = [...this.config.contentPages];
    const page = { ...pages[this.editingPageIndex] };
    const pageTranslations = [...page.pageTranslations];

    pageTranslations[this.editingTranslationIndex] = {
      ...pageTranslations[this.editingTranslationIndex],
      ...this.editingTranslation,
    };

    page.pageTranslations = pageTranslations;
    pages[this.editingPageIndex] = page;
    this.config.contentPages = pages;

    this.closeTranslationDialog();
  }

  closeTranslationDialog(): void {
    this.translationDialogVisible = false;
    this.editingPageIndex = null;
    this.editingTranslationIndex = null;
    this.editingTranslation = null;
  }

  private getUsedLanguages(page: ContentPage): Set<Language> {
    return new Set(page.pageTranslations.map((t) => t.language));
  }

  private reindexPages(): void {
    this.config.contentPages = this.config.contentPages.map((p, i) => ({
      ...p,
      position: i,
    }));
  }
}
