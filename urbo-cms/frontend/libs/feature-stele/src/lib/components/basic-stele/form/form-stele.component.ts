import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { SteleAdapter } from '../../../stele.adapter';
import { Stele, SteleConfiguration } from '../../../models/stele.model';
import { CommonModule } from '@angular/common';
import { Permission } from '@sw-code/urbo-cms-core';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { take } from 'rxjs/operators';
import { DialogModule } from 'primeng/dialog';
import { FormsModule, NgForm } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'lib-form',
  templateUrl: './form-stele.component.html',
  standalone: true,
  imports: [CommonModule, DialogModule, UIModule, FormsModule, SelectModule],
})
export class FormSteleComponent implements OnInit {
  @ViewChild('steleForm') steleForm!: NgForm;

  steles: Stele[] = [];
  selectedStele: Stele | null = null;
  formSubmitted = false;
  steleConfigurations: SteleConfiguration[] = [];
  configOptions: { label: string; value: string }[] = [];
  steleId: string = '';

  protected readonly Permission = Permission;

  private readonly steleAdapter = inject(SteleAdapter);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  ngOnInit(): void {
    this.steleId = this.activatedRoute.snapshot.params['id'] ?? '';

    this.loadConfigurations();
    this.setSelectedStelle();
  }

  loadConfigurations(): void {
    this.steleAdapter
      .getSteleConfigurations(0, 1000)
      .pipe(take(1))
      .subscribe((data) => {
        this.steleConfigurations = data.content;
        this.configOptions = this.steleConfigurations.map((config) => ({
          label: config.name,
          value: config.id,
        }));

        if (this.steles.length > 0) {
          this.steles = this.steles.map((stele) => ({
            ...stele,
            configurationName: this.getConfigurationName(stele.steleConfigurationId),
          }));
        }
      });
  }

  setSelectedStelle(): void {
    if (this.configOptions.length === 0) {
      this.loadConfigurations();
    }

    if (this.steleId) {
      this.steleAdapter
        .getStele(this.steleId)
        .pipe(take(1))
        .subscribe((stele: Stele) => {
          this.selectedStele = stele;
        });
    } else {
      this.selectedStele = {
        id: '',
        name: '',
        steleConfigurationId: this.configOptions.length > 0 ? this.configOptions[0].value : '',
        geolocation: {
          latitude: 0,
          longitude: 0,
        },
      };
    }
  }

  getConfigurationName(configId: string): string {
    const config = this.configOptions.find((option) => option.value === configId);
    return config ? config.label : configId;
  }

  saveStele(): void {
    this.formSubmitted = true;

    if (this.selectedStele && !this.steleForm.invalid) {
      if (this.selectedStele.id && this.selectedStele.id.trim() !== '') {
        this.steleAdapter
          .updateStele(this.selectedStele)
          .pipe(take(1))
          .subscribe(async () => {
            await this.navigateToDashboard();
          });
      } else {
        const newStele = { ...this.selectedStele };
        const steleWithoutId = {
          name: newStele.name,
          steleConfigurationId: newStele.steleConfigurationId,
          geolocation: newStele.geolocation,
        };

        this.steleAdapter
          .createStele(steleWithoutId)
          .pipe(take(1))
          .subscribe(async () => {
            await this.navigateToDashboard();
          });
      }
    }
  }

  get title(): string {
    return this.steleId ? 'Stele anpassen' : 'Stele erstellen';
  }

  async navigateToDashboard(): Promise<void> {
    await this.router.navigateByUrl('/stele');
  }
}
