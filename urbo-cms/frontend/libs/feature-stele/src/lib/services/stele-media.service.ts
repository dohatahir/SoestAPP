import { inject, Injectable } from '@angular/core';
import { take } from 'rxjs';
import { MessageService } from 'primeng/api';
import { SteleAdapter } from '../stele.adapter';
import { SteleConfiguration } from '../models/stele.model';
import { MediaResponse } from '@sw-code/urbo-cms-stele-api';

type PropertyName = 'logoTopRight' | 'backgroundImage' | 'sponsorLogos';

@Injectable({ providedIn: 'root' })
export class SteleMediaService {
  private readonly steleAdapter = inject(SteleAdapter);
  private readonly messageService = inject(MessageService);

  uploadAndSetMedia(cfg: SteleConfiguration, file: File, propertyName: PropertyName): void {
    this.steleAdapter
      .uploadFile(file)
      .pipe(take(1))
      .subscribe({
        next: (response: { url: string; filename: string }) =>
          this.handleUploadSuccess(cfg, file, propertyName, response),
        error: () => this.handleUploadError(),
      });
  }

  private handleUploadSuccess(
    cfg: SteleConfiguration,
    file: File,
    propertyName: PropertyName,
    response: { url: string; filename: string },
  ): void {
    const serverFilename = response.filename;
    const mediaResponse: MediaResponse = {
      url: response.url,
      type: file.type,
      filename: serverFilename,
    };

    this.applyMediaToAppearance(cfg, propertyName, mediaResponse);

    this.messageService.add({
      severity: 'success',
      summary: 'Bild hochgeladen',
      detail: `„${mediaResponse.filename}" wurde erfolgreich hochgeladen.`,
    });
  }

  private handleUploadError(): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Fehler beim Hochladen',
      detail: 'Das Bild konnte nicht hochgeladen werden.',
    });
  }

  private applyMediaToAppearance(
    cfg: SteleConfiguration,
    propertyName: 'logoTopRight' | 'backgroundImage' | 'sponsorLogos',
    mediaResponse: MediaResponse,
  ): void {
    if (propertyName === 'sponsorLogos') {
      const sponsorLogos = [...(cfg.appearance.sponsorLogos ?? []), mediaResponse];
      cfg.appearance = { ...cfg.appearance, sponsorLogos };
    } else {
      cfg.appearance = { ...cfg.appearance, [propertyName]: mediaResponse };
    }
  }
}
