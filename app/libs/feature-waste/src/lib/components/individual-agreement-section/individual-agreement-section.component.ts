import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonRadio, IonRadioGroup } from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'lib-individual-agreement-section',
  templateUrl: './individual-agreement-section.component.html',
  styleUrls: ['./individual-agreement-section.component.scss'],
  standalone: true,
  imports: [IonRadio, IonRadioGroup, TranslocoDirective, NgClass, FormsModule],
})
export class IndividualAgreementSectionComponent {
  @Input() residualIndividualAgreement = false;
  @Input() collectionAreaId?: string;
  @Input({ required: true }) companyName?: string;
  @Output() agreementChange = new EventEmitter<{ detail: { value: boolean } }>();

  updateIndividualAgreement(event: { detail: { value: boolean } }): void {
    this.agreementChange.emit(event);
  }
}
